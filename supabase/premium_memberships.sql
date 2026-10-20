-- Additive premium/allowance draft. Apply only after review. Never rewrites existing
-- users.is_premium grants, existing enrollments, prices or administrator content.
begin;
create table if not exists public.premium_plan_config(id boolean primary key default true check(id),settings jsonb not null,updated_at timestamptz not null default now());
insert into public.premium_plan_config(id,settings) values(true,'{"monthly_uzs":100000,"annual_uzs":1000000,"free_creator":5,"free_checker":5,"premium_creator":30,"premium_checker":50,"free_courses":2}') on conflict do nothing;
create table if not exists public.premium_memberships(user_id text primary key references public.users(id) on delete cascade,expires_at timestamptz not null,updated_at timestamptz not null default now());
create table if not exists public.assessment_usage(id uuid primary key default gen_random_uuid(),user_id text not null references public.users(id) on delete cascade,feature text not null check(feature in ('creator','checker')),period date not null,status text not null check(status in ('reserved','success','cancelled')),created_at timestamptz not null default now(),finished_at timestamptz,saved_exam_id text);
create index if not exists focused_assessment_usage_window on public.assessment_usage(user_id,feature,period,status);
create unique index if not exists focused_assessment_saved_exam on public.assessment_usage(saved_exam_id) where saved_exam_id is not null;
create table if not exists public.premium_promo_codes(code text primary key check(code ~ '^[A-Z0-9][A-Z0-9_-]{2,39}$'),kind text not null check(kind in ('percent','fixed','free_months')),amount integer not null check(amount>0),starts_at timestamptz not null,ends_at timestamptz not null,max_uses integer not null check(max_uses between 1 and 100000),used_count integer not null default 0 check(used_count>=0 and used_count<=max_uses),plan_scope text not null check(plan_scope in ('monthly','annual','both')),enabled boolean not null default true,created_at timestamptz not null default now(),check(ends_at>starts_at),check(kind<>'percent' or amount<=100),check(kind<>'free_months' or amount<=24));
create table if not exists public.premium_orders(id uuid primary key default gen_random_uuid(),user_id text not null references public.users(id) on delete cascade,plan text not null check(plan in ('monthly','annual')),base_uzs integer not null check(base_uzs>=0),due_uzs integer not null check(due_uzs>=0),promo_code text references public.premium_promo_codes(code),status text not null default 'pending' check(status in ('pending','approved','rejected')),note text not null default '',decision_note text not null default '',decided_by text references public.users(id) on delete set null,created_at timestamptz not null default now(),decided_at timestamptz);
create unique index if not exists focused_one_pending_order on public.premium_orders(user_id) where status='pending';
create table if not exists public.premium_redemptions(code text not null references public.premium_promo_codes(code),user_id text not null references public.users(id) on delete cascade,order_id uuid references public.premium_orders(id) on delete set null,created_at timestamptz not null default now(),primary key(code,user_id));
create index if not exists focused_premium_redemption_user on public.premium_redemptions(user_id);
create table if not exists public.tutor_conversations(id uuid primary key default gen_random_uuid(),user_id text not null references public.users(id) on delete cascade,title text not null default 'Study conversation',messages jsonb not null default '[]' check(jsonb_typeof(messages)='array' and jsonb_array_length(messages)<=200),updated_at timestamptz not null default now(),created_at timestamptz not null default now());
create index if not exists focused_tutor_conversation_owner on public.tutor_conversations(user_id,updated_at desc);
-- All mutations are verified in authenticated server routes; no browser can grant
-- membership, change prices, spend another account's quota or approve an order.
alter table public.premium_plan_config enable row level security;
alter table public.premium_memberships enable row level security;
alter table public.assessment_usage enable row level security;
alter table public.premium_promo_codes enable row level security;
alter table public.premium_orders enable row level security;
alter table public.premium_redemptions enable row level security;
alter table public.tutor_conversations enable row level security;
revoke all on public.premium_plan_config,public.premium_memberships,public.assessment_usage,public.premium_promo_codes,public.premium_orders,public.premium_redemptions,public.tutor_conversations from anon,authenticated;
grant all on public.premium_plan_config,public.premium_memberships,public.assessment_usage,public.premium_promo_codes,public.premium_orders,public.premium_redemptions,public.tutor_conversations to service_role;

