-- Allowances become administrator-controlled, and -1 means "unlimited".
-- Replaces three routines in place (same signatures, same service-role-only grants):
--   focused_membership_status  reports a null limit for unlimited allowances
--   focused_reserve_assessment skips the monthly cap check when the allowance is negative
--   consume_ai_credit          reads ai_credits_monthly from the plan settings (default 30)
-- A missing or non-numeric setting keeps the previous behaviour, so nothing is uncapped by accident.
-- Reviewed by hand; not applied automatically. Apply with the Supabase CLI or SQL editor.

create or replace function public.focused_membership_status(profile_id text) returns jsonb language plpgsql set search_path='' as $$
declare cfg jsonb; premium boolean; actor public.users; period_start date := date_trunc('month',now() at time zone 'Asia/Tashkent')::date; usage jsonb; creator_cap integer; checker_cap integer;
begin
 select * into actor from public.users where id=profile_id and disabled_at is null;
 if not found then raise exception 'Account unavailable'; end if;
 select settings into cfg from public.premium_plan_config where id=true;
 premium:=private.focused_has_premium(profile_id);
 creator_cap:=(cfg->>(case when premium then 'premium_creator' else 'free_creator' end))::int;
 checker_cap:=(cfg->>(case when premium then 'premium_checker' else 'free_checker' end))::int;
 select coalesce(jsonb_object_agg(feature,n),'{}') into usage from (select feature,count(*) n from public.assessment_usage where user_id=profile_id and period=period_start and (status='success' or status='reserved' and created_at>now()-interval '20 minutes') group by feature) s;
 return jsonb_build_object('premium',premium,'legacyPremium',actor.is_premium,'expiresAt',(select expires_at from public.premium_memberships where user_id=profile_id),'period',period_start,'timezone','Asia/Tashkent','usage',usage,
  'limits',jsonb_build_object(
   'creator',case when actor.role='admin' or creator_cap<0 then null else creator_cap end,
   'checker',case when actor.role='admin' or checker_cap<0 then null else checker_cap end,
   'courses',case when premium then null else (cfg->>'free_courses')::int end));
end; $$;

create or replace function public.focused_reserve_assessment(profile_id text,feature_name text) returns jsonb language plpgsql set search_path='' as $$
declare cfg jsonb; actor public.users; allowance integer; used integer; receipt uuid; unlimited boolean; period_start date := date_trunc('month',now() at time zone 'Asia/Tashkent')::date;
begin
 if feature_name is null or feature_name not in ('creator','checker') then raise exception 'Invalid assessment feature'; end if;
 select * into actor from public.users where id=profile_id and disabled_at is null for update;
 if not found then raise exception 'Account unavailable'; end if;
 select settings into cfg from public.premium_plan_config where id=true;
 allowance:=(cfg->>(case when private.focused_has_premium(profile_id) then 'premium_' else 'free_' end || feature_name))::integer;
 unlimited:=actor.role='admin' or allowance<0;
 select count(*) into used from public.assessment_usage where user_id=profile_id and feature=feature_name and period=period_start and (status='success' or status='reserved' and created_at>now()-interval '20 minutes');
 if not unlimited and used>=allowance then return jsonb_build_object('success',false,'error',format('Your %s monthly %s uses have been used. The allowance resets at the start of next month (Tashkent time).',allowance,feature_name)); end if;
 insert into public.assessment_usage(user_id,feature,period,status) values(profile_id,feature_name,period_start,'reserved') returning id into receipt;
 return jsonb_build_object('success',true,'receipt',receipt,'remaining',case when unlimited then null else greatest(0,allowance-used-1) end);
end; $$;

create or replace function public.consume_ai_credit(profile_id text, credit_cost integer) returns jsonb language plpgsql set search_path='' as $$
declare actor public.users; balance public.user_credits; monthly integer := 30; configured text;
begin
  if credit_cost is null or credit_cost<1 or credit_cost>20 then raise exception 'Invalid credit cost'; end if;
  select * into actor from public.users where id=profile_id and disabled_at is null;
  if not found then raise exception 'Account not found'; end if;
  if actor.role='admin' or actor.is_premium then return jsonb_build_object('success',true,'unlimited',true); end if;
  select settings->>'ai_credits_monthly' into configured from public.premium_plan_config where id=true;
  if configured ~ '^-?[0-9]{1,4}$' then monthly:=configured::integer; end if;
  if monthly<0 then return jsonb_build_object('success',true,'unlimited',true); end if;
  insert into public.user_credits(user_id) values(profile_id) on conflict(user_id) do nothing;
  select * into balance from public.user_credits where user_id=profile_id for update;
  if date_trunc('month',balance.last_reset_date)<date_trunc('month',now()) then
    update public.user_credits set credits=monthly,last_reset_date=now() where user_id=profile_id returning * into balance;
  end if;
  if balance.credits<credit_cost then return jsonb_build_object('success',false,'remaining',balance.credits,'error','Insufficient AI credits.'); end if;
  update public.user_credits set credits=credits-credit_cost where user_id=profile_id returning * into balance;
  return jsonb_build_object('success',true,'remaining',balance.credits);
end; $$;

revoke all on function public.focused_membership_status(text),public.focused_reserve_assessment(text,text),public.consume_ai_credit(text,integer) from public,anon,authenticated;
grant execute on function public.focused_membership_status(text),public.focused_reserve_assessment(text,text),public.consume_ai_credit(text,integer) to service_role;

-- This file used to end by setting paper creation and paper checks to unlimited for every plan.
-- That statement was removed: unlimited AI is not wanted for everyone. The routines above only add the
-- ability to use -1 (unlimited); no allowance changes until an administrator enters a value in the
-- Premium panel, so applying this file leaves the current limits exactly as they are.
--
-- If an earlier copy of this file was already applied, the plan settings were switched to -1. To restore
-- caps, either enter positive numbers in Admin, Premium, or run (these are the built-in defaults, adjust if needed):
--   update public.premium_plan_config
--      set settings = coalesce(settings,'{}'::jsonb) || '{"free_creator":5,"free_checker":5,"premium_creator":30,"premium_checker":50}'::jsonb,
--          updated_at = now()
--    where id = true;
