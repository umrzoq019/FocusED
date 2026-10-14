-- Exported from applied cloud migration history; runtime data excluded.
alter table public.exams add column if not exists metadata jsonb not null default '{}';

-- Secret settings are server-only, even for administrators. The verified settings API returns masks.
drop policy if exists settings_read on public.system_settings;

drop policy if exists settings_public_read on public.system_settings;

drop policy if exists settings_member_read on public.system_settings;

drop policy if exists settings_insert on public.system_settings;

drop policy if exists settings_update on public.system_settings;

drop policy if exists settings_delete on public.system_settings;

create policy settings_public_read on public.system_settings for select to anon
  using(lower(key) !~ '(^api_|api_?key|service_?role|private|secret|token|password)' and lower(key) not like 'promo%');

create policy settings_member_read on public.system_settings for select to authenticated
  using(lower(key) !~ '(^api_|api_?key|service_?role|private|secret|token|password)' and (lower(key) not like 'promo%' or private.is_admin('can_manage_settings')));

create policy settings_insert on public.system_settings for insert to authenticated
  with check(private.is_admin('can_manage_settings') and lower(key) !~ '(^api_|api_?key|service_?role|private|secret|token|password)');

create policy settings_update on public.system_settings for update to authenticated
  using(private.is_admin('can_manage_settings') and lower(key) !~ '(^api_|api_?key|service_?role|private|secret|token|password)')
  with check(private.is_admin('can_manage_settings') and lower(key) !~ '(^api_|api_?key|service_?role|private|secret|token|password)');

create policy settings_delete on public.system_settings for delete to authenticated
  using(private.is_admin('can_manage_settings') and lower(key) !~ '(^api_|api_?key|service_?role|private|secret|token|password)');

-- A teacher can open papers bound to their assessment; essays retain owner/admin privacy.
drop policy if exists focused_private_asset_read on storage.objects;

create policy focused_private_asset_read on storage.objects for select to authenticated using(
  (bucket_id in ('papers','essays') and (
    (storage.foldername(storage.objects.name))[1]=private.current_user_id()
    or private.is_admin('can_manage_classes')
    or (bucket_id='papers' and exists(
      select 1 from public.summatives s
      where s.id=(storage.foldername(storage.objects.name))[2] and private.manages_class(s.class_id)))))
  or (bucket_id='mark_schemes' and private.manages_class((storage.foldername(storage.objects.name))[1]))
  or (bucket_id='prep' and private.is_admin('can_manage_prep')));

create or replace function private.enforce_course_enrollment() returns trigger
language plpgsql security definer set search_path='' as $$
declare actor public.users; course_limit integer; enrolled integer; configured_limit text;
begin
  if auth.uid() is not null and not private.is_admin('can_manage_courses') and not private.feature_allowed('access_courses') then
    raise exception 'Courses are not enabled for your account type';
  end if;
  if exists(select 1 from public.user_courses where user_id=new.user_id and course_id=new.course_id) then return new; end if;
  select * into actor from public.users where id=new.user_id and disabled_at is null for update;
  if not found then raise exception 'Account unavailable'; end if;
  if actor.role='admin' then return new; end if;
  select value into configured_limit from public.system_settings
    where key=case when actor.is_premium then 'course_limit_premium' else 'course_limit_standard' end;
  if configured_limit ~ '^[0-9]+$' then course_limit:=least(configured_limit::numeric,1000)::integer; end if;
  course_limit:=coalesce(course_limit,case when actor.is_premium then 5 else 2 end);
  select count(*) into enrolled from public.user_courses where user_id=new.user_id;
  if enrolled>=course_limit then raise exception 'Your enrollment limit is % courses. Unenroll from a course or contact an administrator.',course_limit; end if;
  return new;
end;
$$;

revoke execute on function private.enforce_course_enrollment() from public,anon,authenticated;

create or replace function private.derive_course_progress() returns trigger
language plpgsql security definer set search_path='' as $$
declare valid_ids jsonb; lecture_count integer; completed_count integer;
begin
  if jsonb_typeof(new.completed_lectures)<>'array' then raise exception 'Completed lessons must be a list'; end if;
  select count(*) into lecture_count from public.course_lectures l join public.course_subtopics s on l.subtopic_id=s.id where s.course_id=new.course_id;
  select coalesce(jsonb_agg(distinct l.id::text),'[]'::jsonb) into valid_ids
    from public.course_lectures l join public.course_subtopics s on l.subtopic_id=s.id
    where s.course_id=new.course_id and new.completed_lectures @> jsonb_build_array(l.id::text);
  completed_count:=jsonb_array_length(valid_ids);
  new.completed_lectures:=valid_ids;
  new.progress:=case when lecture_count>0 then round(completed_count::numeric*100/lecture_count)::integer else 0 end;
  return new;
end;
$$;

revoke execute on function private.derive_course_progress() from public,anon,authenticated;

drop trigger if exists focused_course_enrollment_limit on public.user_courses;

create trigger focused_course_enrollment_limit before insert on public.user_courses for each row execute function private.enforce_course_enrollment();

drop trigger if exists focused_course_progress on public.user_courses;

create trigger focused_course_progress before insert or update of completed_lectures,progress,course_id on public.user_courses for each row execute function private.derive_course_progress();

revoke update on public.user_courses from authenticated;

grant update(progress,completed_lectures) on public.user_courses to authenticated;
