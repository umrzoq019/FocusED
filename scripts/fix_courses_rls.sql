-- ============================================================
--  FocusED — Fix: Enable RLS + policies for course tables
--  Run this in: Supabase Dashboard → SQL Editor → New Query
--  This fixes: adding courses/subtopics/lectures does nothing
-- ============================================================
--
--  Security notes (2024 hardening):
--    • Read  policies remain open (SELECT USING TRUE) so enrolled
--      students can browse content without authentication overhead.
--    • Write policies (INSERT / UPDATE / DELETE) are now restricted
--      to admin users, checked via the `users` table.
--    • The previous USING (TRUE) write rules allowed *any* anonymous
--      caller to mutate course data — that has been corrected below.
-- ============================================================

-- ── Helper: inline admin check ────────────────────────────────────────────────
-- Reused in every write policy; checks that the calling user has role='admin'.
-- current_setting('app.current_user_id', TRUE) is set by the app before queries.

-- 1. COURSES
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  -- Read: everyone
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='courses' AND policyname='Public read courses') THEN
    CREATE POLICY "Public read courses" ON public.courses FOR SELECT USING (TRUE);
  END IF;
  -- Write: admin only
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='courses' AND policyname='Admin insert courses') THEN
    CREATE POLICY "Admin insert courses" ON public.courses FOR INSERT WITH CHECK (
      EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
    );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='courses' AND policyname='Admin update courses') THEN
    CREATE POLICY "Admin update courses" ON public.courses FOR UPDATE USING (
      EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
    );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='courses' AND policyname='Admin delete courses') THEN
    CREATE POLICY "Admin delete courses" ON public.courses FOR DELETE USING (
      EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
    );
  END IF;
END $$;

-- 2. COURSE SUBTOPICS
ALTER TABLE public.course_subtopics ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='course_subtopics' AND policyname='Public read course_subtopics') THEN
    CREATE POLICY "Public read course_subtopics" ON public.course_subtopics FOR SELECT USING (TRUE);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='course_subtopics' AND policyname='Admin insert course_subtopics') THEN
    CREATE POLICY "Admin insert course_subtopics" ON public.course_subtopics FOR INSERT WITH CHECK (
      EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
    );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='course_subtopics' AND policyname='Admin update course_subtopics') THEN
    CREATE POLICY "Admin update course_subtopics" ON public.course_subtopics FOR UPDATE USING (
      EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
    );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='course_subtopics' AND policyname='Admin delete course_subtopics') THEN
    CREATE POLICY "Admin delete course_subtopics" ON public.course_subtopics FOR DELETE USING (
      EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
    );
  END IF;
END $$;

-- 3. COURSE LECTURES
ALTER TABLE public.course_lectures ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='course_lectures' AND policyname='Public read course_lectures') THEN
    CREATE POLICY "Public read course_lectures" ON public.course_lectures FOR SELECT USING (TRUE);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='course_lectures' AND policyname='Admin insert course_lectures') THEN
    CREATE POLICY "Admin insert course_lectures" ON public.course_lectures FOR INSERT WITH CHECK (
      EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
    );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='course_lectures' AND policyname='Admin update course_lectures') THEN
    CREATE POLICY "Admin update course_lectures" ON public.course_lectures FOR UPDATE USING (
      EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
    );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='course_lectures' AND policyname='Admin delete course_lectures') THEN
    CREATE POLICY "Admin delete course_lectures" ON public.course_lectures FOR DELETE USING (
      EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
    );
  END IF;
END $$;

-- 4. USER COURSES (enrolment)
--    Students can enrol/drop themselves; admins can manage all.
ALTER TABLE public.user_courses ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='user_courses' AND policyname='Public read user_courses') THEN
    CREATE POLICY "Public read user_courses" ON public.user_courses FOR SELECT USING (TRUE);
  END IF;
  -- Users can insert their own enrolment row only
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='user_courses' AND policyname='Allow insert user_courses') THEN
    CREATE POLICY "Allow insert user_courses" ON public.user_courses FOR INSERT WITH CHECK (
      user_id = current_setting('app.current_user_id', TRUE)
      OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
    );
  END IF;
  -- Users can update their own progress row only
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='user_courses' AND policyname='Allow update user_courses') THEN
    CREATE POLICY "Allow update user_courses" ON public.user_courses FOR UPDATE USING (
      user_id = current_setting('app.current_user_id', TRUE)
      OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
    );
  END IF;
  -- Users can drop themselves; admins can drop anyone
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='user_courses' AND policyname='Allow delete user_courses') THEN
    CREATE POLICY "Allow delete user_courses" ON public.user_courses FOR DELETE USING (
      user_id = current_setting('app.current_user_id', TRUE)
      OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
    );
  END IF;
END $$;

-- Verify: check all 4 tables have the expected policies
SELECT tablename, policyname, cmd, qual
FROM pg_policies
WHERE tablename IN ('courses','course_subtopics','course_lectures','user_courses')
ORDER BY tablename, cmd;
