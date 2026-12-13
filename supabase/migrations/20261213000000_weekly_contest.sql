-- Weekly contest entries. One row per learner per week.
-- The browser never reads or writes this table: /api/contest uses the service
-- role, scores answers on the server and returns only public leaderboard fields.
-- Reviewed by hand; not applied automatically. Apply with the Supabase CLI or SQL editor.

create table if not exists public.contest_entries(
 week_key text not null check(week_key ~ '^[0-9]{4}-W[0-9]{2}$'),
 user_id text not null references public.users(id) on delete cascade,
 display_name text not null check(char_length(display_name) between 1 and 40),
 started_at timestamptz not null default now(),
 submitted_at timestamptz,
 score integer check(score between 0 and 10),
 total integer check(total = 10),
 seconds integer check(seconds between 0 and 1200),
 primary key(week_key,user_id),
 check((submitted_at is null) = (score is null))
);
alter table public.contest_entries enable row level security;
revoke all on public.contest_entries from anon, authenticated;
create index if not exists contest_entries_board_idx on public.contest_entries(week_key,score desc,seconds asc) where submitted_at is not null;
