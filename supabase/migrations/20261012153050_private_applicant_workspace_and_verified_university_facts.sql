-- Applied cloud migration 20261012153050: private_applicant_workspace_and_verified_university_facts
-- Exported from the connected project on 13 October 2026.

-- University facts are public, dated catalog records. Applicant dossiers are owner-only.
-- Requires FocusED's existing private native-Auth helpers; no new SECURITY DEFINER routines.
create table public.university_facts (
    id text primary key default gen_random_uuid()::text,
    university_id text not null references public.universities(id) on delete cascade,
    metric text not null check (metric in ('ranking','acceptance_rate','applications','offers','enrolled','tuition','total_cost','international_share','student_faculty_ratio','admissions_url','financial_aid_url','country')),
    value_text text not null check (length(trim(value_text)) between 1 and 2000),
    numeric_value numeric,
    unit text not null default '' check (length(unit) <= 40),
    period text not null check (length(trim(period)) between 1 and 80),
    provider text not null check (length(trim(provider)) between 1 and 160),
    source_url text not null check (length(source_url) <= 2048 and source_url ~ '^https://[^[:space:]]+$'),
    verified_at timestamptz not null,
    notes text not null default '' check (length(notes) <= 2000),
    published boolean not null default true,
    updated_at timestamptz not null default now(),
    check (numeric_value is null or numeric_value >= 0),
    check (metric not in ('acceptance_rate','international_share') or numeric_value is null or numeric_value <= 100)
);
create index university_facts_university_metric_idx on public.university_facts(university_id,metric,verified_at desc);
alter table public.university_facts enable row level security;
revoke all on public.university_facts from public,anon,authenticated;
grant select on public.university_facts to anon;
grant select,insert,update,delete on public.university_facts to authenticated;
grant all on public.university_facts to service_role;
create policy university_facts_read on public.university_facts for select to anon,authenticated using(published or (select private.is_admin('can_manage_uni')));
create policy university_facts_create on public.university_facts for insert to authenticated with check((select private.is_admin('can_manage_uni')));
create policy university_facts_change on public.university_facts for update to authenticated using((select private.is_admin('can_manage_uni'))) with check((select private.is_admin('can_manage_uni')));
create policy university_facts_remove on public.university_facts for delete to authenticated using((select private.is_admin('can_manage_uni')));

create table public.applicant_workspaces (
    user_id text primary key references public.users(id) on delete cascade,
    payload jsonb not null default '{}'::jsonb check (jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 300000),
    version integer not null default 1 check(version > 0),
    updated_at timestamptz not null default now()
);
alter table public.applicant_workspaces enable row level security;
revoke all on public.applicant_workspaces from public,anon,authenticated;
grant select,insert,update,delete on public.applicant_workspaces to authenticated;
grant all on public.applicant_workspaces to service_role;
create policy applicant_workspace_read on public.applicant_workspaces for select to authenticated using(user_id=(select private.current_user_id()) and (select private.feature_allowed('access_university_hub')));
create policy applicant_workspace_create on public.applicant_workspaces for insert to authenticated with check(user_id=(select private.current_user_id()) and (select private.feature_allowed('access_university_hub')));
create policy applicant_workspace_change on public.applicant_workspaces for update to authenticated using(user_id=(select private.current_user_id()) and (select private.feature_allowed('access_university_hub'))) with check(user_id=(select private.current_user_id()) and (select private.feature_allowed('access_university_hub')));
create policy applicant_workspace_remove on public.applicant_workspaces for delete to authenticated using(user_id=(select private.current_user_id()) and (select private.feature_allowed('access_university_hub')));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('applicant_records','applicant_records',false,10485760,array['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document','image/jpeg','image/png','text/plain'])
on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
create policy applicant_file_read on storage.objects for select to authenticated using(bucket_id='applicant_records' and (storage.foldername(name))[1]=(select private.current_user_id()) and (select private.feature_allowed('access_university_hub')));
create policy applicant_file_create on storage.objects for insert to authenticated with check(bucket_id='applicant_records' and (storage.foldername(name))[1]=(select private.current_user_id()) and (select private.feature_allowed('access_university_hub')));
create policy applicant_file_change on storage.objects for update to authenticated using(bucket_id='applicant_records' and (storage.foldername(name))[1]=(select private.current_user_id()) and (select private.feature_allowed('access_university_hub'))) with check(bucket_id='applicant_records' and (storage.foldername(name))[1]=(select private.current_user_id()) and (select private.feature_allowed('access_university_hub')));
create policy applicant_file_remove on storage.objects for delete to authenticated using(bucket_id='applicant_records' and (storage.foldername(name))[1]=(select private.current_user_id()) and (select private.feature_allowed('access_university_hub')));

