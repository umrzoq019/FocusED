-- ==========================================
-- FocusED: Create missing tables + secure RLS
-- Run AFTER update_all_rls.sql
-- ==========================================

-- COURSE SUBTOPICS
CREATE TABLE IF NOT EXISTS public.course_subtopics (
    id          TEXT PRIMARY KEY,
    course_id   TEXT REFERENCES public.courses(id) ON DELETE CASCADE,
    title       TEXT NOT NULL,
    ord         INTEGER NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE public.course_subtopics ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read course_subtopics" ON public.course_subtopics;
DROP POLICY IF EXISTS "Admin insert course_subtopics" ON public.course_subtopics;
DROP POLICY IF EXISTS "Admin update course_subtopics" ON public.course_subtopics;
DROP POLICY IF EXISTS "Admin delete course_subtopics" ON public.course_subtopics;
CREATE POLICY "Public read course_subtopics" ON public.course_subtopics FOR SELECT USING (TRUE);
CREATE POLICY "Admin insert course_subtopics" ON public.course_subtopics FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);
CREATE POLICY "Admin update course_subtopics" ON public.course_subtopics FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);
CREATE POLICY "Admin delete course_subtopics" ON public.course_subtopics FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);

-- COURSE LECTURES
CREATE TABLE IF NOT EXISTS public.course_lectures (
    id          TEXT PRIMARY KEY,
    subtopic_id TEXT REFERENCES public.course_subtopics(id) ON DELETE CASCADE,
    title       TEXT NOT NULL,
    video_url   TEXT,
    content     TEXT,
    ord         INTEGER NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE public.course_lectures ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read course_lectures" ON public.course_lectures;
DROP POLICY IF EXISTS "Admin insert course_lectures" ON public.course_lectures;
DROP POLICY IF EXISTS "Admin update course_lectures" ON public.course_lectures;
DROP POLICY IF EXISTS "Admin delete course_lectures" ON public.course_lectures;
CREATE POLICY "Public read course_lectures" ON public.course_lectures FOR SELECT USING (TRUE);
CREATE POLICY "Admin insert course_lectures" ON public.course_lectures FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);
CREATE POLICY "Admin update course_lectures" ON public.course_lectures FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);
CREATE POLICY "Admin delete course_lectures" ON public.course_lectures FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);

-- USER COURSES
CREATE TABLE IF NOT EXISTS public.user_courses (
    user_id     TEXT REFERENCES public.users(id) ON DELETE CASCADE,
    course_id   TEXT REFERENCES public.courses(id) ON DELETE CASCADE,
    progress    INTEGER NOT NULL DEFAULT 0,
    joined_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, course_id)
);
ALTER TABLE public.user_courses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read user_courses" ON public.user_courses;
DROP POLICY IF EXISTS "Allow insert user_courses" ON public.user_courses;
DROP POLICY IF EXISTS "Allow update user_courses" ON public.user_courses;
DROP POLICY IF EXISTS "Allow delete user_courses" ON public.user_courses;
CREATE POLICY "Public read user_courses" ON public.user_courses FOR SELECT USING (TRUE);
CREATE POLICY "Allow insert user_courses" ON public.user_courses FOR INSERT WITH CHECK (
    user_id = current_setting('app.current_user_id', TRUE)
);
CREATE POLICY "Allow update user_courses" ON public.user_courses FOR UPDATE USING (
    user_id = current_setting('app.current_user_id', TRUE)
);
CREATE POLICY "Allow delete user_courses" ON public.user_courses FOR DELETE USING (
    user_id = current_setting('app.current_user_id', TRUE)
);

