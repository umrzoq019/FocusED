-- Reviewed deployment draft. Apply with the Supabase migration API and record
-- its returned migration version; this is deliberately not a fabricated timestamp.
-- Existing roles, permission JSON, credentials and learning content are preserved.
alter table public.users add column if not exists is_primary_admin boolean not null default false;
create unique index if not exists users_one_primary_admin on public.users(is_primary_admin) where is_primary_admin;
alter table public.users add constraint users_primary_admin_active check (not is_primary_admin or (role='admin' and disabled_at is null and auth_user_id is not null));

do $seed$
declare candidate text; matches integer;
begin
 select count(*),min(u.id) into matches,candidate
 from public.users u join auth.users a on a.id=u.auth_user_id
 where lower(u.username)='venerable' and lower(u.email)='umrzoqprimqulov48@gmail.com'
   and lower(a.email)='umrzoqprimqulov48@gmail.com' and u.role='admin'
   and u.disabled_at is null and a.deleted_at is null;
 if matches<>1 then raise exception 'The requested active primary administrator identity is not unique and verified'; end if;
 if exists(select 1 from public.users where is_primary_admin and id<>candidate) then raise exception 'A different primary administrator already exists'; end if;
 update public.users set is_primary_admin=true where id=candidate and not is_primary_admin;
end;
$seed$;
grant select(is_primary_admin) on public.users to authenticated;
revoke update(is_primary_admin) on public.users from public,anon,authenticated;
-- Browser clients read their checked balances. All legitimate mutations already
-- use the verified server API or the service-only consume_ai_credit RPC. A broad
-- legacy FOR ALL policy would otherwise bypass administrator target protection.
drop policy if exists credits_admin on public.user_credits;
revoke insert,update,delete on public.user_credits from public,anon,authenticated;

create or replace function private.protect_primary_admin() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if tg_op='INSERT' then
   if new.is_primary_admin then raise exception 'Primary administrator assignment requires a reviewed database migration' using errcode='42501'; end if;
   return new;
 end if;
 if old.is_primary_admin then
   if tg_op='DELETE' then raise exception 'The primary administrator cannot be deleted' using errcode='42501'; end if;
   if new.id is distinct from old.id or new.role is distinct from old.role
      or new.disabled_at is distinct from old.disabled_at or new.auth_user_id is distinct from old.auth_user_id
      or new.is_primary_admin is distinct from old.is_primary_admin
      or new.admin_permissions is distinct from old.admin_permissions then
     raise exception 'The primary administrator authority and sign-in link are protected' using errcode='42501';
   end if;
 elsif tg_op='UPDATE' and new.is_primary_admin is distinct from old.is_primary_admin then
   raise exception 'Primary administrator assignment requires a reviewed database migration' using errcode='42501';
 end if;
 if tg_op='DELETE' then return old; end if;
 return new;
end; $$;
revoke all on function private.protect_primary_admin() from public,anon,authenticated;
create trigger protect_primary_admin before insert or update or delete on public.users for each row execute function private.protect_primary_admin();

create or replace function private.is_admin(permission text default null) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.users where auth_user_id=(select auth.uid()) and disabled_at is null and role='admin'
 and (is_primary_admin or permission is null or admin_permissions is null or coalesce((admin_permissions->>permission)::boolean,false)
 or (permission='can_manage_uni' and coalesce((admin_permissions->>'can_manage_universities')::boolean,false))));
$$;
-- Preserve each existing routine and its ACL while extending its native row-based
-- authorization. Abort on schema drift instead of silently shipping partial authority.
do $routines$
declare routine regprocedure; original text; revised text;
begin
 foreach routine in array array['public.decide_community_request(text,text,boolean,text,jsonb)'::regprocedure,
 'public.send_community_message(text,text,text,text)'::regprocedure,
 'public.focused_decide_order(text,uuid,boolean,text)'::regprocedure] loop
   original:=pg_get_functiondef(routine);
   revised:=replace(original,'actor.admin_permissions is not null','not actor.is_primary_admin and actor.admin_permissions is not null');
   revised:=replace(revised,'actor.admin_permissions is null or','actor.is_primary_admin or actor.admin_permissions is null or');
   if revised=original then raise exception 'Administrator permission routine changed: %',routine; end if;
   execute revised;
 end loop;
