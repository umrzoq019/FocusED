-- ============================================================================
-- FocusED Schema Optimizations & Security Fixes (v3)
-- Run this script in your Supabase SQL Editor.
-- ============================================================================

-- 1. ADD CRITICAL MISSING INDEXES
CREATE INDEX IF NOT EXISTS idx_summatives_class_id ON public.summatives(class_id);
CREATE INDEX IF NOT EXISTS idx_classes_teacher_id ON public.classes(teacher_id);
CREATE INDEX IF NOT EXISTS idx_uni_posts_author_id ON public.uni_posts(author_id);
CREATE INDEX IF NOT EXISTS idx_uni_posts_group_id ON public.uni_posts(group_id);
CREATE INDEX IF NOT EXISTS idx_post_comments_post_id ON public.post_comments(post_id);
CREATE INDEX IF NOT EXISTS idx_post_comments_author_id ON public.post_comments(author_id);
CREATE INDEX IF NOT EXISTS idx_bin_owner_id ON public.bin(owner_id);
CREATE INDEX IF NOT EXISTS idx_community_groups_owner_id ON public.community_groups(owner_id);

-- 2. FIX FUNCTION WARNINGS
ALTER FUNCTION public.set_updated_at() SET search_path = public;
ALTER FUNCTION public.handle_new_user() SET search_path = public;

-- Fix SECURITY DEFINER warnings
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM authenticated;

-- 3. FIX RLS SECURITY VULNERABILITIES & PERFORMANCE

-- class_students
DROP POLICY IF EXISTS "Allow write class_students" ON public.class_students;
CREATE POLICY "Allow write class_students" ON public.class_students FOR ALL USING (
    user_id = (select auth.uid()::text) OR 
    EXISTS (SELECT 1 FROM classes c WHERE c.id = class_students.class_id AND c.teacher_id = (select auth.uid()::text))
);

-- classes
DROP POLICY IF EXISTS "Allow write classes" ON public.classes;
CREATE POLICY "Allow write classes" ON public.classes FOR ALL USING (teacher_id = (select auth.uid()::text));

-- community_group_members
DROP POLICY IF EXISTS "Allow write group_members" ON public.community_group_members;
DROP POLICY IF EXISTS "Allow delete group_members" ON public.community_group_members;
DROP POLICY IF EXISTS "Allow insert group_members" ON public.community_group_members;
CREATE POLICY "Allow write group_members" ON public.community_group_members FOR ALL USING (user_id = (select auth.uid()::text));

-- community_groups
DROP POLICY IF EXISTS "Allow write community_groups" ON public.community_groups;
DROP POLICY IF EXISTS "Allow delete community_groups" ON public.community_groups;
DROP POLICY IF EXISTS "Allow insert community_groups" ON public.community_groups;
DROP POLICY IF EXISTS "Allow update community_groups" ON public.community_groups;
CREATE POLICY "Allow write community_groups" ON public.community_groups FOR ALL USING (owner_id = (select auth.uid()::text));

-- exams
DROP POLICY IF EXISTS "Allow write exams" ON public.exams;
CREATE POLICY "Allow write exams" ON public.exams FOR ALL USING (user_id = (select auth.uid()::text));

-- messages
DROP POLICY IF EXISTS "Allow write messages" ON public.messages;
DROP POLICY IF EXISTS "Delete message" ON public.messages;
DROP POLICY IF EXISTS "Edit message" ON public.messages;
DROP POLICY IF EXISTS "Send message" ON public.messages;
CREATE POLICY "Allow write messages" ON public.messages FOR ALL USING (from_id = (select auth.uid()::text));

-- post_comments
DROP POLICY IF EXISTS "Allow write post_comments" ON public.post_comments;
CREATE POLICY "Allow write post_comments" ON public.post_comments FOR ALL USING (author_id = (select auth.uid()::text));

