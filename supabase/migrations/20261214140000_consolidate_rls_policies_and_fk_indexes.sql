-- Consolidate overlapping permissive RLS policies (Supabase advisor 0006) and
-- index two uncovered foreign keys (advisor 0001).
--
-- Access is preserved exactly. Each FOR ALL write policy is split into
-- INSERT / UPDATE / DELETE with its original USING and WITH CHECK. The
-- SELECT access the FOR ALL policy used to grant is ORed into the single
-- SELECT policy. Row-independent helpers (current_user_id, is_admin) are
-- wrapped in a sub-select so Postgres evaluates them once per statement
-- instead of once per row.

begin;

-- Helper: split one FOR ALL policy into write-only policies.
create or replace function pg_temp.split_write(tbl text, pol text, using_expr text, check_expr text)
returns void language plpgsql as $$
begin
  execute format('drop policy if exists %I on public.%I', pol, tbl);
  execute format('create policy %I on public.%I for insert to authenticated with check (%s)', pol || '_insert', tbl, check_expr);
  execute format('create policy %I on public.%I for update to authenticated using (%s) with check (%s)', pol || '_update', tbl, using_expr, check_expr);
  execute format('create policy %I on public.%I for delete to authenticated using (%s)', pol || '_delete', tbl, using_expr);
end $$;

-- 1. Public catalogue content: anyone reads; specific admins write. -----------
select pg_temp.split_write(t, 'content_admin', p, p)
from (values
  ('courses',          '(select private.is_admin(''can_manage_courses''))'),
  ('course_subtopics', '(select private.is_admin(''can_manage_courses''))'),
  ('course_lectures',  '(select private.is_admin(''can_manage_courses''))'),
  ('prep_subjects',    '(select private.is_admin(''can_manage_prep''))'),
  ('prep_units',       '(select private.is_admin(''can_manage_prep''))'),
  ('prep_materials',   '(select private.is_admin(''can_manage_prep''))'),
  ('prep_questions',   '(select private.is_admin(''can_manage_prep''))'),
  ('universities',     '(select private.is_admin(''can_manage_uni''))')
) v(t, p);

select pg_temp.split_write('role_permissions', 'permissions_admin',
  '(select private.is_admin(''can_manage_permissions''))',
  '(select private.is_admin(''can_manage_permissions''))');

-- 2. Personal records: owner or a scoped admin; read == write predicate. -----
select pg_temp.split_write(t, 'personal_write', p, p)
from (values
  ('exams',        '(user_id = (select private.current_user_id()) or (select private.is_admin(''can_manage_classes'')))'),
  ('mistake_logs', '(user_id = (select private.current_user_id()) or (select private.is_admin(''can_manage_users'')))'),
  ('study_sessions','(user_id = (select private.current_user_id()) or (select private.is_admin(''can_manage_users'')))'),
  ('uni_journeys', '(user_id = (select private.current_user_id()) or (select private.is_admin(''can_manage_uni'')))'),
  ('user_courses', '(user_id = (select private.current_user_id()) or (select private.is_admin(''can_manage_courses'')))')
) v(t, p);

drop policy if exists personal_read on public.exams;
create policy personal_read on public.exams for select to authenticated
  using (user_id = (select private.current_user_id()) or (select private.is_admin('can_manage_classes')));
drop policy if exists personal_read on public.mistake_logs;
create policy personal_read on public.mistake_logs for select to authenticated
  using (user_id = (select private.current_user_id()) or (select private.is_admin('can_manage_users')));
drop policy if exists personal_read on public.study_sessions;
create policy personal_read on public.study_sessions for select to authenticated
  using (user_id = (select private.current_user_id()) or (select private.is_admin('can_manage_users')));
drop policy if exists personal_read on public.uni_journeys;
create policy personal_read on public.uni_journeys for select to authenticated
  using (user_id = (select private.current_user_id()) or (select private.is_admin('can_manage_uni')));
drop policy if exists personal_read on public.user_courses;
create policy personal_read on public.user_courses for select to authenticated
  using (user_id = (select private.current_user_id()) or (select private.is_admin('can_manage_courses')));

-- 3. Summatives: class managers only (read == write). ------------------------
select pg_temp.split_write('summatives', 'summatives_write',
  'private.manages_class(class_id)', 'private.manages_class(class_id)');

-- 4. Flashcards: read policy already includes owner/admin. --------------------
select pg_temp.split_write('prep_flashcards', 'flashcards_write',
  '(user_id = (select private.current_user_id()) or (select private.is_admin(''can_manage_prep'')))',
  '(user_id = (select private.current_user_id()) or (select private.is_admin(''can_manage_prep'')))');

