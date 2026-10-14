-- Exported from applied cloud migration history; runtime data excluded.
-- Profile rows retain credential-column restrictions. Notifications carry only an ID.
create policy focused_account_notifications on realtime.messages for select to authenticated using(
  extension='broadcast' and (
    (realtime.topic()='focused:account:'||(select auth.uid())::text and private.current_user_id() is not null)
    or (realtime.topic()='focused:admin:users' and private.is_admin('can_manage_users'))));

create or replace function private.notify_profile_change() returns trigger
language plpgsql security definer set search_path='' as $$
declare changed public.users;
begin
  if tg_op='DELETE' then changed:=old; else changed:=new; end if;
  if changed.auth_user_id is not null then
    perform realtime.send(jsonb_build_object('profile_id',changed.id),'profile_changed','focused:account:'||changed.auth_user_id::text,true);
  end if;
  perform realtime.send(jsonb_build_object('profile_id',changed.id),'profile_changed','focused:admin:users',true);
  return null;
end;
$$;

revoke execute on function private.notify_profile_change() from public,anon,authenticated;

create trigger focused_profile_notification after insert or update or delete on public.users
  for each row execute function private.notify_profile_change();