-- prep_tables (Admin Only)
DROP POLICY IF EXISTS "Allow write prep_flashcards" ON public.prep_flashcards;
CREATE POLICY "Allow write prep_flashcards" ON public.prep_flashcards FOR ALL USING (EXISTS (SELECT 1 FROM users WHERE id = (select auth.uid()::text) AND role = 'admin'));

DROP POLICY IF EXISTS "Allow write prep_materials" ON public.prep_materials;
CREATE POLICY "Allow write prep_materials" ON public.prep_materials FOR ALL USING (EXISTS (SELECT 1 FROM users WHERE id = (select auth.uid()::text) AND role = 'admin'));

DROP POLICY IF EXISTS "Allow write prep_questions" ON public.prep_questions;
CREATE POLICY "Allow write prep_questions" ON public.prep_questions FOR ALL USING (EXISTS (SELECT 1 FROM users WHERE id = (select auth.uid()::text) AND role = 'admin'));

DROP POLICY IF EXISTS "Allow write prep_subjects" ON public.prep_subjects;
CREATE POLICY "Allow write prep_subjects" ON public.prep_subjects FOR ALL USING (EXISTS (SELECT 1 FROM users WHERE id = (select auth.uid()::text) AND role = 'admin'));

DROP POLICY IF EXISTS "Allow write prep_units" ON public.prep_units;
CREATE POLICY "Allow write prep_units" ON public.prep_units FOR ALL USING (EXISTS (SELECT 1 FROM users WHERE id = (select auth.uid()::text) AND role = 'admin'));

-- student_papers
DROP POLICY IF EXISTS "Allow write student_papers" ON public.student_papers;
DROP POLICY IF EXISTS "Allow delete student_papers" ON public.student_papers;
DROP POLICY IF EXISTS "Allow insert student_papers" ON public.student_papers;
DROP POLICY IF EXISTS "Allow update student_papers" ON public.student_papers;
CREATE POLICY "Allow write student_papers" ON public.student_papers FOR ALL USING (
    student_id = (select auth.uid()::text) OR 
    EXISTS (SELECT 1 FROM summatives s JOIN classes c ON s.class_id = c.id WHERE s.id = student_papers.summative_id AND c.teacher_id = (select auth.uid()::text))
);

-- summatives
DROP POLICY IF EXISTS "Allow write summatives" ON public.summatives;
DROP POLICY IF EXISTS "Allow delete summatives" ON public.summatives;
DROP POLICY IF EXISTS "Allow insert summatives" ON public.summatives;
DROP POLICY IF EXISTS "Allow update summatives" ON public.summatives;
CREATE POLICY "Allow write summatives" ON public.summatives FOR ALL USING (
    EXISTS (SELECT 1 FROM classes c WHERE c.id = summatives.class_id AND c.teacher_id = (select auth.uid()::text))
);

-- uni_posts
DROP POLICY IF EXISTS "Allow write uni_posts" ON public.uni_posts;
DROP POLICY IF EXISTS "Allow delete uni_posts" ON public.uni_posts;
DROP POLICY IF EXISTS "Allow insert uni_posts" ON public.uni_posts;
DROP POLICY IF EXISTS "Allow update uni_posts" ON public.uni_posts;
CREATE POLICY "Allow write uni_posts" ON public.uni_posts FOR ALL USING (author_id = (select auth.uid()::text));

-- universities (Admin Only)
DROP POLICY IF EXISTS "Allow write universities" ON public.universities;
CREATE POLICY "Allow write universities" ON public.universities FOR ALL USING (EXISTS (SELECT 1 FROM users WHERE id = (select auth.uid()::text) AND role = 'admin'));

-- users
DROP POLICY IF EXISTS "Allow delete users" ON public.users;
DROP POLICY IF EXISTS "Allow insert users" ON public.users;
DROP POLICY IF EXISTS "Allow update users" ON public.users;
CREATE POLICY "Allow write users" ON public.users FOR ALL USING (id = (select auth.uid()::text));