create or replace function private.focused_has_premium(profile_id text) returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.users u where u.id=profile_id and u.disabled_at is null and (u.role='admin' or u.is_premium or exists(select 1 from public.premium_memberships m where m.user_id=u.id and m.expires_at>now()))); $$;
revoke all on function private.focused_has_premium(text) from public,anon,authenticated;
grant execute on function private.focused_has_premium(text) to service_role;

create or replace function public.focused_membership_status(profile_id text) returns jsonb language plpgsql set search_path='' as $$
declare cfg jsonb; premium boolean; actor public.users; period_start date := date_trunc('month',now() at time zone 'Asia/Tashkent')::date; usage jsonb;
begin
 select * into actor from public.users where id=profile_id and disabled_at is null;
 if not found then raise exception 'Account unavailable'; end if;
 select settings into cfg from public.premium_plan_config where id=true;
 premium:=private.focused_has_premium(profile_id);
 select coalesce(jsonb_object_agg(feature,n),'{}') into usage from (select feature,count(*) n from public.assessment_usage where user_id=profile_id and period=period_start and (status='success' or status='reserved' and created_at>now()-interval '20 minutes') group by feature) s;
 return jsonb_build_object('premium',premium,'legacyPremium',actor.is_premium,'expiresAt',(select expires_at from public.premium_memberships where user_id=profile_id),'period',period_start,'timezone','Asia/Tashkent','usage',usage,'limits',jsonb_build_object('creator',case when actor.role='admin' then null else (cfg->>(case when premium then 'premium_creator' else 'free_creator' end))::int end,'checker',case when actor.role='admin' then null else (cfg->>(case when premium then 'premium_checker' else 'free_checker' end))::int end,'courses',case when premium then null else (cfg->>'free_courses')::int end));
end; $$;

create or replace function public.focused_reserve_assessment(profile_id text,feature_name text) returns jsonb language plpgsql set search_path='' as $$
declare cfg jsonb; actor public.users; allowance integer; used integer; receipt uuid; period_start date := date_trunc('month',now() at time zone 'Asia/Tashkent')::date;
begin
 if feature_name is null or feature_name not in ('creator','checker') then raise exception 'Invalid assessment feature'; end if;
 select * into actor from public.users where id=profile_id and disabled_at is null for update;
 if not found then raise exception 'Account unavailable'; end if;
 select settings into cfg from public.premium_plan_config where id=true;
 allowance:=(cfg->>(case when private.focused_has_premium(profile_id) then 'premium_' else 'free_' end || feature_name))::integer;
 select count(*) into used from public.assessment_usage where user_id=profile_id and feature=feature_name and period=period_start and (status='success' or status='reserved' and created_at>now()-interval '20 minutes');
 if actor.role<>'admin' and used>=allowance then return jsonb_build_object('success',false,'error',format('Your %s monthly %s uses have been used. The allowance resets at the start of next month (Tashkent time).',allowance,feature_name)); end if;
 insert into public.assessment_usage(user_id,feature,period,status) values(profile_id,feature_name,period_start,'reserved') returning id into receipt;
 return jsonb_build_object('success',true,'receipt',receipt,'remaining',greatest(0,allowance-used-1));
end; $$;
create or replace function public.focused_finish_assessment(profile_id text,receipt_id uuid,succeeded boolean) returns jsonb language plpgsql set search_path='' as $$ begin
 update public.assessment_usage set status=case when succeeded then 'success' else 'cancelled' end,finished_at=now() where id=receipt_id and user_id=profile_id and status='reserved';
 if not found then return jsonb_build_object('success',false); end if;
 return jsonb_build_object('success',true);
end; $$;

