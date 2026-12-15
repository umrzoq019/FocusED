-- Telegram channel automation: a queue of custom posts written by channel
-- admins through the FocusED publishing bot, and a record of every practice
-- question the official bot has posted so the rotation never repeats one.
-- Both tables are service-role only (RLS on, no policies).

create table if not exists public.telegram_channel_posts (
    id bigint generated always as identity primary key,
    status text not null default 'draft' check (status in ('draft', 'scheduled', 'sending', 'posted', 'failed', 'cancelled')),
    text text not null default '' check (char_length(text) <= 4096),
    entities jsonb not null default '[]'::jsonb,
    photo_file_id text check (photo_file_id is null or char_length(photo_file_id) <= 256),
    buttons jsonb not null default '[]'::jsonb,
    publish_at timestamptz,
    message_id bigint,
    created_by bigint not null,
    created_at timestamptz not null default now(),
    posted_at timestamptz,
    error text
);
create index if not exists telegram_channel_posts_due on public.telegram_channel_posts (publish_at) where status = 'scheduled';
alter table public.telegram_channel_posts enable row level security;
revoke all on public.telegram_channel_posts from anon, authenticated;

create table if not exists public.telegram_question_posts (
    question_id text primary key references public.prep_questions(id) on delete cascade,
    message_id bigint,
    posted_at timestamptz not null default now()
);
alter table public.telegram_question_posts enable row level security;
revoke all on public.telegram_question_posts from anon, authenticated;

-- Next question for the channel: English-language subjects only, a readable
-- length, never posted before. A random subject first keeps the feed varied
-- instead of draining the largest subject.
create or replace function public.next_channel_question()
returns table (question_id text, question text, answer text, unit_id text, unit_name text, subject_id text, subject_name text, exam_type text)
language sql
security definer
set search_path = public
as $$
    with eligible as (
        select q.id, q.question, q.answer, u.id as unit_id, u.name as unit_name, s.id as subject_id, s.name as subject_name, s.exam_type
        from prep_questions q
        join prep_units u on u.id = q.unit_id
        join prep_subjects s on s.id = u.subject_id
        where s.exam_type not in ('DTM', 'Presidential')
          and char_length(q.question) between 15 and 1200
          and char_length(q.answer) between 1 and 1500
          and not exists (select 1 from telegram_question_posts p where p.question_id = q.id)
    ), chosen_subject as (
        select subject_id from (select distinct subject_id from eligible) s order by random() limit 1
    )
    select e.id, e.question, e.answer, e.unit_id, e.unit_name, e.subject_id, e.subject_name, e.exam_type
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
             where s.exam_type not in ('DTM', 'Presidential')
               and char_length(q.question) between 15 and 1200
               and char_length(q.answer) between 1 and 1500
               and not exists (select 1 from telegram_question_posts p where p.question_id = q.id));
$$;
revoke all on function public.channel_question_stats() from public, anon, authenticated;
grant execute on function public.channel_question_stats() to service_role;
