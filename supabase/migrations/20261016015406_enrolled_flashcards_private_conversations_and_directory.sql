create table if not exists public.course_prep_subjects (
  course_id uuid not null references public.courses(id) on delete cascade,
  subject_id text not null references public.prep_subjects(id) on delete cascade,
  primary key(course_id, subject_id)
);
create index if not exists course_prep_subjects_subject_idx on public.course_prep_subjects(subject_id);
alter table public.course_prep_subjects enable row level security;
revoke all on public.course_prep_subjects from public, anon, authenticated;
grant select on public.course_prep_subjects to authenticated;
grant insert, update, delete on public.course_prep_subjects to authenticated;
grant all on public.course_prep_subjects to service_role;
create policy course_prep_subjects_read on public.course_prep_subjects for select to authenticated using((select private.current_user_id()) is not null);
create policy course_prep_subjects_manage on public.course_prep_subjects for all to authenticated
using((select private.is_admin('can_manage_courses')) or (select private.is_admin('can_manage_prep')))
with check((select private.is_admin('can_manage_courses')) or (select private.is_admin('can_manage_prep')));

insert into public.course_prep_subjects(course_id,subject_id)
select source.course_id::uuid,source.subject_id from (values
('555ab8da-f8fd-8fcc-8372-78d899aa537d','focused-international-v1-subject-sat-mathematics'),
('5bcc3d01-b529-81c8-b762-7b4ada778041','focused-international-v1-subject-sat-reading-writing'),
('87e7d35b-c68c-83a6-b4fe-44c4b1deb78a','focused-international-v1-subject-ielts-academic-listening'),
('945ecbc6-5180-8f2f-9b03-17e727138d53','focused-international-v1-subject-ielts-academic-reading'),
('0d0431a5-7734-8834-a304-4e231dd87e28','focused-international-v1-subject-ielts-academic-writing'),
('41747db8-220d-8ce2-a3e7-e734c9874e1d','focused-international-v1-subject-ielts-academic-speaking'),
('d6a4494d-5dfb-89fe-bd82-80c7a0770745','focused-international-v1-subject-cambridge-9618-information-representation'),
('09d8d8a8-52e9-854c-a899-54509fd0d4f2','focused-international-v1-subject-cambridge-9709-as-mathematics'),
('8d4ccd90-e0a5-833b-a035-c518c408eff3','focused-international-v1-subject-cambridge-9709-a2-mathematics'),
('ec84eda8-f8dc-85f2-8cdb-ca5dc71b37d7','focused-international-v1-subject-cambridge-0580-mathematics'),
('c73485ef-e99e-8149-a677-1de372be0378','focused-international-v1-subject-calculus-ab'),
('3148ad89-2367-8968-a19a-75c6be3b0366','focused-international-v1-subject-calculus-bc'),
('67e61ae2-937a-85e1-883d-25794c439674','focused-international-v1-subject-statistics'),
('08696139-d2ee-801d-93af-612d7e6a6e84','focused-international-v1-subject-computer-science-a'),
('b0fee2f2-0bf2-8297-a08d-28b1baffe82d','focused-international-v1-subject-physics-1')
) as source(course_id,subject_id)
join public.courses course on course.id=source.course_id::uuid
join public.prep_subjects subject on subject.id=source.subject_id
on conflict do nothing;

drop policy if exists flashcards_read on public.prep_flashcards;
create policy flashcards_read on public.prep_flashcards for select to authenticated using(
  user_id=(select private.current_user_id()) or (select private.is_admin('can_manage_prep'))
  or user_id is null and exists(
    select 1 from public.user_courses enrollment
    join public.course_prep_subjects link on link.course_id=enrollment.course_id
    where enrollment.user_id=(select private.current_user_id())
    and (
      prep_flashcards.unit_id is null and link.subject_id=prep_flashcards.subject_id
      or exists(select 1 from public.prep_units unit where unit.id=prep_flashcards.unit_id
        and unit.subject_id=link.subject_id
        and (prep_flashcards.subject_id is null or prep_flashcards.subject_id=unit.subject_id))
    )
  )
);

