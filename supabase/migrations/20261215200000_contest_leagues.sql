-- Weekly contest leagues, per-question answer locks and tier at entry.
-- As with contest_entries, the browser never reads or writes these tables:
-- /api/contest uses the service role and returns only public fields.

alter table public.contest_entries
  add column if not exists tier smallint not null default 0 check (tier between 0 and 4);

-- One locked answer per question. The primary key makes "check" idempotent:
-- an answer cannot be changed after its result has been shown.
create table if not exists public.contest_answers(
  week_key text not null,
  user_id text not null,
  question_id text not null check (char_length(question_id) between 1 and 120),
  answer text not null check (char_length(answer) between 1 and 20),
  correct boolean not null,
  answered_at timestamptz not null default now(),
  primary key (week_key, user_id, question_id),
  foreign key (week_key, user_id) references public.contest_entries(week_key, user_id) on delete cascade
);
alter table public.contest_answers enable row level security;
revoke all on public.contest_answers from anon, authenticated;

-- A learner's current league. resolved_week is the week whose result was last applied.
create table if not exists public.contest_leagues(
  user_id text primary key references public.users(id) on delete cascade,
  tier smallint not null default 0 check (tier between 0 and 4),
  resolved_week text not null check (resolved_week ~ '^[0-9]{4}-W[0-9]{2}$'),
  last_change smallint not null default 0 check (last_change between -1 and 1),
  updated_at timestamptz not null default now()
);
alter table public.contest_leagues enable row level security;
revoke all on public.contest_leagues from anon, authenticated;

create index if not exists contest_entries_user_idx on public.contest_entries(user_id, week_key desc);
create index if not exists contest_entries_tier_board_idx on public.contest_entries(week_key, tier) where submitted_at is not null;
