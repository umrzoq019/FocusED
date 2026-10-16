-- Self-service account closure. HTTP authentication/password revalidation is
-- mandatory before these server-only RPCs; no browser role may execute them.
create table if not exists public.account_deletion_requests (
  id uuid primary key default gen_random_uuid(),
  profile_id text not null references public.users(id) on delete cascade,
  auth_user_id uuid not null,
  state text not null default 'reserved' check(state in ('reserved','auth_removed','completed','cancelled')),
  disabled_at timestamptz not null,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);
alter table public.account_deletion_requests enable row level security;
revoke all on public.account_deletion_requests from public,anon,authenticated;
grant select,insert,update,delete on public.account_deletion_requests to service_role;
create index if not exists account_deletion_pending_idx on public.account_deletion_requests(created_at) where state in ('reserved','auth_removed');
create index if not exists account_deletion_profile_idx on public.account_deletion_requests(profile_id);

create or replace function public.begin_account_deletion(p_profile_id text,p_auth_user_id uuid)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare member public.users; request_id uuid:=pg_catalog.gen_random_uuid(); stamp timestamptz:=clock_timestamp();
begin
  perform pg_catalog.pg_advisory_xact_lock(862000183);
  select * into member from public.users where id=p_profile_id and auth_user_id=p_auth_user_id for update;
  if not found or member.disabled_at is not null then raise exception 'The active account could not be verified'; end if;
  if member.role='admin' and member.admin_permissions is null and not exists(select 1 from public.users where id<>member.id and role='admin' and admin_permissions is null and disabled_at is null) then
    raise exception 'Create another unrestricted administrator before deleting this administrator account';
  end if;
  insert into public.account_deletion_requests(id,profile_id,auth_user_id,disabled_at) values(request_id,member.id,p_auth_user_id,stamp);
  update public.users set disabled_at=stamp where id=member.id;
  return jsonb_build_object('requestId',request_id);
end; $$;

create or replace function public.cancel_account_deletion(p_request_id uuid)
returns void language plpgsql security invoker set search_path='' as $$
declare request public.account_deletion_requests;
begin
  select * into request from public.account_deletion_requests where id=p_request_id for update;
  if not found or request.state<>'reserved' then raise exception 'This deletion cannot be cancelled'; end if;
  update public.users set disabled_at=null where id=request.profile_id and auth_user_id=request.auth_user_id and disabled_at=request.disabled_at;
  if not found then raise exception 'The original account restriction changed; administrator review is required'; end if;
  update public.account_deletion_requests set state='cancelled',completed_at=now() where id=request.id;
end; $$;

create or replace function public.finish_account_deletion(p_request_id uuid)
returns void language plpgsql security invoker set search_path='' as $$
declare request public.account_deletion_requests; item record;
begin
  select * into request from public.account_deletion_requests where id=p_request_id for update;
  if not found or request.state<>'auth_removed' then raise exception 'Native sign-in removal must complete before private-data cleanup'; end if;
  -- Delete only private account-owned rows. Shared classes, published posts,
  -- messages, assessments and submitted classwork keep an anonymised author.
  for item in select * from (values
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
    badges=array[]::text[],study_plans='{}'::jsonb,role='student',admin_permissions=null,auth_user_id=null,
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
