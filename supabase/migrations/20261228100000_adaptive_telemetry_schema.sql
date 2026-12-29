-- Unified exam-agnostic telemetry schema for FocusED (manual application only).
-- Supports MCQ (SAT/DTM/AP/A Level) and rubric-based free-response (IELTS/Cambridge/IGCSE)
-- plus guest-to-user UUID merge on sign-in. Zero split_* objects touched.

create table if not exists public.topic_nodes (
  id uuid primary key default gen_random_uuid(),
  exam_track text not null,
  parent_id uuid null references public.topic_nodes(id) on delete set null,
  slug text not null,
  label_i18n jsonb not null default '{}'::jsonb,
  exam_weight numeric(5,2) not null default 1.0 check (exam_weight > 0),
  unique (exam_track, slug)
);

create table if not exists public.adaptive_questions (
  id text primary key,
  exam_track text not null,
  topic_ids uuid[] not null default '{}'::uuid[],
  q_type text not null check (q_type in ('mcq', 'free_response', 'structured')),
  difficulty smallint not null check (difficulty between 1 and 5),
  target_time_sec integer not null check (target_time_sec between 5 and 3600),
  content_i18n jsonb not null default '{}'::jsonb,
  mark_scheme_json jsonb not null default '{}'::jsonb,
  worked_solution text not null default '',
  origin text not null default 'Original FocusED Content',
  created_at timestamptz not null default now()
);

create table if not exists public.adaptive_attempts (
  id uuid primary key,
  user_id uuid null references auth.users(id) on delete cascade,
  session_id text not null,
  question_id text not null references public.adaptive_questions(id) on delete cascade,
  submitted_answer jsonb not null,
  is_correct boolean not null default false,
  score numeric(6,2) not null default 0 check (score >= 0),
  max_score numeric(6,2) not null default 1 check (max_score > 0),
  time_spent_sec integer not null check (time_spent_sec >= 0),
  error_type text null check (error_type in ('concept_gap', 'careless', 'time_pressure', 'misread_prompt', 'rubric_miss')),
  created_at timestamptz not null default now()
);

create index if not exists adaptive_attempts_user_created_idx
  on public.adaptive_attempts (user_id, created_at desc);

create table if not exists public.error_logs (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.adaptive_attempts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  topic_id uuid not null references public.topic_nodes(id) on delete cascade,
  error_type text not null check (error_type in ('concept_gap', 'careless', 'time_pressure', 'misread_prompt', 'rubric_miss')),
  missed_criteria jsonb not null default '[]'::jsonb,
  resolved_at timestamptz null,
  created_at timestamptz not null default now()
);

create index if not exists error_logs_user_unresolved_idx
  on public.error_logs (user_id, topic_id) where resolved_at is null;

create table if not exists public.topic_mastery (
  user_id uuid not null references auth.users(id) on delete cascade,
  topic_id uuid not null references public.topic_nodes(id) on delete cascade,
  attempts_count integer not null default 0 check (attempts_count >= 0),
  weighted_accuracy numeric(5,4) not null default 0 check (weighted_accuracy between 0 and 1),
  avg_time_ratio numeric(6,3) not null default 1 check (avg_time_ratio >= 0),
  mastery_score smallint not null default 0 check (mastery_score between 0 and 100),
  ease_factor numeric(4,2) not null default 2.50,
  interval_days integer not null default 0 check (interval_days >= 0),
  next_review_at timestamptz null,
  status text not null default 'weak' check (status in ('weak', 'reviewing', 'mastered')),
  updated_at timestamptz not null default now(),
  primary key (user_id, topic_id)
);

-- RLS
alter table public.topic_nodes enable row level security;
alter table public.adaptive_questions enable row level security;
alter table public.adaptive_attempts enable row level security;
alter table public.error_logs enable row level security;
alter table public.topic_mastery enable row level security;

drop policy if exists topic_nodes_read_all on public.topic_nodes;
create policy topic_nodes_read_all on public.topic_nodes for select to anon, authenticated using (true);

drop policy if exists adaptive_questions_read_all on public.adaptive_questions;
create policy adaptive_questions_read_all on public.adaptive_questions for select to anon, authenticated using (true);

drop policy if exists adaptive_attempts_owner_select on public.adaptive_attempts;
create policy adaptive_attempts_owner_select on public.adaptive_attempts for select to authenticated using (auth.uid() = user_id);
drop policy if exists adaptive_attempts_owner_insert on public.adaptive_attempts;
create policy adaptive_attempts_owner_insert on public.adaptive_attempts for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists adaptive_attempts_owner_update on public.adaptive_attempts;
create policy adaptive_attempts_owner_update on public.adaptive_attempts for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists error_logs_owner_all on public.error_logs;
create policy error_logs_owner_all on public.error_logs for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists topic_mastery_owner_all on public.topic_mastery;
create policy topic_mastery_owner_all on public.topic_mastery for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
