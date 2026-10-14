-- Exported from the applied cloud migration; no runtime account data.
create or replace function private.enroll_class_student(target_class text, target_student text)
returns void language plpgsql security definer set search_path='' as $$
declare actor text:=private.current_user_id(); classroom public.classes; member_name text;
begin
  if actor is null or not exists(select 1 from public.users where id=actor and role in ('teacher','admin') and disabled_at is null)
     or not private.manages_class(target_class) then
    raise exception 'You can only enroll students in classrooms you manage';
  end if;
  select * into classroom from public.classes where id=target_class for update;
  if not found then raise exception 'Classroom was not found'; end if;
  select coalesce(nullif(trim(concat_ws(' ',u.first_name,u.surname)),''),u.username,'Student')
    into member_name from public.users u join auth.users account on account.id=u.auth_user_id
    where u.id=target_student and u.role='student' and u.disabled_at is null
      and (account.banned_until is null or account.banned_until<=now());
  if not found then raise exception 'Select an active registered student'; end if;
  if classroom.group_chat_id is not null then
    perform 1 from public.community_groups where id=classroom.group_chat_id and owner_id=classroom.teacher_id and is_private for share;
    if not found then raise exception 'The classroom community is unavailable; contact an administrator'; end if;
  end if;
  insert into public.class_students(class_id,user_id,name) values(classroom.id,target_student,member_name)
    on conflict(class_id,user_id) do nothing;
  if classroom.group_chat_id is not null then
    insert into public.community_group_members(group_id,user_id) values(classroom.group_chat_id,target_student)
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