end;
$routines$;

create table public.admin_account_deletions (
 id uuid primary key default gen_random_uuid(),
 profile_id text not null,
 auth_user_id uuid,
 actor_id text references public.users(id) on delete set null,
 state text not null default 'reserved' check(state in ('reserved','auth_removed','completed')),
 disabled_at timestamptz not null,
 created_at timestamptz not null default now(), completed_at timestamptz
);
create unique index admin_account_deletion_pending on public.admin_account_deletions(profile_id) where state<>'completed';
alter table public.admin_account_deletions enable row level security;
revoke all on public.admin_account_deletions from public,anon,authenticated;
grant select,insert,update,delete on public.admin_account_deletions to service_role;

-- A shared teaching file must not be overwritten/deleted by another browser
-- while its identical bytes are being retained under platform ownership.
create or replace function private.asset_deletion_in_progress(asset_owner text) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.admin_account_deletions where state<>'completed' and auth_user_id::text=asset_owner);
$$;
revoke all on function private.asset_deletion_in_progress(text) from public,anon,authenticated;
grant execute on function private.asset_deletion_in_progress(text) to authenticated,service_role;
create policy focused_asset_deletion_update_guard on storage.objects as restrictive for update to authenticated
 using(not private.asset_deletion_in_progress(coalesce(owner_id,owner::text)))
 with check(not private.asset_deletion_in_progress(coalesce(owner_id,owner::text)));
create policy focused_asset_deletion_remove_guard on storage.objects as restrictive for delete to authenticated
 using(not private.asset_deletion_in_progress(coalesce(owner_id,owner::text)));

create or replace function private.protect_deletion_in_progress() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if exists(select 1 from public.admin_account_deletions where profile_id=old.id and state<>'completed')
   and (new.auth_user_id is not null or (to_jsonb(new)-'auth_user_id') is distinct from (to_jsonb(old)-'auth_user_id')) then
   raise exception 'Permanent account deletion is in progress; retry deletion instead of changing this account' using errcode='42501';
 end if;
 return new;
end; $$;
revoke all on function private.protect_deletion_in_progress() from public,anon,authenticated;
create trigger protect_deletion_in_progress before update on public.users for each row execute function private.protect_deletion_in_progress();

