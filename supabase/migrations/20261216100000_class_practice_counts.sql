-- Correct, unaided practice answers per student per week, for a teacher's class overview.
create or replace function public.class_practice_counts(class text, weeks text[])
returns table(user_id text, week_key text, correct bigint)
language sql stable security definer set search_path = public as $$
  select a.user_id, a.week_key, count(*) filter (where a.correct and not a.ai_helped)
  from practice_answers a
  join class_students s on s.user_id = a.user_id and s.class_id = class
  where a.week_key = any(weeks)
  group by a.user_id, a.week_key
$$;
revoke all on function public.class_practice_counts(text, text[]) from public, anon, authenticated;
grant execute on function public.class_practice_counts(text, text[]) to service_role;
