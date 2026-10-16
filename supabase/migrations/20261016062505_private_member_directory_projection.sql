create or replace function private.member_directory()
returns table(id text,first_name text,surname text,username text,role text,avatar text)
language sql stable security definer set search_path='' as $$
  select member.id,member.first_name,member.surname,member.username,member.role,member.avatar
  from public.users member where (select auth.uid()) is not null
    and (select private.current_user_id()) is not null and member.disabled_at is null
    and (member.id=(select private.current_user_id()) or (select private.is_admin('can_manage_users')));
$$;
revoke all on function private.member_directory() from public,anon;
grant execute on function private.member_directory() to authenticated,service_role;

create or replace function public.user_directory()
returns table(id text,first_name text,surname text,username text,role text,avatar text)
language sql stable security invoker set search_path='' as $$
  select * from private.member_directory();
$$;
revoke all on function public.user_directory() from public,anon;
grant execute on function public.user_directory() to authenticated,service_role;