create or replace function public.begin_admin_account_deletion(p_actor_id text,p_profile_id text,p_username text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare actor public.users; member public.users; request public.admin_account_deletions; stamp timestamptz:=clock_timestamp(); files jsonb; shared_files jsonb;
begin
 perform pg_catalog.pg_advisory_xact_lock(862000184);
 select * into actor from public.users where id=p_actor_id and role='admin' and disabled_at is null for share;
 if not found or not(actor.is_primary_admin or actor.admin_permissions is null or coalesce((actor.admin_permissions->>'can_manage_users')::boolean,false)) then raise exception 'User management permission is required' using errcode='42501'; end if;
 select * into member from public.users where id=p_profile_id for update;
 if not found then raise exception 'The account was not found'; end if;
 if member.is_primary_admin then raise exception 'The primary administrator cannot be deleted' using errcode='42501'; end if;
 if member.id=actor.id then raise exception 'You cannot permanently delete your own account from administrator controls' using errcode='42501'; end if;
 if member.role='admin' and not actor.is_primary_admin then raise exception 'Only the primary administrator can delete administrator accounts' using errcode='42501'; end if;
 if p_username is distinct from member.username then raise exception 'Type the current exact username to confirm this account'; end if;
 select * into request from public.admin_account_deletions where profile_id=member.id and state<>'completed' for update;
 if not found then
   if exists(select 1 from public.account_deletion_requests where profile_id=member.id and state in ('reserved','auth_removed')) then raise exception 'Self-service deletion is already in progress; finish that request first'; end if;
   update public.users set disabled_at=coalesce(disabled_at,stamp) where id=member.id returning * into member;
   insert into public.admin_account_deletions(profile_id,auth_user_id,actor_id,disabled_at)
   values(member.id,member.auth_user_id,actor.id,member.disabled_at) returning * into request;
 end if;
 -- Inventory only. Both private removal and same-URL retention of shared
 -- teaching assets use the Storage API; no storage metadata is changed by SQL.
 select coalesce(jsonb_agg(jsonb_build_object('bucket',o.bucket_id,'path',o.name)),'[]'::jsonb) into shared_files
 from storage.objects o where o.bucket_id in ('course_materials','prep_materials','prep','mark_schemes')
 and (o.owner=request.auth_user_id or o.owner_id=request.auth_user_id::text);
 select coalesce(jsonb_agg(jsonb_build_object('bucket',o.bucket_id,'path',o.name)),'[]'::jsonb) into files
 from storage.objects o where o.bucket_id not in ('course_materials','prep_materials','prep','mark_schemes')
 and (o.owner=request.auth_user_id or o.owner_id=request.auth_user_id::text
 or split_part(o.name,'/',1)=request.profile_id or split_part(o.name,'/',1)=request.auth_user_id::text);
 return jsonb_build_object('requestId',request.id,'profileId',request.profile_id,'authUserId',request.auth_user_id,'state',request.state,'files',files,'sharedFiles',shared_files);
end; $$;

create or replace function public.mark_admin_account_auth_removed(p_request_id uuid,p_actor_id text)
returns void language plpgsql security invoker set search_path='' as $$
declare request public.admin_account_deletions; actor public.users;
begin
 select * into actor from public.users where id=p_actor_id and role='admin' and disabled_at is null;
 if not found or not(actor.is_primary_admin or actor.admin_permissions is null or coalesce((actor.admin_permissions->>'can_manage_users')::boolean,false)) then raise exception 'User management permission is required' using errcode='42501'; end if;
 select * into request from public.admin_account_deletions where id=p_request_id for update;
 if not found then raise exception 'The deletion request was not found'; end if;
 if exists(select 1 from public.users where id=request.profile_id and (is_primary_admin or role='admin' and not actor.is_primary_admin)) then raise exception 'This administrator cannot delete the selected account' using errcode='42501'; end if;
 if request.auth_user_id is not null and exists(select 1 from auth.users where id=request.auth_user_id) then raise exception 'Native sign-in must be permanently removed first'; end if;
 if request.auth_user_id is not null and exists(select 1 from storage.objects where owner=request.auth_user_id or owner_id=request.auth_user_id::text) then raise exception 'Owned storage retention or removal has not finished'; end if;
 if exists(select 1 from storage.objects o where o.bucket_id not in ('course_materials','prep_materials','prep','mark_schemes')
 and (o.owner=request.auth_user_id or o.owner_id=request.auth_user_id::text or split_part(o.name,'/',1)=request.profile_id or split_part(o.name,'/',1)=request.auth_user_id::text)) then raise exception 'Private file removal has not finished'; end if;
 update public.admin_account_deletions set state='auth_removed' where id=request.id and state='reserved';
end; $$;

create or replace function public.finish_admin_account_deletion(p_request_id uuid,p_actor_id text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare request public.admin_account_deletions; actor public.users; member public.users; class_count integer; group_count integer;
begin
 perform pg_catalog.pg_advisory_xact_lock(862000184);
 select * into actor from public.users where id=p_actor_id and role='admin' and disabled_at is null for share;
 if not found or not(actor.is_primary_admin or actor.admin_permissions is null or coalesce((actor.admin_permissions->>'can_manage_users')::boolean,false)) then raise exception 'User management permission is required' using errcode='42501'; end if;
 select * into request from public.admin_account_deletions where id=p_request_id for update;
 if not found then raise exception 'The deletion request was not found'; end if;
 if request.state='completed' then return jsonb_build_object('success',true,'alreadyCompleted',true); end if;
 if request.state<>'auth_removed' then raise exception 'Native sign-in and storage removal must complete first'; end if;
 select * into member from public.users where id=request.profile_id for update;
 if not found or member.disabled_at is distinct from request.disabled_at then raise exception 'The restricted account changed; deletion needs review'; end if;
 if member.is_primary_admin or member.id=actor.id or member.role='admin' and not actor.is_primary_admin then raise exception 'The selected administrator cannot be deleted' using errcode='42501'; end if;
 if request.auth_user_id is not null and exists(select 1 from auth.users where id=request.auth_user_id) then raise exception 'Native sign-in still exists'; end if;
 if request.auth_user_id is not null and exists(select 1 from storage.objects where owner=request.auth_user_id or owner_id=request.auth_user_id::text) then raise exception 'Owned storage still exists'; end if;
 if exists(select 1 from storage.objects o where o.bucket_id not in ('course_materials','prep_materials','prep','mark_schemes')
 and (o.owner=request.auth_user_id or o.owner_id=request.auth_user_id::text or split_part(o.name,'/',1)=request.profile_id or split_part(o.name,'/',1)=request.auth_user_id::text)) then raise exception 'Private files still exist'; end if;
 update public.classes set teacher_id=actor.id,teacher_name=trim(actor.first_name||' '||actor.surname) where teacher_id=member.id;
 get diagnostics class_count=row_count;
 update public.courses set teacher_id=actor.id where teacher_id=member.id;
 update public.community_groups set owner_id=actor.id,owner_name=trim(actor.first_name||' '||actor.surname) where owner_id=member.id;
 get diagnostics group_count=row_count;
 -- Approved private communities use a separate membership model. Keep their
 -- membership/audience and give the acting administrator a native owner role.
 insert into public.community_memberships(group_id,user_id,role)
 select group_id,actor.id,'owner' from public.community_memberships where user_id=member.id and role='owner'
 on conflict(group_id,user_id) do update set role='owner';
 update public.community_spaces set creator_id=actor.id where creator_id=member.id;
 -- Keep audience and replies, remove this person's author snapshots and payloads.
 update public.messages set from_id='deleted-user',from_name='Deleted user',from_avatar='',text='Message removed',attachments='[]'::jsonb where is_group and from_id=member.id;
 delete from public.messages where not is_group and (from_id=member.id or to_id=member.id);
 update public.community_messages set author_id=null,body='Message removed',removed_at=coalesce(removed_at,now()) where author_id=member.id;
 update public.community_notices set author_id=null,title='Removed notice',body='Notice removed with its author account.',archived_at=coalesce(archived_at,now()) where author_id=member.id;
 update public.post_comments set author_id='deleted-user',author_name='Deleted user',author_avatar='',text='Comment removed',edited=true where author_id=member.id;
 update public.uni_posts set author_id='deleted-user',author_name='Deleted user',author_avatar='',title='Removed post',content='Post removed with its author account.',tags=array[]::text[],attachments='[]'::jsonb,edu_level=null,university=null,type=null,status=null,edited=true where author_id=member.id;
 update public.uni_posts set likes=array_remove(likes,member.id) where member.id=any(likes);
 delete from public.student_papers where student_id=member.id;
 delete from public.class_students where user_id=member.id;
 delete from public.community_group_members where user_id=member.id;
 delete from public.prep_flashcards where user_id=member.id;
 delete from public.exams where user_id=member.id;
 delete from public.bin where owner_id=member.id;
 delete from public.contact_requests where user_id=member.id;
 delete from public.auth_account_links where profile_id=member.id or lower(email)=lower(member.email);
 -- Release pending promotional reservations only; consumed free/approved slots
 -- remain consumed, so account deletion cannot replenish a launch quota.
 with released as (delete from public.premium_redemptions r using public.premium_orders o where r.user_id=member.id and r.order_id=o.id and o.status='pending' returning r.code),
 counts as (select code,count(*)::int n from released group by code)
 update public.premium_promo_codes p set used_count=greatest(0,p.used_count-c.n) from counts c where c.code=p.code;
 -- Remaining foreign keys delete private progress, memberships, admissions JSON,
 -- AI history, usage, credits, requests and orders; SET NULL preserves reviewers.
 delete from public.users where id=member.id;
 update public.admin_account_deletions set state='completed',completed_at=now() where id=request.id;
 return jsonb_build_object('success',true,'transferredClasses',class_count,'transferredGroups',group_count);
end; $$;

revoke all on function public.begin_admin_account_deletion(text,text,text) from public,anon,authenticated;
revoke all on function public.mark_admin_account_auth_removed(uuid,text) from public,anon,authenticated;
revoke all on function public.finish_admin_account_deletion(uuid,text) from public,anon,authenticated;
grant execute on function public.begin_admin_account_deletion(text,text,text) to service_role;
grant execute on function public.mark_admin_account_auth_removed(uuid,text) to service_role;
grant execute on function public.finish_admin_account_deletion(uuid,text) to service_role;
