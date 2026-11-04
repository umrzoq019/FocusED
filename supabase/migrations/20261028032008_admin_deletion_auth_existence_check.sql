-- Limit access to native Auth rows to one boolean lookup for service-only deletion RPCs.
create or replace function private.admin_auth_user_exists(p_auth_user_id uuid)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from auth.users where id=p_auth_user_id);
$$;
revoke all on function private.admin_auth_user_exists(uuid) from public, anon, authenticated;
grant execute on function private.admin_auth_user_exists(uuid) to service_role;

create or replace function public.mark_admin_account_auth_removed(p_request_id uuid,p_actor_id text)
returns void language plpgsql security invoker set search_path='' as $$
declare request public.admin_account_deletions; actor public.users;
begin
 select * into actor from public.users where id=p_actor_id and role='admin' and disabled_at is null;
 if not found or not(actor.is_primary_admin or actor.admin_permissions is null or coalesce((actor.admin_permissions->>'can_manage_users')::boolean,false)) then raise exception 'User management permission is required' using errcode='42501'; end if;
 select * into request from public.admin_account_deletions where id=p_request_id for update;
 if not found then raise exception 'The deletion request was not found'; end if;
 if exists(select 1 from public.users where id=request.profile_id and (is_primary_admin or role='admin' and not actor.is_primary_admin)) then raise exception 'This administrator cannot delete the selected account' using errcode='42501'; end if;
 if request.auth_user_id is not null and private.admin_auth_user_exists(request.auth_user_id) then raise exception 'Native sign-in must be permanently removed first'; end if;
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
 if request.auth_user_id is not null and private.admin_auth_user_exists(request.auth_user_id) then raise exception 'Native sign-in still exists'; end if;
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

revoke all on function public.mark_admin_account_auth_removed(uuid,text) from public, anon, authenticated;
revoke all on function public.finish_admin_account_deletion(uuid,text) from public, anon, authenticated;
grant execute on function public.mark_admin_account_auth_removed(uuid,text) to service_role;
grant execute on function public.finish_admin_account_deletion(uuid,text) to service_role;
