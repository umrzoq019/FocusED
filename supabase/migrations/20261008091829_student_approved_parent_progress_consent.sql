-- Exported from applied cloud migration history; runtime data excluded.
create table if not exists public.parent_student_links(
  id uuid primary key default gen_random_uuid(),
  parent_id text not null references public.users(id) on delete cascade,
  student_id text not null references public.users(id) on delete cascade,
  status text not null default 'pending' check(status in ('pending','approved','revoked')),
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  unique(parent_id,student_id),
  check(parent_id<>student_id)
);

alter table public.parent_student_links enable row level security;

revoke all on public.parent_student_links from anon;

grant select,insert,update on public.parent_student_links to authenticated;

grant all on public.parent_student_links to service_role;

create or replace function private.is_student_profile(target_id text) returns boolean
language sql stable security definer set search_path='' as $$
  select auth.uid() is not null and exists(select 1 from public.users where id=target_id and role='student' and disabled_at is null);
$$;

revoke all on function private.is_student_profile(text) from public,anon;

grant execute on function private.is_student_profile(text) to authenticated;

create or replace function private.guard_parent_student_link() returns trigger
language plpgsql set search_path='' as $$
declare actor text:=private.current_user_id();
begin
  if current_user in ('postgres','service_role','supabase_admin') or private.is_admin('can_manage_users') then return new; end if;
  if tg_op='INSERT' then
    if new.parent_id<>actor or private.current_user_role()<>'parent' or new.status<>'pending' or not private.is_student_profile(new.student_id) then
      raise exception 'A parent can only request pending access to a student';
    end if;
    new.created_at:=now(); new.responded_at:=null;
    return new;
  end if;
  if new.id is distinct from old.id or new.parent_id is distinct from old.parent_id
    or new.student_id is distinct from old.student_id or new.created_at is distinct from old.created_at then
    raise exception 'Consent link participants cannot be changed';
  end if;
  if new.status=old.status then
    new.responded_at:=old.responded_at;
    return new;
  elsif old.status='pending' and new.status='approved' and actor=old.student_id and private.current_user_role()='student' then
    new.responded_at:=now();
  elsif new.status='revoked' and actor in (old.parent_id,old.student_id) then
    new.responded_at:=now();
  elsif old.status='revoked' and new.status='pending' and actor=old.parent_id and private.current_user_role()='parent' and private.is_student_profile(old.student_id) then
    new.responded_at:=null;
  else raise exception 'Only the student can approve a parent access request'; end if;
  return new;
end;
$$;

revoke execute on function private.guard_parent_student_link() from public,anon,authenticated;

create trigger focused_parent_consent_guard before insert or update on public.parent_student_links
  for each row execute function private.guard_parent_student_link();

create policy parent_links_read on public.parent_student_links for select to authenticated using(
  parent_id=private.current_user_id() or student_id=private.current_user_id() or private.is_admin('can_manage_users'));

create policy parent_links_insert on public.parent_student_links for insert to authenticated with check(
  private.is_admin('can_manage_users') or (parent_id=private.current_user_id() and private.current_user_role()='parent'
    and status='pending' and parent_id<>student_id and private.is_student_profile(student_id)));

create policy parent_links_update on public.parent_student_links for update to authenticated using(
  parent_id=private.current_user_id() or student_id=private.current_user_id() or private.is_admin('can_manage_users'))
  with check(parent_id=private.current_user_id() or student_id=private.current_user_id() or private.is_admin('can_manage_users'));

grant delete on public.parent_student_links to authenticated;

create policy parent_links_delete_admin on public.parent_student_links for delete to authenticated using(private.is_admin('can_manage_users'));

create index parent_links_parent_status_idx on public.parent_student_links(parent_id,status);

create index parent_links_student_status_idx on public.parent_student_links(student_id,status);

do $$ begin
  if exists(select 1 from pg_publication where pubname='supabase_realtime')
    and not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='parent_student_links') then
    alter publication supabase_realtime add table public.parent_student_links;
  end if;
end $$;
