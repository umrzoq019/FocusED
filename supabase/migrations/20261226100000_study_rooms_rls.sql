-- Idempotent schema & strict RLS policies for FocusED live study rooms.
-- Apply manually in Supabase SQL Editor after reviewing against live project state.
-- Intentionally scoped strictly to public.study_rooms and public.study_room_messages.
-- Does NOT touch any split_* objects belonging to Split by FocusED.

create table if not exists public.study_rooms (
  code text primary key check (code ~ '^[a-z0-9]{4,12}$'),
  title text not null check (char_length(title) between 1 and 120),
  host_id uuid not null references auth.users(id) on delete cascade,
  mode text not null default 'focus' check (mode in ('focus', 'short', 'long')),
  minutes jsonb not null default '{"focus":25,"short":5,"long":15}'::jsonb,
  total_sec integer not null default 1500 check (total_sec between 60 and 10800),
  remaining_sec integer not null default 1500 check (remaining_sec >= 0 and remaining_sec <= total_sec),
  running boolean not null default false,
  ends_at timestamptz null,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.study_room_messages (
  id uuid primary key default gen_random_uuid(),
  room_code text not null references public.study_rooms(code) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);

create index if not exists study_room_messages_room_created_idx
  on public.study_room_messages (room_code, created_at);

alter table public.study_rooms enable row level security;
alter table public.study_room_messages enable row level security;

-- study_rooms policies
drop policy if exists study_rooms_select_public_or_host on public.study_rooms;
create policy study_rooms_select_public_or_host
  on public.study_rooms
  for select
  to anon, authenticated
  using (is_public = true or auth.uid() = host_id);

drop policy if exists study_rooms_insert_host on public.study_rooms;
create policy study_rooms_insert_host
  on public.study_rooms
  for insert
  to authenticated
  with check (auth.uid() = host_id);

drop policy if exists study_rooms_update_host on public.study_rooms;
create policy study_rooms_update_host
  on public.study_rooms
  for update
  to authenticated
  using (auth.uid() = host_id)
  with check (auth.uid() = host_id);

drop policy if exists study_rooms_delete_host on public.study_rooms;
create policy study_rooms_delete_host
  on public.study_rooms
  for delete
  to authenticated
  using (auth.uid() = host_id);

-- study_room_messages policies
drop policy if exists study_room_messages_select_accessible on public.study_room_messages;
create policy study_room_messages_select_accessible
  on public.study_room_messages
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.study_rooms r
      where r.code = room_code
        and (r.is_public = true or r.host_id = auth.uid())
    )
  );

drop policy if exists study_room_messages_insert_member on public.study_room_messages;
create policy study_room_messages_insert_member
  on public.study_room_messages
  for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and exists (
      select 1
      from public.study_rooms r
      where r.code = room_code
        and (r.is_public = true or r.host_id = auth.uid())
    )
  );

drop policy if exists study_room_messages_delete_author_or_host on public.study_room_messages;
create policy study_room_messages_delete_author_or_host
  on public.study_room_messages
  for delete
  to authenticated
  using (
    auth.uid() = user_id
    or exists (
      select 1
      from public.study_rooms r
      where r.code = room_code
        and r.host_id = auth.uid()
    )
  );
