-- Question counts per unit for the central question bank page, without sending every question to the browser.
-- Runs with the caller's rights, so it counts only the questions the caller can already read.
create or replace function public.prep_question_counts()
returns table (unit_id text, questions integer)
language sql stable security invoker set search_path = public
as $$ select q.unit_id, count(*)::integer from public.prep_questions q group by q.unit_id $$;
grant execute on function public.prep_question_counts() to anon, authenticated;