-- A generated paper carries a single-use creator receipt. Its first save is free;
-- a manual new paper/copy consumes one use. Direct browser inserts run this too.
create or replace function private.focused_exam_allowance() returns trigger language plpgsql security definer set search_path='' as $$
declare receipt uuid; reservation jsonb;
begin
 if new.metadata->>'quotaReceipt' ~ '^[0-9a-f-]{36}$' then receipt:=(new.metadata->>'quotaReceipt')::uuid; end if;
 if receipt is not null then
  update public.assessment_usage set saved_exam_id=new.id where id=receipt and user_id=new.user_id and feature='creator' and status='success' and saved_exam_id is null;
  if found then return new; end if;
 end if;
 reservation:=public.focused_reserve_assessment(new.user_id,'creator');
 if not (reservation->>'success')::boolean then raise exception '%',reservation->>'error'; end if;
 update public.assessment_usage set status='success',finished_at=now(),saved_exam_id=new.id where id=(reservation->>'receipt')::uuid;
 return new;
end; $$;
revoke all on function private.focused_exam_allowance() from public,anon,authenticated;
drop trigger if exists focused_exam_monthly_allowance on public.exams;
create trigger focused_exam_monthly_allowance before insert on public.exams for each row execute function private.focused_exam_allowance();

create or replace function private.enforce_course_enrollment() returns trigger language plpgsql security definer set search_path='' as $$
declare actor public.users; enrolled integer; allowance integer;
begin
 if auth.uid() is not null and not private.is_admin('can_manage_courses') and not private.feature_allowed('access_courses') then
  raise exception 'Courses are not enabled for your account type';
 end if;
 if exists(select 1 from public.user_courses where user_id=new.user_id and course_id=new.course_id) then return new; end if;
 select * into actor from public.users where id=new.user_id and disabled_at is null for update;
 if not found then raise exception 'Account unavailable'; end if;
 if private.focused_has_premium(actor.id) or exists(select 1 from public.courses where id=new.course_id and teacher_id=actor.id) then return new; end if;
 select (settings->>'free_courses')::int into allowance from public.premium_plan_config where id=true;
 select count(*) into enrolled from public.user_courses uc join public.courses c on c.id=uc.course_id where uc.user_id=actor.id and c.teacher_id is distinct from actor.id;
 if enrolled>=allowance then raise exception 'Free accounts can enroll in % courses. Existing enrollments are kept; leave a course or choose Premium to add another.',allowance; end if;
 return new;
end; $$;

create or replace function public.focused_create_order(profile_id text,selected_plan text,promo text default '',customer_note text default '',free_only boolean default false) returns jsonb language plpgsql set search_path='' as $$
declare cfg jsonb; discount public.premium_promo_codes; price integer; original integer; order_key uuid; months integer;
begin
 perform 1 from public.users where id=profile_id and disabled_at is null for update;
 if not found or selected_plan is null or selected_plan not in ('monthly','annual') then raise exception 'Invalid account or plan'; end if;
 if exists(select 1 from public.premium_orders where user_id=profile_id and status='pending') then raise exception 'You already have a request awaiting administrator review'; end if;
 select settings into cfg from public.premium_plan_config where id=true;
 original:=(cfg->>(case when selected_plan='annual' then 'annual_uzs' else 'monthly_uzs' end))::int; price:=original;
 promo:=upper(trim(promo));
 if promo<>'' then
  select * into discount from public.premium_promo_codes where code=promo for update;
  if not found or not discount.enabled or discount.starts_at>now() or discount.ends_at<=now() or discount.used_count>=discount.max_uses or discount.plan_scope not in ('both',selected_plan) then raise exception 'This code is not valid for this plan at this time'; end if;
  if exists(select 1 from public.premium_redemptions where code=promo and user_id=profile_id) then raise exception 'You have already used this code'; end if;
  if discount.kind='percent' then price:=greatest(0,price-round(price*discount.amount/100.0)::int);
  elsif discount.kind='fixed' then price:=greatest(0,price-discount.amount);
  else price:=0; months:=discount.amount; end if;
 end if;
 if free_only and price<>0 then raise exception 'This code does not grant free access. No purchase request was created'; end if;
 insert into public.premium_orders(user_id,plan,base_uzs,due_uzs,promo_code,note,status,decided_at) values(profile_id,selected_plan,original,price,nullif(promo,''),left(customer_note,1000),case when price=0 then 'approved' else 'pending' end,case when price=0 then now() else null end) returning id into order_key;
 if promo<>'' then
  insert into public.premium_redemptions(code,user_id,order_id) values(promo,profile_id,order_key);
  update public.premium_promo_codes set used_count=used_count+1 where code=promo;
 end if;
 if price=0 then
  months:=coalesce(months,case when selected_plan='annual' then 12 else 1 end);
  insert into public.premium_memberships(user_id,expires_at) values(profile_id,now()+make_interval(months=>months)) on conflict(user_id) do update set expires_at=greatest(now(),public.premium_memberships.expires_at)+make_interval(months=>months),updated_at=now();
 end if;
 return jsonb_build_object('success',true,'id',order_key,'dueUZS',price,'status',case when price=0 then 'approved' else 'pending' end);