-- USER CREDITS
CREATE TABLE IF NOT EXISTS public.user_credits (
    user_id         TEXT PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
    credits         INTEGER NOT NULL DEFAULT 30,
    last_reset_date TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE public.user_credits ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Own credits read" ON public.user_credits;
DROP POLICY IF EXISTS "Own credits write" ON public.user_credits;
CREATE POLICY "Own credits read" ON public.user_credits FOR SELECT USING (
    user_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);
CREATE POLICY "Own credits write" ON public.user_credits FOR ALL USING (
    user_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);

-- ROLE PERMISSIONS
CREATE TABLE IF NOT EXISTS public.role_permissions (
    id          BIGSERIAL PRIMARY KEY,
    role        TEXT NOT NULL CHECK (role IN ('student','teacher','parent')),
    feature_key TEXT NOT NULL,
    enabled     BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(role, feature_key)
);
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read role_permissions" ON public.role_permissions;
DROP POLICY IF EXISTS "Admin write role_permissions" ON public.role_permissions;
CREATE POLICY "Public read role_permissions" ON public.role_permissions FOR SELECT USING (TRUE);
CREATE POLICY "Admin write role_permissions" ON public.role_permissions FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);

-- Seed default permissions
INSERT INTO public.role_permissions (role, feature_key, enabled) VALUES
('student', 'access_exam_creator',   TRUE),
('student', 'access_community',      TRUE),
('student', 'access_university_hub', TRUE),
('student', 'access_study_room',     TRUE),
('student', 'access_courses',        TRUE),
('student', 'access_ai_assistant',   TRUE),
('student', 'access_flashcards',     TRUE),
('student', 'can_create_class',      FALSE),
('student', 'can_upload_paper',      FALSE),
('teacher', 'access_exam_creator',   TRUE),
('teacher', 'access_community',      TRUE),
('teacher', 'access_university_hub', TRUE),
('teacher', 'access_study_room',     TRUE),
('teacher', 'access_courses',        TRUE),
('teacher', 'access_ai_assistant',   TRUE),
('teacher', 'access_flashcards',     TRUE),
('teacher', 'can_create_class',      TRUE),
('teacher', 'can_upload_paper',      TRUE),
('parent', 'access_exam_creator',    FALSE),
('parent', 'access_community',       TRUE),
('parent', 'access_university_hub',  TRUE),
('parent', 'access_study_room',      FALSE),
('parent', 'access_courses',         FALSE),
('parent', 'access_ai_assistant',    FALSE),
('parent', 'access_flashcards',      FALSE),
('parent', 'can_create_class',       FALSE),
('parent', 'can_upload_paper',       FALSE)
ON CONFLICT (role, feature_key) DO NOTHING;

-- SYSTEM SETTINGS
CREATE TABLE IF NOT EXISTS public.system_settings (
    key         TEXT PRIMARY KEY,
    value       TEXT NOT NULL,
    label       TEXT,
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read system_settings" ON public.system_settings;
DROP POLICY IF EXISTS "Admin write system_settings" ON public.system_settings;
CREATE POLICY "Public read system_settings" ON public.system_settings FOR SELECT USING (
    key NOT LIKE 'api_%'
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);
CREATE POLICY "Admin write system_settings" ON public.system_settings FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);

-- Seed default settings
INSERT INTO public.system_settings (key, value, label) VALUES
('ai_model',              'gemini-1.5-flash',  'Default AI Model'),
('free_monthly_credits',  '30',                'Monthly AI Credits (Free Users)'),
('cost_chat',             '1',                 'Credit Cost: Chat Message'),
('cost_exam_easy',        '1',                 'Credit Cost: Easy Exam Gen'),
('cost_exam_medium',      '3',                 'Credit Cost: Medium Exam Gen'),
('cost_exam_hard',        '5',                 'Credit Cost: Hard Exam Gen'),
('cost_auto_grader',      '2',                 'Credit Cost: Auto-Grader per Paper'),
('free_max_courses',      '2',                 'Max Enrolled Courses (Free)'),
('free_max_classes',      '1',                 'Max Joined Classes (Free)'),
('premium_price_monthly', '30000',             'Premium Price Monthly (UZS)'),
('premium_price_yearly',  '20000',             'Premium Price Yearly/mo (UZS)'),
('api_google_gemini',     '',                  'Google Gemini Pro API Key'),
('api_openai',            '',                  'OpenAI API Key')
ON CONFLICT (key) DO NOTHING;