-- 5. Course <-> prep subject mapping. ----------------------------------------
select pg_temp.split_write('course_prep_subjects', 'course_prep_subjects_manage',
  '((select private.is_admin(''can_manage_courses'')) or (select private.is_admin(''can_manage_prep'')))',
  '((select private.is_admin(''can_manage_courses'')) or (select private.is_admin(''can_manage_prep'')))');
drop policy if exists course_prep_subjects_read on public.course_prep_subjects;
create policy course_prep_subjects_read on public.course_prep_subjects for select to authenticated
  using ((select private.current_user_id()) is not null
         or (select private.is_admin('can_manage_courses'))
         or (select private.is_admin('can_manage_prep')));

-- 6. Posts and comments: authors/moderators kept their read access via ALL. --
select pg_temp.split_write('uni_posts', 'posts_write',
  '(author_id = (select private.current_user_id()) or (select private.is_admin(''can_manage_content'')))',
  '((select private.is_admin(''can_manage_content'')) or (author_id = (select private.current_user_id()) and (group_id is null or private.can_read_group(group_id))))');
drop policy if exists posts_read on public.uni_posts;
create policy posts_read on public.uni_posts for select to authenticated
  using (group_id is null or private.can_read_group(group_id)
         or author_id = (select private.current_user_id())
         or (select private.is_admin('can_manage_content')));

select pg_temp.split_write('post_comments', 'comments_write',
  '(author_id = (select private.current_user_id()) or (select private.is_admin(''can_manage_content'')))',
  '((select private.is_admin(''can_manage_content'')) or (author_id = (select private.current_user_id()) and private.can_read_post(post_id)))');
drop policy if exists comments_read on public.post_comments;
create policy comments_read on public.post_comments for select to authenticated
  using (private.can_read_post(post_id)
         or author_id = (select private.current_user_id())
         or (select private.is_admin('can_manage_content')));

-- 7. Class and group membership: one policy per action. ----------------------
drop policy if exists members_admin  on public.class_students;
drop policy if exists members_read   on public.class_students;
drop policy if exists members_remove on public.class_students;
create policy members_read   on public.class_students for select to authenticated
  using (private.can_read_class(class_id) or private.manages_class(class_id));
create policy members_insert on public.class_students for insert to authenticated
  with check (private.manages_class(class_id));
create policy members_update on public.class_students for update to authenticated
  using (private.manages_class(class_id)) with check (private.manages_class(class_id));
create policy members_remove on public.class_students for delete to authenticated
  using (user_id = (select private.current_user_id()) or private.manages_class(class_id));

drop policy if exists group_members_admin  on public.community_group_members;
drop policy if exists group_members_read   on public.community_group_members;
drop policy if exists group_members_delete on public.community_group_members;
create policy group_members_read   on public.community_group_members for select to authenticated
  using (private.can_read_group(group_id) or private.manages_group(group_id));
create policy group_members_insert on public.community_group_members for insert to authenticated
  with check (private.manages_group(group_id));
create policy group_members_update on public.community_group_members for update to authenticated
  using (private.manages_group(group_id)) with check (private.manages_group(group_id));
create policy group_members_delete on public.community_group_members for delete to authenticated
  using (user_id = (select private.current_user_id()) or private.manages_group(group_id));

-- 8. Community spaces/messages: separate anon policy; one for signed-in. -----
drop policy if exists public_approved_spaces on public.community_spaces;
drop policy if exists member_approved_spaces on public.community_spaces;
create policy public_approved_spaces on public.community_spaces for select to anon
  using (status = 'approved' and is_public);
create policy member_approved_spaces on public.community_spaces for select to authenticated
  using (status = 'approved' and (is_public or private.can_read_community_space(id)));

drop policy if exists public_approved_messages on public.community_messages;
drop policy if exists member_approved_messages on public.community_messages;
create policy public_approved_messages on public.community_messages for select to anon
  using (removed_at is null and exists (
    select 1 from public.community_spaces g
    where g.id = community_messages.group_id and g.status = 'approved' and g.is_public));
create policy member_approved_messages on public.community_messages for select to authenticated
  using (removed_at is null and exists (
    select 1 from public.community_spaces g
    where g.id = community_messages.group_id and g.status = 'approved'
      and (g.is_public or private.can_read_community_space(community_messages.group_id))));

-- 9. Cover unindexed foreign keys. -------------------------------------------
create index if not exists admin_account_deletions_actor_idx on public.admin_account_deletions (actor_id);
create index if not exists contest_entries_user_idx on public.contest_entries (user_id);

commit;
