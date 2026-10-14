-- Exported from applied cloud migration history; runtime data excluded.
drop policy settings_read on public.system_settings;

drop policy settings_admin on public.system_settings;

create policy settings_read on public.system_settings for select to anon,authenticated using(key not like 'api_%' and key not like '%secret%' and key not like '%token%' and (key not like 'promo%' or private.is_admin('can_manage_settings')));

create policy settings_insert on public.system_settings for insert to authenticated with check(private.is_admin('can_manage_settings') and key not like 'api_%' and key not like '%secret%' and key not like '%token%');

create policy settings_update on public.system_settings for update to authenticated using(private.is_admin('can_manage_settings') and key not like 'api_%' and key not like '%secret%' and key not like '%token%') with check(private.is_admin('can_manage_settings') and key not like 'api_%' and key not like '%secret%' and key not like '%token%');

create policy settings_delete on public.system_settings for delete to authenticated using(private.is_admin('can_manage_settings') and key not like 'api_%' and key not like '%secret%' and key not like '%token%');

create or replace function private.guard_student_paper() returns trigger language plpgsql set search_path='' as $$
declare target public.summatives;
begin
  if current_user in ('postgres','service_role','supabase_admin') then return new; end if;
  if private.manages_class(new.class_id) then return new; end if;
  select * into target from public.summatives where id=new.summative_id and class_id=new.class_id;
  if not found then raise exception 'Paper does not belong to this class'; end if;
  if target.available_from is not null and now()<target.available_from then raise exception 'This exam has not opened yet'; end if;
  if target.available_until is not null and now()>target.available_until then raise exception 'This exam has closed'; end if;
  if tg_op='INSERT' then
    if new.mark is not null or new.feedback is not null or new.grading_results is not null or new.question_marks is not null or new.comments is not null then raise exception 'Students cannot assign grades'; end if;
    new.started_at:=now();
    new.total_marks:=target.total_marks;
  else
    if old.submitted_at is not null or old.mark is not null then raise exception 'Submitted papers cannot be edited'; end if;
    if new.student_id is distinct from old.student_id or new.class_id is distinct from old.class_id or new.summative_id is distinct from old.summative_id
       or new.mark is distinct from old.mark or new.total_marks is distinct from old.total_marks or new.feedback is distinct from old.feedback or new.grading_results is distinct from old.grading_results or new.question_marks is distinct from old.question_marks or new.comments is distinct from old.comments then raise exception 'Students cannot change paper ownership or grades'; end if;
    new.started_at:=coalesce(old.started_at,now());
  end if;
  if new.submitted_at is not null then new.submitted_at:=now(); end if;
  return new;
end;
$$;

create or replace function private.guard_message_update() returns trigger language plpgsql set search_path='' as $$
begin
  if current_user in ('postgres','service_role','supabase_admin') then return new; end if;
  if new.from_id is distinct from old.from_id or new.to_id is distinct from old.to_id or new.is_group is distinct from old.is_group or new.timestamp is distinct from old.timestamp or new.from_name is distinct from old.from_name or new.from_avatar is distinct from old.from_avatar then raise exception 'Message ownership cannot be changed'; end if;
  if old.from_id<>private.current_user_id() and (new.text is distinct from old.text or new.edited is distinct from old.edited) then raise exception 'Only the sender can edit message text'; end if;
  return new;
end;
$$;

revoke execute on function private.guard_message_update() from public,anon,authenticated;

create trigger focused_guard_message_update before update on public.messages for each row execute function private.guard_message_update();

create or replace function public.like_post(target_post text) returns text[] language plpgsql security definer set search_path='' as $$
declare actor text:=private.current_user_id(); old_likes text[]; new_likes text[];
begin
  if actor is null or not private.can_read_post(target_post) then raise exception 'Post unavailable'; end if;
  select likes into old_likes from public.uni_posts where id=target_post for update;
  new_likes:=case when actor=any(old_likes) then array_remove(old_likes,actor) else array_append(old_likes,actor) end;
  update public.uni_posts set likes=new_likes where id=target_post;
  return new_likes;
end;
$$;

revoke all on function public.like_post(text) from public,anon;

grant execute on function public.like_post(text) to authenticated;

do $$ declare table_name text; permission text;
begin
  foreach table_name in array array['exams','study_sessions','mistake_logs','uni_journeys','user_courses'] loop
    permission:=case when table_name='user_courses' then 'can_manage_courses' when table_name='uni_journeys' then 'can_manage_uni' when table_name='exams' then 'can_manage_classes' else 'can_manage_users' end;
    execute format('drop policy personal_read on public.%I',table_name);
    execute format('drop policy personal_write on public.%I',table_name);
    execute format('create policy personal_read on public.%I for select to authenticated using(user_id=private.current_user_id() or private.is_admin(%L))',table_name,permission);
    execute format('create policy personal_write on public.%I for all to authenticated using(user_id=private.current_user_id() or private.is_admin(%L)) with check(user_id=private.current_user_id() or private.is_admin(%L))',table_name,permission,permission);
  end loop;
end $$;
