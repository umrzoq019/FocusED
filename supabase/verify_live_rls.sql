-- Read-only live RLS policy inspection for FocusED.
-- Safe to paste into Supabase SQL Editor: SELECT statements only.
-- Does NOT modify, create, or drop any FocusED or split_* objects.

-- 1. Inspect RLS enabled status & policies for live study rooms.
SELECT c.relname AS table_name,
       c.relrowsecurity AS rls_enabled,
       p.policyname,
       p.cmd,
       p.roles,
       p.qual,
       p.with_check
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
LEFT JOIN pg_policies p ON p.schemaname = n.nspname AND p.tablename = c.relname
WHERE n.nspname = 'public'
  AND c.relname IN ('study_rooms', 'study_room_messages')
ORDER BY c.relname, p.cmd, p.policyname;

-- 2. Flag ANY non-split FocusED table with permissive USING (true) / WITH CHECK (true) on writes/deletes.
SELECT schemaname,
       tablename,
       policyname,
       cmd,
       roles,
       qual,
       with_check
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename NOT LIKE 'split\_%' ESCAPE '\'
  AND cmd IN ('INSERT', 'UPDATE', 'DELETE', 'ALL')
  AND (
    coalesce(lower(qual), '') ~ '^\s*\(?\s*true\s*\)?\s*$'
    OR coalesce(lower(with_check), '') ~ '^\s*\(?\s*true\s*\)?\s*$'
  )
ORDER BY tablename, cmd, policyname;

-- 3. Check legacy tables from supabase_schema.sql for RLS enabled & policy count.
SELECT c.relname AS table_name,
       c.relrowsecurity AS rls_enabled,
       count(p.policyname) AS policy_count
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
LEFT JOIN pg_policies p ON p.schemaname = n.nspname AND p.tablename = c.relname
WHERE n.nspname = 'public'
  AND c.relkind = 'r'
  AND c.relname IN (
    'users', 'classes', 'class_students', 'summatives', 'student_papers',
    'messages', 'prep_subjects', 'prep_units', 'prep_materials',
    'prep_questions', 'prep_flashcards', 'courses', 'user_courses',
    'study_sessions', 'mistake_logs', 'uni_journeys'
  )
GROUP BY c.relname, c.relrowsecurity
ORDER BY c.relname;
