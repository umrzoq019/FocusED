-- Weekly leagues built on practice XP, and class contests.
-- 1 XP = a practice question answered correctly on the first attempt without
-- FocusED AI. Learners opt in; each week they are placed in a league of up to
-- 30 at their tier, which starts once 5 have joined. Replaces the fixed
-- ten-question contest, which never had an entry (the guard below checks).
-- The browser never reads these tables: /api/contest and /api/practice-xp use
-- the service role and return only public fields.

do $$ begin
  if exists (select 1 from public.contest_entries) then raise exception 'contest_entries is not empty'; end if;
end $$;

-- First attempt per question; later attempts never change it.
create table if not exists public.practice_answers(
  user_id text not null references public.users(id) on delete cascade,
  question_id text not null check (char_length(question_id) between 1 and 160),
  source text not null check (source in ('mock')),
  correct boolean not null,
  ai_helped boolean not null default false,
  week_key text not null check (week_key ~ '^[0-9]{4}-W[0-9]{2}$'),
  answered_at timestamptz not null default now(),
  primary key (user_id, question_id)
);
alter table public.practice_answers enable row level security;
revoke all on public.practice_answers from anon, authenticated;
create index if not exists practice_answers_xp_week_idx on public.practice_answers(week_key, user_id) where correct and not ai_helped;
create index if not exists practice_answers_xp_time_idx on public.practice_answers(user_id, answered_at) where correct and not ai_helped;

-- Opting in once enters every following week until the learner opts out.
alter table public.contest_leagues add column if not exists opted_in boolean not null default false;

create table if not exists public.league_members(
  week_key text not null check (week_key ~ '^[0-9]{4}-W[0-9]{2}$'),
  user_id text not null references public.users(id) on delete cascade,
  tier smallint not null check (tier between 0 and 4),
  cohort integer not null check (cohort >= 0),
  display_name text not null check (char_length(display_name) between 1 and 80),
  joined_at timestamptz not null default now(),
  primary key (week_key, user_id)
);
alter table public.league_members enable row level security;
revoke all on public.league_members from anon, authenticated;
create index if not exists league_members_board_idx on public.league_members(week_key, tier, cohort);
create index if not exists league_members_user_idx on public.league_members(user_id, week_key desc);

-- Prizes now belong to league weeks.
alter table public.contest_rewards drop constraint if exists contest_rewards_week_key_user_id_fkey;
alter table public.contest_rewards add constraint contest_rewards_member_fkey
  foreign key (week_key, user_id) references public.league_members(week_key, user_id) on delete cascade;

drop function if exists public.award_contest_prizes(text, text);
drop table if exists public.contest_answers;
drop table if exists public.contest_entries;

-- Places a learner in the first league of their tier with room (30 each). Serialised per week and tier.
create or replace function public.join_league(profile_id text, week text, league_tier integer, name text)
returns jsonb language plpgsql set search_path = '' as $$
declare member public.league_members; taken integer;
begin
  if week !~ '^[0-9]{4}-W[0-9]{2}$' or league_tier not between 0 and 4 then raise exception 'Invalid league'; end if;
  perform pg_advisory_xact_lock(hashtext('focused-league:' || week || ':' || league_tier));
  select * into member from public.league_members where week_key = week and user_id = profile_id;
  if not found then
    select count(*) into taken from public.league_members where week_key = week and tier = league_tier;
    insert into public.league_members(week_key, user_id, tier, cohort, display_name)
      values (week, profile_id, league_tier, taken / 30, left(coalesce(nullif(trim(name), ''), 'FocusED learner'), 80))
      returning * into member;
  end if;
  return jsonb_build_object('tier', member.tier, 'cohort', member.cohort, 'joined_at', member.joined_at);
end; $$;

