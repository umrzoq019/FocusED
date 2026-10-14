-- All permission changes are inside one transaction statement and restored before commit.
do $$
declare actor public.users; target_course uuid; original_enabled boolean; original_limit text; had_limit boolean;
begin
  select * into actor from public.users where surname='Security QA' and email ~ '^focused\.qa\.student\.[a-z0-9]+@example\.com$' and disabled_at is null;
  if not found then raise exception 'Disposable security QA account is required'; end if;
  select id into target_course from public.courses limit 1;
  if target_course is null then raise exception 'A catalogue course is required'; end if;
  select enabled into original_enabled from public.role_permissions where role='student' and feature_key='access_courses';
  if not found then raise exception 'Student course permission configuration is required'; end if;
  perform set_config('request.jwt.claims',jsonb_build_object('sub',actor.auth_user_id,'role','authenticated')::text,true);
  update public.role_permissions set enabled=false where role='student' and feature_key='access_courses';
  if private.feature_allowed('access_courses') then raise exception 'Disabled course permission was not enforced'; end if;
  begin
    insert into public.user_courses(user_id,course_id) values(actor.id,target_course);
    raise exception 'A disabled course enrollment unexpectedly succeeded';
  exception when raise_exception then
    if sqlerrm not like 'Courses are not enabled%' then raise; end if;
  end;
  update public.role_permissions set enabled=original_enabled where role='student' and feature_key='access_courses';
  select value into original_limit from public.system_settings where key='course_limit_standard';
  had_limit:=found;
  insert into public.system_settings(key,value) values('course_limit_standard','0') on conflict(key) do update set value='0';
  begin
    insert into public.user_courses(user_id,course_id) values(actor.id,target_course);
    raise exception 'A zero enrollment limit unexpectedly allowed a course';
  exception when raise_exception then
    if sqlerrm not like 'Your enrollment limit is 0 courses.%' then raise; end if;
  end;
  if had_limit then update public.system_settings set value=original_limit where key='course_limit_standard';
  else delete from public.system_settings where key='course_limit_standard'; end if;
end;
$$;
select 'Feature disablement and custom course limit verified; temporary settings restored before commit.' verification;
