-- Weekly contest prizes: AI credits for the top places of each league.
-- Prize credits are kept apart from the monthly allowance so the monthly
-- reset never removes them. AI actions spend monthly credits first.

alter table public.user_credits
  add column if not exists bonus_credits integer not null default 0 check (bonus_credits >= 0);
-- The browser reads its own row with select *; column grants must cover every column.
grant select (bonus_credits) on public.user_credits to authenticated;

-- One prize per learner per week. The primary key makes awarding idempotent.
create table if not exists public.contest_rewards(
  week_key text not null,
  user_id text not null,
  tier smallint not null check (tier between 0 and 4),
  place integer not null check (place between 1 and 10),
  credits integer not null check (credits between 1 and 100),
  awarded_at timestamptz not null default now(),
  primary key (week_key, user_id),
  foreign key (week_key, user_id) references public.contest_entries(week_key, user_id) on delete cascade
);
alter table public.contest_rewards enable row level security;
revoke all on public.contest_rewards from anon, authenticated;
create index if not exists contest_rewards_user_idx on public.contest_rewards(user_id, week_key desc);

-- Records the prize and adds the credits in one transaction, at most once per week.
create or replace function public.award_contest_prize(profile_id text, week text, league_tier integer, final_place integer, prize integer)
returns boolean language plpgsql set search_path = '' as $$
declare inserted integer;
begin
  if prize is null or prize < 1 or prize > 100 then raise exception 'Invalid prize'; end if;
  insert into public.contest_rewards(week_key, user_id, tier, place, credits)
    values (week, profile_id, league_tier, final_place, prize)
    on conflict (week_key, user_id) do nothing;
  get diagnostics inserted = row_count;
  if inserted = 0 then return false; end if;
  insert into public.user_credits(user_id, bonus_credits) values (profile_id, prize)
    on conflict (user_id) do update set bonus_credits = public.user_credits.bonus_credits + excluded.bonus_credits;
  return true;
end; $$;
revoke all on function public.award_contest_prize(text, text, integer, integer, integer) from public, anon, authenticated;
grant execute on function public.award_contest_prize(text, text, integer, integer, integer) to service_role;

-- Same rules as before, plus prize credits: the monthly balance is spent first,
-- then bonus_credits. "remaining" is the total of both.
create or replace function public.consume_ai_credit(profile_id text, credit_cost integer)
returns jsonb language plpgsql set search_path = '' as $$
declare actor public.users; balance public.user_credits; from_monthly integer;
begin
  if credit_cost is null or credit_cost < 1 or credit_cost > 20 then raise exception 'Invalid credit cost'; end if;
  select * into actor from public.users where id = profile_id and disabled_at is null;
  if not found then raise exception 'Account not found'; end if;
  if actor.role = 'admin' or actor.is_premium then return jsonb_build_object('success', true, 'unlimited', true); end if;
  insert into public.user_credits(user_id) values (profile_id) on conflict (user_id) do nothing;
  select * into balance from public.user_credits where user_id = profile_id for update;
  if date_trunc('month', balance.last_reset_date) < date_trunc('month', now()) then
    update public.user_credits set credits = 30, last_reset_date = now() where user_id = profile_id returning * into balance;
  end if;
  if balance.credits + balance.bonus_credits < credit_cost then
    return jsonb_build_object('success', false, 'remaining', balance.credits + balance.bonus_credits, 'error', 'Insufficient AI credits.');
  end if;
  from_monthly := least(greatest(balance.credits, 0), credit_cost);
  update public.user_credits set credits = credits - from_monthly, bonus_credits = bonus_credits - (credit_cost - from_monthly)
    where user_id = profile_id returning * into balance;
  return jsonb_build_object('success', true, 'remaining', balance.credits + balance.bonus_credits);
end; $$;
revoke all on function public.consume_ai_credit(text, integer) from public, anon, authenticated;
grant execute on function public.consume_ai_credit(text, integer) to service_role;
