-- Awards every league's prizes for finished weeks in one statement, so winners
-- are paid whether or not they open the contest again. /api/contest calls it
-- with [last week, this week). Rows already in contest_rewards are skipped, so
-- repeated or concurrent calls pay each prize once.
--
-- Must match app/lib/contest-league.mjs: rank by score desc, seconds asc,
-- submitted_at asc within (week, tier); a league pays tier + 3 places,
-- 10 x (places - rank + 1) credits each; a prize needs a score of at least 5.
drop function if exists public.award_contest_prize(text, text, integer, integer, integer);

create or replace function public.award_contest_prizes(from_week text, before_week text)
returns integer language plpgsql set search_path = '' as $$
declare paid integer;
begin
  if from_week !~ '^[0-9]{4}-W[0-9]{2}$' or before_week !~ '^[0-9]{4}-W[0-9]{2}$' then raise exception 'Invalid week'; end if;
  with ranked as (
    select week_key, user_id, tier, score,
      row_number() over (partition by week_key, tier order by score desc, seconds asc, submitted_at asc) as place
    from public.contest_entries
    where week_key >= from_week and week_key < before_week and submitted_at is not null
  ), winners as (
    select week_key, user_id, tier, place::integer as place, ((tier + 3 - place + 1) * 10)::integer as credits
    from ranked where score >= 5 and place <= tier + 3
  ), inserted as (
    insert into public.contest_rewards(week_key, user_id, tier, place, credits)
    select week_key, user_id, tier, place, credits from winners
    on conflict (week_key, user_id) do nothing
    returning user_id, credits
  ), totals as (
    select user_id, sum(credits)::integer as credits from inserted group by user_id
  )
  insert into public.user_credits(user_id, bonus_credits)
    select user_id, credits from totals
    on conflict (user_id) do update set bonus_credits = public.user_credits.bonus_credits + excluded.bonus_credits;
  get diagnostics paid = row_count;
  return paid;
end; $$;
revoke all on function public.award_contest_prizes(text, text) from public, anon, authenticated;
grant execute on function public.award_contest_prizes(text, text) to service_role;
