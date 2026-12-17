-- The channel question is now weekly and comes from A Level and AP only. It must have an answer that
-- explains the idea: prose (no code block), at least 120 characters, and not a multiple-choice key.
-- unit_ord is returned so the post can name the unit when its name has no number.
drop function if exists public.next_channel_question();
create function public.next_channel_question()
returns table (question_id text, question text, answer text, unit_id text, unit_name text, unit_ord integer, subject_id text, subject_name text, exam_type text)
language sql
security definer
set search_path = public
as $$
    with eligible as (
        select q.id, q.question, q.answer, u.id as unit_id, u.name as unit_name, u.ord as unit_ord, s.id as subject_id, s.name as subject_name, s.exam_type
        from prep_questions q
        join prep_units u on u.id = q.unit_id
        join prep_subjects s on s.id = u.subject_id
        where s.exam_type in ('A-level', 'AP')
          and char_length(q.question) between 15 and 1000
          and char_length(q.answer) between 120 and 1500
          and position(chr(10) in q.answer) = 0
          and q.answer !~ '^[A-D]\.'
          and not exists (select 1 from telegram_question_posts p where p.question_id = q.id)
    ), chosen_subject as (
        select subject_id from (select distinct subject_id from eligible) s order by random() limit 1
    )
    select e.id, e.question, e.answer, e.unit_id, e.unit_name, e.unit_ord, e.subject_id, e.subject_name, e.exam_type
    from eligible e join chosen_subject c on c.subject_id = e.subject_id
    order by random()
    limit 1;
$$;
revoke all on function public.next_channel_question() from public, anon, authenticated;
grant execute on function public.next_channel_question() to service_role;

create or replace function public.channel_question_stats()
returns table (posted bigint, remaining bigint)
language sql
security definer
set search_path = public
as $$
    select (select count(*) from telegram_question_posts),
           (select count(*) from prep_questions q
              join prep_units u on u.id = q.unit_id
              join prep_subjects s on s.id = u.subject_id
             where s.exam_type in ('A-level', 'AP')
               and char_length(q.question) between 15 and 1000
               and char_length(q.answer) between 120 and 1500
               and position(chr(10) in q.answer) = 0
               and q.answer !~ '^[A-D]\.'
               and not exists (select 1 from telegram_question_posts p where p.question_id = q.id));
$$;
revoke all on function public.channel_question_stats() from public, anon, authenticated;
grant execute on function public.channel_question_stats() to service_role;
