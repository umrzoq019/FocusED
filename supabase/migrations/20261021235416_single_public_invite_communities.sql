-- One public discussion, invitation-only additional groups. Preserve group IDs,
-- original text, membership, requests and message history.
begin;
alter table public.community_spaces add column is_public boolean not null default false;
alter table public.community_spaces add column join_code text not null default upper(replace(gen_random_uuid()::text,'-',''));
alter table public.community_spaces add constraint community_invite_code_format check(join_code ~ '^[A-Z0-9]{32}$');
create unique index community_spaces_join_code_unique on public.community_spaces(join_code);
create unique index community_spaces_single_public on public.community_spaces(is_public) where is_public;
-- The oldest existing approved discussion stays the public community. No
-- existing name, description, creator, membership or message is rewritten.
update public.community_spaces set is_public=true where id=(select id from public.community_spaces where status='approved' order by created_at,id limit 1);
insert into public.community_spaces(id,name,description,is_public)
select 'focused-public-community','FocusED community','Questions, study support and useful conversations for every FocusED learner.',true
where not exists(select 1 from public.community_spaces where is_public);

create or replace function private.can_read_community_space(space_id text) returns boolean
language sql stable security definer set search_path='' as $$
  select (select auth.uid()) is not null and (
    private.is_admin('can_manage_community') or exists(
      select 1 from public.community_memberships membership
      where membership.group_id=space_id and membership.user_id=private.current_user_id()
    )
  );
$$;
revoke all on function private.can_read_community_space(text) from public,anon;
grant execute on function private.can_read_community_space(text) to authenticated,service_role;

drop policy if exists public_approved_spaces on public.community_spaces;
drop policy if exists public_approved_messages on public.community_messages;
create policy public_approved_spaces on public.community_spaces for select to anon,authenticated
using(status='approved' and is_public);
create policy member_approved_spaces on public.community_spaces for select to authenticated
using(status='approved' and private.can_read_community_space(id));
create policy public_approved_messages on public.community_messages for select to anon,authenticated
using(removed_at is null and exists(select 1 from public.community_spaces g where g.id=group_id and g.status='approved' and g.is_public));
create policy member_approved_messages on public.community_messages for select to authenticated
using(removed_at is null and private.can_read_community_space(group_id)
  and exists(select 1 from public.community_spaces g where g.id=group_id and g.status='approved'));
-- Table-level SELECT would also disclose the invitation column. Restrict the
-- browser projection even for members; owners fetch codes via checked API.
revoke select on public.community_spaces from anon,authenticated;
grant select(id,name,description,creator_id,status,is_public,created_at) on public.community_spaces to anon,authenticated;

create function public.join_approved_community(actor_id text, invitation_code text default '') returns text
language plpgsql security invoker set search_path='' as $$
declare actor public.users%rowtype; target public.community_spaces%rowtype;
begin
  select * into actor from public.users where id=actor_id and disabled_at is null for share;
  if not found then raise exception 'An active account is required' using errcode='42501'; end if;
  if actor.role<>'admin' and exists(select 1 from public.role_permissions where role=actor.role and feature_key='access_community' and enabled=false) then
    raise exception 'Community access is disabled' using errcode='42501';
  end if;
  if coalesce(invitation_code,'')='' then
    select * into target from public.community_spaces where is_public and status='approved' for share;
  else
    if invitation_code !~ '^[A-Z0-9]{32}$' then raise exception 'Invalid invitation' using errcode='22023'; end if;
    select * into target from public.community_spaces where join_code=invitation_code and not is_public and status='approved' for share;
  end if;
  if not found then raise exception 'Invitation unavailable' using errcode='22023'; end if;
  insert into public.community_memberships(group_id,user_id) values(target.id,actor_id) on conflict(group_id,user_id) do nothing;
  return target.id;
end;
$$;
revoke all on function public.join_approved_community(text,text) from public,anon,authenticated;
grant execute on function public.join_approved_community(text,text) to service_role;

-- Old classroom/discussion groups remain available to their existing members.
-- They must not create a second browsable public community.
update public.community_groups set is_private=true,
  password=case when length(coalesce(password,''))>0 then password else upper(replace(gen_random_uuid()::text,'-','')) end
where not is_private;
create or replace function private.can_read_group(target_group text) returns boolean
language sql stable security definer set search_path='' as $$
  select (select auth.uid()) is not null and (private.manages_group(target_group)
    or exists(select 1 from public.community_group_members where group_id=target_group and user_id=private.current_user_id()));
$$;
drop policy if exists groups_read on public.community_groups;
create policy groups_read on public.community_groups for select to authenticated using(private.can_read_group(id));
-- Existing owner-update policies also allowed admins to mark old groups public.
drop policy if exists groups_owner_update on public.community_groups;
create policy groups_owner_update on public.community_groups for update to authenticated
using(private.manages_group(id)) with check(private.manages_group(id) and is_private);
create or replace function public.join_community_group(target_group text,group_password text default '') returns boolean
language plpgsql security definer set search_path='' as $$
declare actor text:=private.current_user_id(); target public.community_groups%rowtype;
begin
  if actor is null then raise exception 'Authentication required' using errcode='42501'; end if;
  select * into target from public.community_groups where id=target_group for share;
  if not found or not target.is_private or coalesce(target.password,'')='' or target.password<>coalesce(group_password,'') then
    raise exception 'Group or password is incorrect' using errcode='42501';
  end if;
  insert into public.community_group_members(group_id,user_id) values(target_group,actor) on conflict(group_id,user_id) do nothing;
  return true;
end;
$$;
revoke all on function public.join_community_group(text,text) from public,anon;
grant execute on function public.join_community_group(text,text) to authenticated;
commit;
