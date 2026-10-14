-- ==========================================
-- FocusED RLS Security Update Script
-- Only targets tables that EXIST in the live DB
-- ==========================================

-- 1. SUMMATIVES
DROP POLICY IF EXISTS "Allow insert summatives" ON public.summatives;
DROP POLICY IF EXISTS "Allow update summatives" ON public.summatives;
DROP POLICY IF EXISTS "Allow delete summatives" ON public.summatives;

CREATE POLICY "Allow insert summatives" ON public.summatives FOR INSERT WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.classes c
        WHERE c.id = class_id
          AND (c.teacher_id = current_setting('app.current_user_id', TRUE)
               OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin'))
    )
);
CREATE POLICY "Allow update summatives" ON public.summatives FOR UPDATE USING (
    EXISTS (
        SELECT 1 FROM public.classes c
        WHERE c.id = class_id
          AND (c.teacher_id = current_setting('app.current_user_id', TRUE)
               OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin'))
    )
);
CREATE POLICY "Allow delete summatives" ON public.summatives FOR DELETE USING (
    EXISTS (
        SELECT 1 FROM public.classes c
        WHERE c.id = class_id
          AND (c.teacher_id = current_setting('app.current_user_id', TRUE)
               OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin'))
    )
);

-- 2. STUDENT PAPERS
DROP POLICY IF EXISTS "Allow insert student_papers" ON public.student_papers;
DROP POLICY IF EXISTS "Allow update student_papers" ON public.student_papers;
DROP POLICY IF EXISTS "Allow delete student_papers" ON public.student_papers;

CREATE POLICY "Allow insert student_papers" ON public.student_papers FOR INSERT WITH CHECK (
    student_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role IN ('admin','teacher'))
);
CREATE POLICY "Allow update student_papers" ON public.student_papers FOR UPDATE USING (
    student_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role IN ('admin','teacher'))
);
CREATE POLICY "Allow delete student_papers" ON public.student_papers FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role IN ('admin','teacher'))
);

-- 3. MESSAGES
DROP POLICY IF EXISTS "Send message" ON public.messages;
DROP POLICY IF EXISTS "Edit or delete message" ON public.messages;
DROP POLICY IF EXISTS "Edit message" ON public.messages;
DROP POLICY IF EXISTS "Delete message" ON public.messages;

CREATE POLICY "Send message" ON public.messages FOR INSERT WITH CHECK (
    from_id = current_setting('app.current_user_id', TRUE) OR from_id = 'system'
);
CREATE POLICY "Edit message" ON public.messages FOR UPDATE USING (
    from_id = current_setting('app.current_user_id', TRUE)
);
CREATE POLICY "Delete message" ON public.messages FOR DELETE USING (
    from_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);

-- 4. COMMUNITY GROUPS
DROP POLICY IF EXISTS "Allow insert community_groups" ON public.community_groups;
DROP POLICY IF EXISTS "Allow update community_groups" ON public.community_groups;
DROP POLICY IF EXISTS "Allow delete community_groups" ON public.community_groups;

CREATE POLICY "Allow insert community_groups" ON public.community_groups FOR INSERT WITH CHECK (
    owner_id = current_setting('app.current_user_id', TRUE)
);
CREATE POLICY "Allow update community_groups" ON public.community_groups FOR UPDATE USING (
    owner_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);
CREATE POLICY "Allow delete community_groups" ON public.community_groups FOR DELETE USING (
    owner_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);

-- 5. COMMUNITY GROUP MEMBERS
DROP POLICY IF EXISTS "Allow insert group_members" ON public.community_group_members;
DROP POLICY IF EXISTS "Allow delete group_members" ON public.community_group_members;

CREATE POLICY "Allow insert group_members" ON public.community_group_members FOR INSERT WITH CHECK (
    user_id = current_setting('app.current_user_id', TRUE)
);
CREATE POLICY "Allow delete group_members" ON public.community_group_members FOR DELETE USING (
    user_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role IN ('admin','teacher'))
);

-- 6. UNI POSTS
DROP POLICY IF EXISTS "Allow insert uni_posts" ON public.uni_posts;
DROP POLICY IF EXISTS "Allow update uni_posts" ON public.uni_posts;
DROP POLICY IF EXISTS "Allow delete uni_posts" ON public.uni_posts;

CREATE POLICY "Allow insert uni_posts" ON public.uni_posts FOR INSERT WITH CHECK (
    author_id = current_setting('app.current_user_id', TRUE)
);
CREATE POLICY "Allow update uni_posts" ON public.uni_posts FOR UPDATE USING (
    author_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);
CREATE POLICY "Allow delete uni_posts" ON public.uni_posts FOR DELETE USING (
    author_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);

-- 7. POST COMMENTS
DROP POLICY IF EXISTS "Allow insert post_comments" ON public.post_comments;
DROP POLICY IF EXISTS "Allow update post_comments" ON public.post_comments;
DROP POLICY IF EXISTS "Allow delete post_comments" ON public.post_comments;

CREATE POLICY "Allow insert post_comments" ON public.post_comments FOR INSERT WITH CHECK (
    author_id = current_setting('app.current_user_id', TRUE)
);
CREATE POLICY "Allow update post_comments" ON public.post_comments FOR UPDATE USING (
    author_id = current_setting('app.current_user_id', TRUE)
);
CREATE POLICY "Allow delete post_comments" ON public.post_comments FOR DELETE USING (
    author_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);

-- 8. EXAMS
DROP POLICY IF EXISTS "Own exams write" ON public.exams;
DROP POLICY IF EXISTS "Own exams read" ON public.exams;
DROP POLICY IF EXISTS "Own exams insert" ON public.exams;
DROP POLICY IF EXISTS "Own exams update" ON public.exams;
DROP POLICY IF EXISTS "Own exams delete" ON public.exams;

CREATE POLICY "Own exams read" ON public.exams FOR SELECT USING (
    user_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);
CREATE POLICY "Own exams insert" ON public.exams FOR INSERT WITH CHECK (
    user_id = current_setting('app.current_user_id', TRUE)
);
CREATE POLICY "Own exams update" ON public.exams FOR UPDATE USING (
    user_id = current_setting('app.current_user_id', TRUE)
);
CREATE POLICY "Own exams delete" ON public.exams FOR DELETE USING (
    user_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);

-- 9. BIN
DROP POLICY IF EXISTS "Allow write bin" ON public.bin;
DROP POLICY IF EXISTS "Owner read bin" ON public.bin;
DROP POLICY IF EXISTS "Owner delete bin" ON public.bin;

CREATE POLICY "Owner read bin" ON public.bin FOR SELECT USING (
    owner_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);
CREATE POLICY "Allow write bin" ON public.bin FOR INSERT WITH CHECK (
    owner_id = current_setting('app.current_user_id', TRUE)
);
CREATE POLICY "Owner delete bin" ON public.bin FOR DELETE USING (
    owner_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);

-- 10. COURSES (table exists, but subtopics/lectures/user_courses do NOT)
DROP POLICY IF EXISTS "Admin insert courses" ON public.courses;
DROP POLICY IF EXISTS "Admin update courses" ON public.courses;
DROP POLICY IF EXISTS "Admin delete courses" ON public.courses;

CREATE POLICY "Admin insert courses" ON public.courses FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);
CREATE POLICY "Admin update courses" ON public.courses FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);
CREATE POLICY "Admin delete courses" ON public.courses FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);
