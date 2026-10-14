-- Exported from applied cloud migration history; runtime data excluded.
create or replace function private.feature_allowed(feature_key_value text) returns boolean language sql stable security definer set search_path='' as $$ select case when private.current_user_role()='admin' then true else coalesce((select enabled from public.role_permissions where role=private.current_user_role() and feature_key=feature_key_value),case when feature_key_value in ('can_create_class','can_upload_paper') then private.current_user_role()='teacher' else private.current_user_role() in ('student','teacher') or feature_key_value in ('access_community','access_university_hub') end) end; $$;

revoke all on function private.feature_allowed(text) from public,anon;

grant execute on function private.feature_allowed(text) to authenticated,service_role;

drop policy classes_write on public.classes;

create policy classes_write on public.classes for all to authenticated using(private.manages_class(id)) with check(private.is_admin('can_manage_classes') or (teacher_id=private.current_user_id() and private.current_user_role()='teacher' and private.feature_allowed('can_create_class')));

create or replace function public.record_login(profile_id text) returns void language plpgsql security invoker set search_path='' as $$ declare actor public.users; today date:=(now() at time zone 'Asia/Tashkent')::date; new_streak integer; begin select * into actor from public.users where id=profile_id and disabled_at is null for update; if not found then raise exception 'Account not found'; end if; new_streak:=case when actor.last_login_date=today then actor.streak when actor.last_login_date=today-1 then actor.streak+1 else 1 end; update public.users set streak=new_streak,last_login_date=today,badges=case when new_streak in (3,7,30) and not ('STREAK_'||new_streak::text)=any(badges) then array_append(badges,'STREAK_'||new_streak::text) else badges end where id=profile_id; end; $$;

revoke all on function public.record_login(text) from public,anon,authenticated;

grant execute on function public.record_login(text) to service_role;