end; $$;
create or replace function public.focused_decide_order(actor_id text,order_id uuid,approve boolean,decision_text text default '') returns jsonb language plpgsql set search_path='' as $$
declare actor public.users; purchase public.premium_orders; months integer; recipient text;
begin
 select * into actor from public.users where id=actor_id and role='admin' and disabled_at is null;
 if not found or actor.admin_permissions is not null and not coalesce((actor.admin_permissions->>'can_manage_settings')::boolean,false) then raise exception 'Administrator permission required'; end if;
 select user_id into recipient from public.premium_orders where id=order_id;
 -- Match create/deletion lock ordering and never grant a closed account access.
 perform 1 from public.users where id=recipient and disabled_at is null for update;
 if not found then raise exception 'The requesting account is unavailable'; end if;
 select * into purchase from public.premium_orders where id=order_id for update;
 if not found or purchase.status<>'pending' then raise exception 'This request has already been decided'; end if;
 update public.premium_orders set status=case when approve then 'approved' else 'rejected' end,decided_by=actor_id,decision_note=left(decision_text,1000),decided_at=now() where id=order_id;
 if approve then
  months:=case when purchase.plan='annual' then 12 else 1 end;
  insert into public.premium_memberships(user_id,expires_at) values(purchase.user_id,now()+make_interval(months=>months)) on conflict(user_id) do update set expires_at=greatest(now(),public.premium_memberships.expires_at)+make_interval(months=>months),updated_at=now();
 elsif purchase.promo_code is not null then
  delete from public.premium_redemptions r where r.code=purchase.promo_code and r.user_id=purchase.user_id and r.order_id=purchase.id;
  if found then update public.premium_promo_codes set used_count=greatest(0,used_count-1) where code=purchase.promo_code; end if;
 end if;
 return jsonb_build_object('success',true);
end; $$;

revoke all on function public.focused_membership_status(text),public.focused_reserve_assessment(text,text),public.focused_finish_assessment(text,uuid,boolean),public.focused_create_order(text,text,text,text,boolean),public.focused_decide_order(text,uuid,boolean,text) from public,anon,authenticated;
grant execute on function public.focused_membership_status(text),public.focused_reserve_assessment(text,text),public.focused_finish_assessment(text,uuid,boolean),public.focused_create_order(text,text,text,text,boolean),public.focused_decide_order(text,uuid,boolean,text) to service_role;

