create table if not exists public.class_teachers (
  class_id text not null references public.classes(id) on delete cascade,
  user_id text not null references public.users(id) on delete cascade,
  name text not null,
  joined_at timestamptz not null default now(),
  primary key(class_id,user_id)
);
create index if not exists class_teachers_user_idx on public.class_teachers(user_id);
alter table public.class_teachers enable row level security;
revoke all on public.class_teachers from public,anon,authenticated;
grant select on public.class_teachers to authenticated;
grant select,insert,update,delete on public.class_teachers to service_role;
revoke delete on public.classes from authenticated;

create or replace function private.manages_class(target_class text) returns boolean language sql stable security definer set search_path='' as $$
  select (select auth.uid()) is not null and (select private.current_user_id()) is not null and
    (private.is_admin('can_manage_classes')
      or ((select private.current_user_role()) in ('teacher','admin') and exists(select 1 from public.classes where id=target_class and teacher_id=private.current_user_id()))
      or ((select private.current_user_role()) in ('student','teacher','admin') and exists(select 1 from public.class_teachers where class_id=target_class and user_id=private.current_user_id())));
$$;
revoke all on function private.manages_class(text) from public,anon;
grant execute on function private.manages_class(text) to authenticated,service_role;
drop policy if exists class_teachers_read on public.class_teachers;
create policy class_teachers_read on public.class_teachers for select to authenticated using(private.can_read_class(class_id));

drop policy if exists classes_write on public.classes;
drop policy if exists classes_insert on public.classes;
drop policy if exists classes_update on public.classes;
drop policy if exists classes_delete on public.classes;
create policy classes_insert on public.classes for insert to authenticated with check(private.is_admin('can_manage_classes') or
  (teacher_id=(select private.current_user_id()) and (select private.current_user_role())='teacher' and (select private.feature_allowed('can_create_class'))));
create policy classes_update on public.classes for update to authenticated using(private.manages_class(id)) with check(private.manages_class(id));

create or replace function private.protect_classroom_owner() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if (select auth.uid()) is not null and (new.teacher_id is distinct from old.teacher_id or new.id is distinct from old.id or new.group_chat_id is distinct from old.group_chat_id)
    and not private.is_admin('can_manage_classes') then
    raise exception using errcode='42501',message='The classroom owner and private community cannot be reassigned.';
  end if;
  return new;
end;
$$;
revoke all on function private.protect_classroom_owner() from public,anon,authenticated;
drop trigger if exists protect_classroom_owner on public.classes;
create trigger protect_classroom_owner before update on public.classes for each row execute function private.protect_classroom_owner();

-- Classroom participation does not depend on the optional legacy discussion.
-- A missing, public, shared or differently owned group never grants access.
create or replace function private.classroom_group_id(classroom public.classes)
returns text language plpgsql security invoker set search_path='' as $classroom_group$
declare result text;
begin
  select g.id into result from public.community_groups g
    where g.id=classroom.group_chat_id and g.owner_id=classroom.teacher_id and g.is_private
      and not exists(select 1 from public.classes other where other.group_chat_id=g.id and other.id<>classroom.id)
    for share;
  return result;
end;
$classroom_group$;
revoke all on function private.classroom_group_id(public.classes) from public,anon,authenticated;
grant execute on function private.classroom_group_id(public.classes) to postgres;

