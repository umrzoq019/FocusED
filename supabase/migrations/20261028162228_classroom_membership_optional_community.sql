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


create or replace function private.enroll_class_student(target_class text, target_student text)
returns void language plpgsql security definer set search_path='' as $$
declare actor text:=private.current_user_id(); classroom public.classes; member_name text; class_group text;
begin
  if actor is null or not exists(select 1 from public.users where id=actor and role in ('teacher','admin') and disabled_at is null)
     or not private.manages_class(target_class) then
    raise exception 'You can only enroll students in classrooms you manage';
  end if;
  select * into classroom from public.classes where id=target_class for update;
  if not found then raise exception 'Classroom was not found'; end if;
  select coalesce(nullif(trim(concat_ws(' ',u.first_name,u.surname)),''),u.username,'Student')
    into member_name from public.users u join auth.users account on account.id=u.auth_user_id
    where u.id=target_student and u.role='student' and u.disabled_at is null and account.deleted_at is null
      and (account.banned_until is null or account.banned_until<=now());
  if not found then raise exception 'Select an active registered student'; end if;
  class_group:=private.classroom_group_id(classroom);
  insert into public.class_students(class_id,user_id,name) values(classroom.id,target_student,member_name)
    on conflict(class_id,user_id) do nothing;
  if class_group is not null then
    insert into public.community_group_members(group_id,user_id) values(class_group,target_student)
      on conflict(group_id,user_id) do nothing;
  end if;
end;
$$;
revoke all on function private.enroll_class_student(text,text) from public,anon,authenticated;
grant execute on function private.enroll_class_student(text,text) to postgres,authenticated;

create or replace function public.enroll_class_student(target_class text, target_student text)
returns void language sql security invoker set search_path='' as $$
  select private.enroll_class_student(target_class,target_student);
$$;
revoke all on function public.enroll_class_student(text,text) from public,anon,authenticated;
grant execute on function public.enroll_class_student(text,text) to postgres,authenticated;