-- XP of every member of one league. Order with rank_league in contest-league.mjs:
-- xp desc, then whoever reached it first (last_at asc), then joined_at asc.
create or replace function public.league_standings(week text, league_tier integer, league_cohort integer)
returns table(user_id text, display_name text, xp integer, last_at timestamptz, joined_at timestamptz)
language sql stable set search_path = '' as $$
  select m.user_id, m.display_name, count(a.question_id)::integer, max(a.answered_at), m.joined_at
  from public.league_members m
  left join public.practice_answers a on a.user_id = m.user_id and a.week_key = m.week_key
    and a.correct and not a.ai_helped and a.answered_at >= m.joined_at
  where m.week_key = week and m.tier = league_tier and m.cohort = league_cohort
  group by m.user_id, m.display_name, m.joined_at;
$$;

-- Pays prizes for finished weeks once. A league pays tier + 3 places,
-- 10 x (places - place + 1) credits; only leagues of 5+ members and only
-- members with at least 1 XP. Must match contest-league.mjs.
create or replace function public.award_league_prizes(from_week text, before_week text)
returns integer language plpgsql set search_path = '' as $$
declare paid integer;
begin
  if from_week !~ '^[0-9]{4}-W[0-9]{2}$' or before_week !~ '^[0-9]{4}-W[0-9]{2}$' then raise exception 'Invalid week'; end if;
  with standings as (
    select m.week_key, m.user_id, m.tier, m.cohort, m.joined_at, count(a.question_id) as xp, max(a.answered_at) as last_at
    from public.league_members m
    left join public.practice_answers a on a.user_id = m.user_id and a.week_key = m.week_key
      and a.correct and not a.ai_helped and a.answered_at >= m.joined_at
    where m.week_key >= from_week and m.week_key < before_week
    group by m.week_key, m.user_id, m.tier, m.cohort, m.joined_at
  ), placed as (
    select *, count(*) over (partition by week_key, tier, cohort) as size,
      row_number() over (partition by week_key, tier, cohort order by xp desc, last_at asc nulls last, joined_at asc) as place
    from standings
  ), inserted as (
    insert into public.contest_rewards(week_key, user_id, tier, place, credits)
    select week_key, user_id, tier, place::integer, ((tier + 3 - place + 1) * 10)::integer
    from placed where size >= 5 and xp > 0 and place <= tier + 3
    on conflict (week_key, user_id) do nothing
    returning user_id, credits
  ), totals as (select user_id, sum(credits)::integer as credits from inserted group by user_id)
  insert into public.user_credits(user_id, bonus_credits)
    select user_id, credits from totals
    on conflict (user_id) do update set bonus_credits = public.user_credits.bonus_credits + excluded.bonus_credits;
  get diagnostics paid = row_count;
  return paid;
end; $$;

-- Class contests: a teacher of the class sets a window; members rank by practice XP in it.
create table if not exists public.class_contests(
  id uuid primary key default gen_random_uuid(),
  class_id text not null references public.classes(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  created_by text references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at and ends_at <= starts_at + interval '31 days')
);
alter table public.class_contests enable row level security;
revoke all on public.class_contests from anon, authenticated;
create index if not exists class_contests_class_idx on public.class_contests(class_id, ends_at desc);

create or replace function public.class_contest_standings(contest uuid)
returns table(user_id text, display_name text, xp integer, last_at timestamptz)
language sql stable set search_path = '' as $$
  select s.user_id, coalesce(nullif(s.name, ''), 'Student'), count(a.question_id)::integer, max(a.answered_at)
  from public.class_contests c
  join public.class_students s on s.class_id = c.class_id
  left join public.practice_answers a on a.user_id = s.user_id and a.correct and not a.ai_helped
    and a.answered_at >= c.starts_at and a.answered_at < c.ends_at
  where c.id = contest
  group by s.user_id, s.name;
$$;

revoke all on function public.join_league(text, text, integer, text), public.league_standings(text, integer, integer),
  public.award_league_prizes(text, text), public.class_contest_standings(uuid) from public, anon, authenticated;
grant execute on function public.join_league(text, text, integer, text), public.league_standings(text, integer, integer),
  public.award_league_prizes(text, text), public.class_contest_standings(uuid) to service_role;
