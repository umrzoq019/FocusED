-- Fail closed before restricting or removing an account with shared teaching assets.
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
 -- Never disable or remove Auth while shared objects still belong to the user.
 if member.auth_user_id is not null and exists(select 1 from storage.objects o where o.bucket_id in ('course_materials','prep_materials','prep','mark_schemes') and (o.owner=member.auth_user_id or o.owner_id=member.auth_user_id::text)) then
   raise exception 'Shared teaching files must be transferred before this account can be permanently deleted' using errcode='P0001';
 end if;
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

revoke all on function public.begin_admin_account_deletion(text,text,text) from public, anon, authenticated;
grant execute on function public.begin_admin_account_deletion(text,text,text) to service_role;