create or replace function private.manage_classroom(target_class text, requested_action text, details jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  actor text:=private.current_user_id();
  classroom public.classes;
  target public.users;
  owner_access boolean;
  manager_access boolean;
  is_teacher boolean;
  member_name text;
  member_role text;
  entered_username text;
  class_group text;
begin
  if actor is null or not private.feature_allowed('access_classrooms') then
    raise exception using errcode='42501',message='Classroom access is not enabled for your account.';
  end if;
  select * into classroom from public.classes where id=target_class for update;
  if not found or not private.can_read_class(target_class) then
    raise exception using errcode='42501',message='This classroom is unavailable to your account.';
  end if;
  class_group:=private.classroom_group_id(classroom);
  owner_access:=classroom.teacher_id=actor or private.is_admin('can_manage_classes');
  manager_access:=private.manages_class(target_class);
  if requested_action='leave' then
    if classroom.teacher_id=actor then
      raise exception using errcode='22023',message='The classroom owner must delete the classroom instead of leaving it.';
    end if;
    if not exists(select 1 from public.class_students where class_id=target_class and user_id=actor)
      and not exists(select 1 from public.class_teachers where class_id=target_class and user_id=actor) then
      raise exception using errcode='42501',message='You are not a member of this classroom.';
    end if;
    delete from public.class_students where class_id=target_class and user_id=actor;
    delete from public.class_teachers where class_id=target_class and user_id=actor;
    if class_group is not null then delete from public.community_group_members where group_id=class_group and user_id=actor; end if;
    return jsonb_build_object('classId',target_class,'left',true);
  end if;
  if not manager_access then raise exception using errcode='42501',message='Only a classroom teacher can change these settings.'; end if;
  if requested_action='rename' then
    if jsonb_typeof(details->'name') is distinct from 'string' or jsonb_typeof(details->'subject') is distinct from 'string'
      or length(trim(details->>'name')) not between 1 and 100 or length(trim(details->>'subject')) not between 1 and 80 then
      raise exception using errcode='22023',message='Enter a classroom name and subject within their limits.';
    end if;
    update public.classes set name=trim(details->>'name'),subject=trim(details->>'subject') where id=target_class;
    if class_group is not null then
      update public.community_groups set name=trim(details->>'name')||' (Class Group)' where id=class_group and owner_id=classroom.teacher_id and is_private;
    end if;
  elsif requested_action='add_member' then
    entered_username:=trim(details->>'username');
    member_role:=details->>'role';
    if entered_username is null or entered_username!~'^[A-Za-z0-9_]{3,20}$' or member_role not in ('teacher','student') or member_role is null then
      raise exception using errcode='22023',message='Enter an exact username and choose Teacher or Student.';
    end if;
    if member_role='teacher' and not owner_access then raise exception using errcode='42501',message='Only the owner can appoint classroom teachers.'; end if;
    select u.* into target from public.users u join auth.users account on account.id=u.auth_user_id
      where lower(u.username)=lower(entered_username) and u.disabled_at is null and account.deleted_at is null
        and (account.banned_until is null or account.banned_until<=now());
    if not found then raise exception using errcode='22023',message='No active account has that exact username.'; end if;
    if target.id=classroom.teacher_id then raise exception using errcode='22023',message='This account already owns the classroom.'; end if;
    if member_role='teacher' and target.role not in ('student','teacher','admin') then raise exception using errcode='22023',message='A parent account cannot be a classroom teacher.'; end if;
    if not owner_access and exists(select 1 from public.class_teachers where class_id=target_class and user_id=target.id) then
      raise exception using errcode='42501',message='Only the owner can change classroom teachers.';
    end if;
    member_name:=coalesce(nullif(trim(concat_ws(' ',target.first_name,target.surname)),''),target.username);
    if member_role='teacher' then
      delete from public.class_students where class_id=target_class and user_id=target.id;
      insert into public.class_teachers(class_id,user_id,name) values(target_class,target.id,member_name) on conflict(class_id,user_id) do update set name=excluded.name;
    else
      delete from public.class_teachers where class_id=target_class and user_id=target.id;
      insert into public.class_students(class_id,user_id,name) values(target_class,target.id,member_name) on conflict(class_id,user_id) do update set name=excluded.name;
    end if;
    if class_group is not null then
      insert into public.community_group_members(group_id,user_id) values(class_group,target.id) on conflict(group_id,user_id) do nothing;
    end if;
    return jsonb_build_object('classId',target_class,'member',jsonb_build_object('userId',target.id,'name',member_name,'role',member_role));
  elsif requested_action='remove_member' then
    if details->>'memberId' is null or details->>'memberId'=classroom.teacher_id then raise exception using errcode='22023',message='The classroom owner cannot be removed.'; end if;
    is_teacher:=exists(select 1 from public.class_teachers where class_id=target_class and user_id=details->>'memberId');
    if is_teacher and not owner_access then raise exception using errcode='42501',message='Only the owner can remove classroom teachers.'; end if;
    delete from public.class_students where class_id=target_class and user_id=details->>'memberId';
    delete from public.class_teachers where class_id=target_class and user_id=details->>'memberId';
    if class_group is not null then delete from public.community_group_members where group_id=class_group and user_id=details->>'memberId'; end if;
  elsif requested_action='delete' then
    if not owner_access then raise exception using errcode='42501',message='Only the owner or an authorized administrator can delete this classroom.'; end if;
    if details->>'confirmation' is distinct from 'DELETE' then raise exception using errcode='22023',message='Type DELETE to delete this classroom for everyone.'; end if;
    if classroom.group_chat_id is not null and exists(select 1 from public.classes where group_chat_id=classroom.group_chat_id and id<>target_class) then
      raise exception using errcode='22023',message='This private community is linked to another classroom. An administrator must review the links.';
    end if;
    if classroom.group_chat_id is not null and exists(select 1 from public.community_groups where id=classroom.group_chat_id)
      and not exists(select 1 from public.community_groups where id=classroom.group_chat_id and owner_id=classroom.teacher_id and is_private) then
      raise exception using errcode='22023',message='The private class community must be checked before deleting this classroom.';
    end if;
    delete from public.student_papers where class_id=target_class;
    delete from public.classes where id=target_class;
    if class_group is not null then
      delete from public.messages where to_id=class_group and is_group;
      delete from public.community_groups where id=class_group and owner_id=classroom.teacher_id and is_private;
    end if;
    return jsonb_build_object('classId',target_class,'deleted',true);
  else
    raise exception using errcode='22023',message='Choose a supported classroom action.';
  end if;
  return jsonb_build_object('classId',target_class);
end;
$$;
revoke all on function private.manage_classroom(text,text,jsonb) from public,anon;
grant execute on function private.manage_classroom(text,text,jsonb) to authenticated;

create or replace function public.manage_classroom(target_class text, requested_action text, details jsonb default '{}') returns jsonb language sql security invoker set search_path='' as $$
  select private.manage_classroom(target_class,requested_action,details);
$$;
revoke all on function public.manage_classroom(text,text,jsonb) from public,anon;
grant execute on function public.manage_classroom(text,text,jsonb) to authenticated;

create or replace function private.join_class_by_code(class_code text) returns public.classes language plpgsql security definer set search_path='' as $$
declare actor text:=private.current_user_id(); result public.classes; member_name text; class_group text;
begin
  if actor is null or not private.feature_allowed('access_classrooms') then raise exception using errcode='42501',message='Classroom access is required.'; end if;
  select * into result from public.classes where upper(code)=upper(trim(class_code)) for update;
  if not found then raise exception using errcode='22023',message='Class code was not found.'; end if;
  if result.teacher_id=actor or exists(select 1 from public.class_teachers where class_id=result.id and user_id=actor) then return result; end if;
  select coalesce(nullif(trim(concat_ws(' ',first_name,surname)),''),username) into member_name from public.users where id=actor;
  insert into public.class_students(class_id,user_id,name) values(result.id,actor,member_name) on conflict(class_id,user_id) do nothing;
  class_group:=private.classroom_group_id(result);
  if class_group is not null then
    insert into public.community_group_members(group_id,user_id) values(class_group,actor) on conflict(group_id,user_id) do nothing;
  end if;
  return result;
end;
$$;
revoke all on function private.join_class_by_code(text) from public,anon;
grant execute on function private.join_class_by_code(text) to authenticated;
create or replace function public.join_class_by_code(class_code text) returns public.classes language sql security invoker set search_path='' as $$
  select private.join_class_by_code(class_code);
$$;
revoke all on function public.join_class_by_code(text) from public,anon;
grant execute on function public.join_class_by_code(text) to authenticated;

drop policy if exists class_sessions_insert on public.class_sessions;
drop policy if exists class_sessions_update on public.class_sessions;
drop policy if exists class_sessions_delete on public.class_sessions;
create policy class_sessions_insert on public.class_sessions for insert to authenticated with check(
  (select private.feature_allowed('access_classrooms')) and private.manages_class(class_id)
  and ((select private.current_user_role())<>'teacher' or (select private.feature_allowed('can_create_class'))));
create policy class_sessions_update on public.class_sessions for update to authenticated using(
  (select private.feature_allowed('access_classrooms')) and private.manages_class(class_id)
  and ((select private.current_user_role())<>'teacher' or (select private.feature_allowed('can_create_class')))) with check(
  (select private.feature_allowed('access_classrooms')) and private.manages_class(class_id)
  and ((select private.current_user_role())<>'teacher' or (select private.feature_allowed('can_create_class'))));
create policy class_sessions_delete on public.class_sessions for delete to authenticated using(
  (select private.feature_allowed('access_classrooms')) and private.manages_class(class_id)
  and ((select private.current_user_role())<>'teacher' or (select private.feature_allowed('can_create_class'))));

do $$ begin
  if exists(select 1 from pg_publication where pubname='supabase_realtime')
    and not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='class_teachers') then
    alter publication supabase_realtime add table public.class_teachers;
  end if;
end $$;