create table if not exists public.conversation_preferences (
  user_id text not null references public.users(id) on delete cascade,
  conversation_id text not null check(length(conversation_id) between 1 and 100),
  hidden_through timestamptz not null default now(),
  primary key(user_id,conversation_id)
);
alter table public.conversation_preferences enable row level security;
revoke all on public.conversation_preferences from public, anon, authenticated;
grant select, insert, update, delete on public.conversation_preferences to authenticated;
grant all on public.conversation_preferences to service_role;
create policy conversation_preferences_read on public.conversation_preferences for select to authenticated using(user_id=(select private.current_user_id()));
create policy conversation_preferences_insert on public.conversation_preferences for insert to authenticated with check(user_id=(select private.current_user_id()));
create policy conversation_preferences_update on public.conversation_preferences for update to authenticated using(user_id=(select private.current_user_id())) with check(user_id=(select private.current_user_id()));
create policy conversation_preferences_delete on public.conversation_preferences for delete to authenticated using(user_id=(select private.current_user_id()));

create or replace function private.guard_attachments() returns trigger
language plpgsql set search_path='' as $$
declare owner_profile text; item jsonb;
begin
  if current_user in ('postgres','service_role','supabase_admin') then return new; end if;
  owner_profile:=to_jsonb(new)->>(case when tg_table_name='messages' then 'from_id' else 'author_id' end);
  if tg_op='UPDATE' then
    if new.attachments is not distinct from old.attachments then return new; end if;
    if owner_profile<>private.current_user_id() then raise exception 'Only the author can change attachments'; end if;
  end if;
  if jsonb_typeof(new.attachments) is distinct from 'array' or jsonb_array_length(new.attachments)>10 then
    raise exception 'Attachments must be a list of up to ten files';
  end if;
  for item in select value from jsonb_array_elements(new.attachments) loop
    if jsonb_typeof(item) is distinct from 'object'
      or item->>'bucket' is distinct from 'attachments'
      or split_part(coalesce(item->>'path',''),'/',1) is distinct from owner_profile
      or strpos(coalesce(item->>'path',''),'/')=0
      or item->>'path' ~ '(^|/)\.\.(/|$)'
      or length(item->>'path')>2048
      or jsonb_typeof(item->'name') is distinct from 'string'
      or length(item->>'name')>255 then
      raise exception 'Attachment must belong to its author';
    end if;
  end loop;
  return new;
end;
$$;
revoke execute on function private.guard_attachments() from public,anon,authenticated;

create or replace function private.can_message_user(target_profile text) returns boolean
language sql stable security definer set search_path='' as $$
  select (select auth.uid()) is not null and private.current_user_id() is not null
    and target_profile<>private.current_user_id()
    and exists(select 1 from public.users recipient where recipient.id=target_profile
      and recipient.disabled_at is null and recipient.auth_user_id is not null);
$$;
revoke all on function private.can_message_user(text) from public,anon;
grant execute on function private.can_message_user(text) to authenticated,service_role;
drop policy if exists messages_insert on public.messages;
create policy messages_insert on public.messages for insert to authenticated
with check(from_id=(select private.current_user_id()) and (
  not is_group and private.can_message_user(to_id)
  or is_group and private.can_read_group(to_id)
));

create or replace function public.user_directory() returns table(id text,first_name text,surname text,username text,role text,avatar text)
language sql stable security definer set search_path='' as $$
  select member.id,member.first_name,member.surname,member.username,member.role,member.avatar
  from public.users member where (select auth.uid()) is not null
    and private.current_user_id() is not null and member.disabled_at is null
    and (member.id=private.current_user_id() or private.is_admin('can_manage_users'));
$$;
revoke all on function public.user_directory() from public,anon;
grant execute on function public.user_directory() to authenticated,service_role;
