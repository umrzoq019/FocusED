-- Exported from applied cloud migration history; runtime data excluded.
-- Secure service-only handoff used by the Auth creation trigger. Random token prevents public signup from claiming an existing profile.
create table if not exists public.auth_account_links(token uuid primary key default gen_random_uuid(),email text not null,profile_id text references public.users(id),approved_role text not null default 'student',admin_permissions jsonb,created_at timestamptz not null default now());

alter table public.auth_account_links enable row level security;

revoke all on public.auth_account_links from anon,authenticated;

grant all on public.auth_account_links to service_role;

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path='' as $$
declare pending public.auth_account_links; requested_role text; first_name_value text; surname_value text;
begin
  select * into pending from public.auth_account_links where token::text=new.raw_user_meta_data->>'account_link_token' and lower(email)=lower(new.email) and created_at>now()-interval '1 hour';
  if found and pending.profile_id is not null then
    update public.users set auth_user_id=new.id where id=pending.profile_id and auth_user_id is null and lower(email)=lower(new.email);
    if not found then raise exception 'Existing account could not be linked'; end if;
  else
    requested_role:=case when pending.token is not null then pending.approved_role else coalesce(new.raw_user_meta_data->>'requested_role','student') end;
    if requested_role not in ('student','teacher','parent') and not (requested_role='admin' and pending.approved_role='admin') then requested_role:='student'; end if;
    first_name_value:=left(coalesce(new.raw_user_meta_data->>'first_name','Learner'),100);
    surname_value:=left(coalesce(new.raw_user_meta_data->>'surname',''),100);
    insert into public.users(id,auth_user_id,first_name,surname,username,email,role,avatar,admin_permissions)
      values(new.id::text,new.id,first_name_value,surname_value,coalesce(nullif(new.raw_user_meta_data->>'username',''),'learner_'||substr(new.id::text,1,8)),lower(new.email),requested_role,upper(left(first_name_value,1)||left(surname_value,1)),pending.admin_permissions);
  end if;
  if pending.token is not null then delete from public.auth_account_links where token=pending.token; end if;
  insert into public.user_credits(user_id) select id from public.users where auth_user_id=new.id on conflict(user_id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public,anon,authenticated;

create or replace function private.sync_auth_email() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if new.email is distinct from old.email then update public.users set email=lower(new.email) where auth_user_id=new.id; end if;
  return new;
end;
$$;

revoke execute on function private.sync_auth_email() from public,anon,authenticated;

create trigger focused_auth_email_sync after update of email on auth.users for each row execute function private.sync_auth_email();

alter table public.user_courses add column if not exists completed_lectures jsonb not null default '[]';

alter table public.summatives add column if not exists time_limit integer;

alter table public.summatives add column if not exists available_from timestamptz;

alter table public.summatives add column if not exists available_until timestamptz;

alter table public.summatives add column if not exists timer_mode text default 'countdown';

alter table public.summatives add column if not exists results_mode text default 'after_submission';

alter table public.summatives add column if not exists proctoring boolean not null default false;

alter table public.summatives add column if not exists curriculum text;

alter table public.summatives add column if not exists subject text;

alter table public.summatives add column if not exists language text default 'en';

alter table public.summatives add column if not exists exam_type text;

alter table public.student_papers add column if not exists started_at timestamptz;

alter table public.student_papers add column if not exists submitted_at timestamptz;

alter table public.student_papers add column if not exists violations jsonb not null default '[]';

alter table public.student_papers add column if not exists progress jsonb not null default '{}';

alter table public.student_papers add column if not exists grading_results jsonb;

alter table public.student_papers add column if not exists question_marks jsonb;

create or replace function private.guard_student_paper() returns trigger language plpgsql set search_path='' as $$
begin
  if current_user in ('postgres','service_role','supabase_admin') then return new; end if;
  if private.manages_class(new.class_id) then return new; end if;
  if tg_op='INSERT' then
    if new.mark is not null or new.feedback is not null or new.grading_results is not null or new.question_marks is not null or new.comments is not null then raise exception 'Students cannot assign grades'; end if;
  else
    if old.submitted_at is not null or old.mark is not null then raise exception 'Submitted papers cannot be edited'; end if;
    if new.student_id is distinct from old.student_id or new.class_id is distinct from old.class_id or new.summative_id is distinct from old.summative_id
       or new.mark is distinct from old.mark or new.total_marks is distinct from old.total_marks or new.feedback is distinct from old.feedback or new.grading_results is distinct from old.grading_results or new.question_marks is distinct from old.question_marks or new.comments is distinct from old.comments then raise exception 'Students cannot change paper ownership or grades'; end if;
  end if;
  if not exists(select 1 from public.summatives where id=new.summative_id and class_id=new.class_id) then raise exception 'Paper does not belong to this class'; end if;
  return new;
end;
$$;

revoke execute on function private.guard_student_paper() from public,anon,authenticated;

create trigger focused_guard_student_paper before insert or update on public.student_papers for each row execute function private.guard_student_paper();

create policy papers_student_draft_update on public.student_papers for update to authenticated using(student_id=private.current_user_id() and submitted_at is null and mark is null) with check(student_id=private.current_user_id() and private.can_read_class(class_id));

create table if not exists public.user_notes(id text primary key,user_id text not null references public.users(id) on delete cascade,title text not null default 'Untitled Note',content text not null default '',subject text default '',date text,updated_at timestamptz not null default now());

alter table public.user_notes enable row level security;

revoke all on public.user_notes from anon;

grant select,insert,update,delete on public.user_notes to authenticated,service_role;

create policy notes_owner on public.user_notes for all to authenticated using(user_id=private.current_user_id()) with check(user_id=private.current_user_id());

create index if not exists notes_user_idx on public.user_notes(user_id);

create or replace function public.award_focus_points(profile_id text,points integer) returns jsonb language plpgsql security invoker set search_path='' as $$
declare result public.users;
begin
  if points<1 or points>100 then raise exception 'Invalid points'; end if;
  update public.users set xp=xp+points,level=floor((xp+points)/100.0)::integer+1 where id=profile_id and disabled_at is null returning * into result;
  if not found then raise exception 'Account not found'; end if;
  return jsonb_build_object('xp',result.xp,'level',result.level);
end;
$$;

revoke all on function public.award_focus_points(text,integer) from public,anon,authenticated;

grant execute on function public.award_focus_points(text,integer) to service_role;

create or replace function public.redeem_promo(profile_id text,promo_code text) returns jsonb language plpgsql security invoker set search_path='' as $$
declare config public.system_settings; promos jsonb; promo jsonb; promo_index integer; reward integer;
begin
  if not exists(select 1 from public.users where id=profile_id and disabled_at is null) then raise exception 'Account not found'; end if;
  select * into config from public.system_settings where key='promocodes' for update;
  if not found then return jsonb_build_object('success',false,'error','Invalid promocode.'); end if;
  promos:=config.value::jsonb;
  select value,(ordinality-1)::integer into promo,promo_index from jsonb_array_elements(promos) with ordinality where upper(value->>'code')=upper(trim(promo_code)) limit 1;
  if promo is null then return jsonb_build_object('success',false,'error','Invalid promocode.'); end if;
  if coalesce(promo->'usedBy','[]'::jsonb) ? profile_id then return jsonb_build_object('success',false,'error','You already redeemed this code.'); end if;
  if coalesce((promo->>'maxUses')::integer,0)>0 and jsonb_array_length(coalesce(promo->'usedBy','[]'::jsonb)) >= (promo->>'maxUses')::integer then return jsonb_build_object('success',false,'error','This code has reached its redemption limit.'); end if;
  if promo->>'type'='credits' then
    reward:=coalesce((promo->>'amount')::integer,50);
    if reward<1 or reward>100000 then raise exception 'Invalid promotion reward'; end if;
    insert into public.user_credits(user_id,credits) values(profile_id,30+reward) on conflict(user_id) do update set credits=public.user_credits.credits+reward;
  elsif promo->>'type'='premium' then update public.users set is_premium=true where id=profile_id;
  else return jsonb_build_object('success',false,'error','This promocode is unavailable.'); end if;
  promo:=jsonb_set(promo,'{usedBy}',coalesce(promo->'usedBy','[]'::jsonb)||jsonb_build_array(profile_id));
  promos:=jsonb_set(promos,array[promo_index::text],promo);
  update public.system_settings set value=promos::text,updated_at=now() where key='promocodes';
  return jsonb_build_object('success',true,'message',case when reward is not null then 'Redeemed: +'||reward||' AI credits' else 'Premium status unlocked' end);
end;
$$;

revoke all on function public.redeem_promo(text,text) from public,anon,authenticated;

grant execute on function public.redeem_promo(text,text) to service_role;