-- Extend the authoritative account-deletion routine without dropping its shared-record anonymisation.
create or replace function public.finish_account_deletion(p_request_id uuid)
returns void language plpgsql security invoker set search_path='' as $$
declare request public.account_deletion_requests; item record;
begin
  select * into request from public.account_deletion_requests where id=p_request_id for update;
  if not found or request.state<>'auth_removed' then raise exception 'Native sign-in removal must complete before private-data cleanup'; end if;
  -- Lock the disabled profile against quota/order mutations. Account removal
  -- tombstones this row, so foreign-key ON DELETE CASCADE cannot do this cleanup.
  perform 1 from public.users where id=request.profile_id and disabled_at=request.disabled_at for update;
  if not found then raise exception 'The account state changed; cleanup was not finalised'; end if;
  -- Pending discounts reserve a promo slot; approved access has already consumed
  -- its slot permanently. Release only the pending reservations being removed.
  with released as (
    delete from public.premium_redemptions r using public.premium_orders o
    where r.user_id=request.profile_id and r.order_id=o.id and o.status='pending'
    returning r.code
  ), counts as (select code,count(*)::int n from released group by code)
  update public.premium_promo_codes p set used_count=greatest(0,p.used_count-c.n)
  from counts c where c.code=p.code;
  delete from public.premium_redemptions where user_id=request.profile_id;
  update public.premium_orders set decided_by=null where decided_by=request.profile_id;
  -- Delete only private account-owned rows. Shared classes, published posts,
  -- messages, assessments and submitted classwork keep an anonymised author.
  for item in select * from (values
    ('tutor_conversations','user_id'),('assessment_usage','user_id'),('premium_memberships','user_id'),('premium_orders','user_id'),
    ('user_notes','user_id'),('user_credits','user_id'),('user_courses','user_id'),
    ('uni_journeys','user_id'),('mistake_logs','user_id'),('study_sessions','user_id'),
    ('prep_flashcards','user_id'),('flashcard_progress','user_id'),('bin','owner_id'),
    ('contact_requests','user_id'),('community_requests','requester_id'),
    ('community_memberships','user_id'),('community_group_members','user_id'),
    ('community_publishers','user_id'),('community_profiles','user_id'),('applicant_workspaces','user_id'),('conversation_preferences','user_id')
  ) as scope(table_name,column_name) loop
    if pg_catalog.to_regclass('public.'||item.table_name) is not null then
      execute pg_catalog.format('delete from public.%I where %I = %L',item.table_name,item.column_name,request.profile_id);
    end if;
  end loop;
  delete from public.parent_student_links where parent_id=request.profile_id or student_id=request.profile_id;
  delete from public.auth_account_links where profile_id=request.profile_id or lower(email)=(select lower(email) from public.users where id=request.profile_id);
  -- Older shared records store a display-name snapshot as well as an author ID.
  -- Clear only this member's snapshots, retaining classmates' contributions.
  update public.classes set teacher_name='Deleted user' where teacher_id=request.profile_id;
  if pg_catalog.to_regclass('public.class_teachers') is not null then
    execute 'update public.class_teachers set name=$1 where user_id=$2' using 'Deleted user',request.profile_id;
  end if;
  update public.class_students set name='Deleted user' where user_id=request.profile_id;
  update public.community_groups set owner_name='Deleted user' where owner_id=request.profile_id;
  update public.post_comments set author_name='Deleted user' where author_id=request.profile_id;
  update public.uni_posts set author_name='Deleted user' where author_id=request.profile_id;
  update public.users set first_name='Deleted',surname='user',username='deleted_'||substr(replace(request.id::text,'-',''),1,12),
    email='deleted-'||request.id::text||'@accounts.focused.invalid',avatar='',bio='',telegram_id=null,
    badges=array[]::text[],study_plans='{}'::jsonb,is_premium=false,role='student',admin_permissions=null,auth_user_id=null,
    disabled_at=request.disabled_at
    where id=request.profile_id and disabled_at=request.disabled_at;
  if not found then raise exception 'The account state changed; cleanup was not finalised'; end if;
  update public.account_deletion_requests set state='completed',completed_at=now() where id=request.id;
end; $$;
revoke all on function public.begin_account_deletion(text,uuid) from public,anon,authenticated;
revoke all on function public.cancel_account_deletion(uuid) from public,anon,authenticated;
revoke all on function public.finish_account_deletion(uuid) from public,anon,authenticated;
grant execute on function public.begin_account_deletion(text,uuid) to service_role;
grant execute on function public.cancel_account_deletion(uuid) to service_role;
grant execute on function public.finish_account_deletion(uuid) to service_role;

commit;
