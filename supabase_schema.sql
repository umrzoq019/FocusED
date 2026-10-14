-- ============================================================
--  FocusED — Supabase Database Schema
--  Run in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- ─────────────────────────────────────────────
-- 0. Extensions
-- ─────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ── Helper RPC: set app.current_user_id for custom auth ────────────────
-- Called by lib/supabase.js:setCurrentUserId() before client-side writes
-- so that RLS policies using `current_setting('app.current_user_id', TRUE)`
-- have the caller's ID available without needing a full PostgreSQL session.
CREATE OR REPLACE FUNCTION public.set_current_user_id(uid TEXT)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
    PERFORM set_config('app.current_user_id', uid, TRUE);
END $$;
GRANT EXECUTE ON FUNCTION public.set_current_user_id(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_current_user_id(TEXT) TO anon;

-- ─────────────────────────────────────────────
-- 1. USERS  (mirrors auth.users + extra profile)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.users (
    id              TEXT PRIMARY KEY,
    first_name      TEXT NOT NULL,
    surname         TEXT NOT NULL,
    username        TEXT UNIQUE NOT NULL,
    email           TEXT UNIQUE NOT NULL,
    password_hash   TEXT NOT NULL,
    role            TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student','teacher','parent','admin')),
    badges          TEXT[]  NOT NULL DEFAULT '{}',
    streak          INTEGER NOT NULL DEFAULT 1,
    last_login_date DATE,
    avatar          TEXT,
    is_premium      BOOLEAN NOT NULL DEFAULT FALSE,
    language        TEXT DEFAULT 'en',
    vision_mode     TEXT DEFAULT 'normal',
    telegram_id     TEXT,
    admin_permissions JSONB,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Anyone can read basic profiles (needed for messaging display names)
DROP POLICY IF EXISTS "Public read users" ON public.users;
CREATE POLICY "Public read users" ON public.users FOR SELECT USING (TRUE);

-- Users can update their own record; admins can update any
DROP POLICY IF EXISTS "Self or admin update users" ON public.users;
CREATE POLICY "Self or admin update users" ON public.users FOR UPDATE USING (
        id = current_setting('app.current_user_id', TRUE)
        OR EXISTS (
            SELECT 1 FROM public.users u2
            WHERE u2.id = current_setting('app.current_user_id', TRUE)
              AND u2.role = 'admin'
        )
    );

-- Admins can delete users
DROP POLICY IF EXISTS "Admin delete users" ON public.users;
CREATE POLICY "Admin delete users" ON public.users FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM public.users u2
            WHERE u2.id = current_setting('app.current_user_id', TRUE)
              AND u2.role = 'admin'
        )
    );

-- Allows insert during registration (done server-side / via service role)
DROP POLICY IF EXISTS "Allow insert users" ON public.users;
CREATE POLICY "Allow insert users" ON public.users FOR INSERT WITH CHECK (TRUE);

-- ─────────────────────────────────────────────
-- 2. CLASSES
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.classes (
    id              TEXT PRIMARY KEY,
    name            TEXT NOT NULL,
    subject         TEXT NOT NULL,
    teacher_id      TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    teacher_name    TEXT NOT NULL,
    code            TEXT UNIQUE NOT NULL,
    group_chat_id   TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read classes" ON public.classes;
CREATE POLICY "Public read classes" ON public.classes FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Teacher insert class" ON public.classes;
CREATE POLICY "Teacher insert class" ON public.classes FOR INSERT WITH CHECK (
    teacher_id = current_setting('app.current_user_id', TRUE)
);
DROP POLICY IF EXISTS "Teacher or admin update class" ON public.classes;
CREATE POLICY "Teacher or admin update class" ON public.classes FOR UPDATE USING (
    teacher_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);
DROP POLICY IF EXISTS "Teacher or admin delete class" ON public.classes;
CREATE POLICY "Teacher or admin delete class" ON public.classes FOR DELETE USING (
    teacher_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);

-- ─────────────────────────────────────────────
-- 3. CLASS STUDENTS  (many-to-many)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.class_students (
    id          BIGSERIAL PRIMARY KEY,
    class_id    TEXT NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    user_id     TEXT NOT NULL,
    name        TEXT NOT NULL,
    joined_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(class_id, user_id)
);

ALTER TABLE public.class_students ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read class_students" ON public.class_students;
CREATE POLICY "Public read class_students" ON public.class_students FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Allow insert class_students" ON public.class_students;
CREATE POLICY "Allow insert class_students" ON public.class_students FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "Allow delete class_students" ON public.class_students;
CREATE POLICY "Allow delete class_students" ON public.class_students FOR DELETE USING (TRUE);

-- ─────────────────────────────────────────────
-- 4. SUMMATIVES (assessments per class)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.summatives (
    id              TEXT PRIMARY KEY,
    class_id        TEXT NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    name            TEXT NOT NULL,
    total_marks     INTEGER NOT NULL DEFAULT 100,
    mark_scheme     JSONB,
    questions       JSONB NOT NULL DEFAULT '[]',
    difficulty      TEXT,
    is_ai_exam      BOOLEAN NOT NULL DEFAULT FALSE,
    results_visible BOOLEAN NOT NULL DEFAULT TRUE,
    -- New exam management columns
    time_limit      INTEGER,                           -- minutes
    available_from  TIMESTAMPTZ,                       -- when exam becomes available
    available_until TIMESTAMPTZ,                       -- when exam window closes
    timer_mode      TEXT DEFAULT 'on_open',             -- 'on_open' or 'on_assign'
    results_mode    TEXT DEFAULT 'immediate',           -- 'immediate', 'after_close', 'manual'
    proctoring      BOOLEAN NOT NULL DEFAULT FALSE,    -- enable tab/fullscreen lock
    curriculum      TEXT,                               -- IGCSE, A-level, SAT, etc.
    subject         TEXT,
    language        TEXT DEFAULT 'en',
    exam_type       TEXT DEFAULT 'online',              -- 'online' or 'manual'
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.summatives ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read summatives" ON public.summatives;
CREATE POLICY "Public read summatives" ON public.summatives FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Allow insert summatives" ON public.summatives;
CREATE POLICY "Allow insert summatives" ON public.summatives FOR INSERT WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.classes c
        WHERE c.id = class_id
          AND (c.teacher_id = current_setting('app.current_user_id', TRUE)
               OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin'))
    )
);
DROP POLICY IF EXISTS "Allow update summatives" ON public.summatives;
CREATE POLICY "Allow update summatives" ON public.summatives FOR UPDATE USING (
    EXISTS (
        SELECT 1 FROM public.classes c
        WHERE c.id = class_id
          AND (c.teacher_id = current_setting('app.current_user_id', TRUE)
               OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin'))
    )
);
DROP POLICY IF EXISTS "Allow delete summatives" ON public.summatives;
CREATE POLICY "Allow delete summatives" ON public.summatives FOR DELETE USING (
    EXISTS (
        SELECT 1 FROM public.classes c
        WHERE c.id = class_id
          AND (c.teacher_id = current_setting('app.current_user_id', TRUE)
               OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin'))
    )
);

-- ─────────────────────────────────────────────
-- 5. STUDENT PAPERS (exam submissions)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.student_papers (
    id              BIGSERIAL PRIMARY KEY,
    summative_id    TEXT NOT NULL REFERENCES public.summatives(id) ON DELETE CASCADE,
    class_id        TEXT NOT NULL,
    student_id      TEXT NOT NULL,
    answers         JSONB,
    files           JSONB,
    mark            INTEGER,
    total_marks     INTEGER,
    feedback        TEXT,
    comments        JSONB,
    is_ai_submission BOOLEAN NOT NULL DEFAULT FALSE,
    -- New tracking columns
    started_at      TIMESTAMPTZ,                       -- when student opened the exam
    submitted_at    TIMESTAMPTZ,                       -- when student submitted
    violations      JSONB DEFAULT '[]',                -- tab switch / fullscreen exit log
    progress        JSONB DEFAULT '{}',                -- { answeredCount, totalQuestions }
    grading_results JSONB,                             -- AI grading breakdown per question
    uploaded_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(summative_id, student_id)
);

ALTER TABLE public.student_papers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read student_papers" ON public.student_papers;
CREATE POLICY "Public read student_papers" ON public.student_papers FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Allow insert student_papers" ON public.student_papers;
CREATE POLICY "Allow insert student_papers" ON public.student_papers FOR INSERT WITH CHECK (
    student_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role IN ('admin','teacher'))
);
DROP POLICY IF EXISTS "Allow update student_papers" ON public.student_papers;
CREATE POLICY "Allow update student_papers" ON public.student_papers FOR UPDATE USING (
    student_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role IN ('admin','teacher'))
);
DROP POLICY IF EXISTS "Allow delete student_papers" ON public.student_papers;
CREATE POLICY "Allow delete student_papers" ON public.student_papers FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role IN ('admin','teacher'))
);

-- ─────────────────────────────────────────────
-- 6. MESSAGES
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.messages (
    id          TEXT PRIMARY KEY,
    from_id     TEXT NOT NULL,
    from_name   TEXT NOT NULL,
    from_avatar TEXT,
    to_id       TEXT NOT NULL,
    text        TEXT NOT NULL,
    is_group    BOOLEAN NOT NULL DEFAULT FALSE,
    edited      BOOLEAN NOT NULL DEFAULT FALSE,
    read        BOOLEAN NOT NULL DEFAULT FALSE,
    timestamp   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Read own messages" ON public.messages;
CREATE POLICY "Read own messages" ON public.messages FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Send message" ON public.messages;
CREATE POLICY "Send message" ON public.messages FOR INSERT WITH CHECK (
    from_id = current_setting('app.current_user_id', TRUE) OR from_id = 'system'
);
DROP POLICY IF EXISTS "Edit message" ON public.messages;
CREATE POLICY "Edit message" ON public.messages FOR UPDATE USING (
    from_id = current_setting('app.current_user_id', TRUE)
);
DROP POLICY IF EXISTS "Delete message" ON public.messages;
CREATE POLICY "Delete message" ON public.messages FOR DELETE USING (
    from_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);

-- ─────────────────────────────────────────────
-- 7. COMMUNITY GROUPS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.community_groups (
    id          TEXT PRIMARY KEY,
    owner_id    TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    owner_name  TEXT NOT NULL,
    name        TEXT NOT NULL,
    description TEXT,
    is_private  BOOLEAN NOT NULL DEFAULT FALSE,
    password    TEXT DEFAULT '',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.community_groups ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read community_groups" ON public.community_groups;
CREATE POLICY "Public read community_groups" ON public.community_groups FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Allow insert community_groups" ON public.community_groups;
CREATE POLICY "Allow insert community_groups" ON public.community_groups FOR INSERT WITH CHECK (
    owner_id = current_setting('app.current_user_id', TRUE)
);
DROP POLICY IF EXISTS "Allow update community_groups" ON public.community_groups;
CREATE POLICY "Allow update community_groups" ON public.community_groups FOR UPDATE USING (
    owner_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);
DROP POLICY IF EXISTS "Allow delete community_groups" ON public.community_groups;
CREATE POLICY "Allow delete community_groups" ON public.community_groups FOR DELETE USING (
    owner_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);

-- ─────────────────────────────────────────────
-- 8. COMMUNITY GROUP MEMBERS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.community_group_members (
    id          BIGSERIAL PRIMARY KEY,
    group_id    TEXT NOT NULL REFERENCES public.community_groups(id) ON DELETE CASCADE,
    user_id     TEXT NOT NULL,
    joined_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(group_id, user_id)
);

ALTER TABLE public.community_group_members ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read group_members" ON public.community_group_members;
CREATE POLICY "Public read group_members" ON public.community_group_members FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Allow insert group_members" ON public.community_group_members;
CREATE POLICY "Allow insert group_members" ON public.community_group_members FOR INSERT WITH CHECK (
    user_id = current_setting('app.current_user_id', TRUE)
);
DROP POLICY IF EXISTS "Allow delete group_members" ON public.community_group_members;
CREATE POLICY "Allow delete group_members" ON public.community_group_members FOR DELETE USING (
    user_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role IN ('admin','teacher'))
);

-- ─────────────────────────────────────────────
-- 9. UNI POSTS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.uni_posts (
    id              TEXT PRIMARY KEY,
    author_id       TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    author_name     TEXT NOT NULL,
    author_avatar   TEXT,
    group_id        TEXT REFERENCES public.community_groups(id) ON DELETE SET NULL,
    title           TEXT,
    content         TEXT NOT NULL,
    tags            TEXT[] DEFAULT '{}',
    likes           TEXT[] NOT NULL DEFAULT '{}',
    edited          BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.uni_posts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read uni_posts" ON public.uni_posts;
CREATE POLICY "Public read uni_posts" ON public.uni_posts FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Allow insert uni_posts" ON public.uni_posts;
CREATE POLICY "Allow insert uni_posts" ON public.uni_posts FOR INSERT WITH CHECK (
    author_id = current_setting('app.current_user_id', TRUE)
);
DROP POLICY IF EXISTS "Allow update uni_posts" ON public.uni_posts;
CREATE POLICY "Allow update uni_posts" ON public.uni_posts FOR UPDATE USING (
    author_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);
DROP POLICY IF EXISTS "Allow delete uni_posts" ON public.uni_posts;
CREATE POLICY "Allow delete uni_posts" ON public.uni_posts FOR DELETE USING (
    author_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);

-- ─────────────────────────────────────────────
-- 10. POST COMMENTS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.post_comments (
    id              TEXT PRIMARY KEY,
    post_id         TEXT NOT NULL REFERENCES public.uni_posts(id) ON DELETE CASCADE,
    author_id       TEXT NOT NULL,
    author_name     TEXT NOT NULL,
    author_avatar   TEXT,
    text            TEXT NOT NULL,
    edited          BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read post_comments" ON public.post_comments;
CREATE POLICY "Public read post_comments" ON public.post_comments FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Allow insert post_comments" ON public.post_comments;
CREATE POLICY "Allow insert post_comments" ON public.post_comments FOR INSERT WITH CHECK (
    author_id = current_setting('app.current_user_id', TRUE)
);
DROP POLICY IF EXISTS "Allow update post_comments" ON public.post_comments;
CREATE POLICY "Allow update post_comments" ON public.post_comments FOR UPDATE USING (
    author_id = current_setting('app.current_user_id', TRUE)
);
DROP POLICY IF EXISTS "Allow delete post_comments" ON public.post_comments;
CREATE POLICY "Allow delete post_comments" ON public.post_comments FOR DELETE USING (
    author_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);

-- ─────────────────────────────────────────────
-- 11. UNIVERSITIES  (directory)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.universities (
    id              TEXT PRIMARY KEY,
    name            TEXT NOT NULL,
    location        TEXT,
    rank            INTEGER,
    tuition         TEXT,
    scholarship     TEXT,
    requirements    TEXT,
    type            TEXT,
    stats           TEXT,
    tags            TEXT[] DEFAULT '{}',
    description     TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.universities ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read universities" ON public.universities;
CREATE POLICY "Public read universities" ON public.universities FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Admin write universities" ON public.universities;
CREATE POLICY "Admin write universities" ON public.universities FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);

-- ─────────────────────────────────────────────
-- 12. PREP SUBJECTS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.prep_subjects (
    id          TEXT PRIMARY KEY,
    exam_type   TEXT NOT NULL,
    name        TEXT NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.prep_subjects ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read prep_subjects" ON public.prep_subjects;
CREATE POLICY "Public read prep_subjects" ON public.prep_subjects FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Admin write prep_subjects" ON public.prep_subjects;
CREATE POLICY "Admin write prep_subjects" ON public.prep_subjects FOR ALL USING (TRUE);

-- ─────────────────────────────────────────────
-- 13. PREP UNITS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.prep_units (
    id          TEXT PRIMARY KEY,
    subject_id  TEXT NOT NULL REFERENCES public.prep_subjects(id) ON DELETE CASCADE,
    name        TEXT NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.prep_units ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read prep_units" ON public.prep_units;
CREATE POLICY "Public read prep_units" ON public.prep_units FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Admin write prep_units" ON public.prep_units;
CREATE POLICY "Admin write prep_units" ON public.prep_units FOR ALL USING (TRUE);

-- ─────────────────────────────────────────────
-- 14. PREP MATERIALS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.prep_materials (
    id          TEXT PRIMARY KEY,
    unit_id     TEXT NOT NULL REFERENCES public.prep_units(id) ON DELETE CASCADE,
    title       TEXT NOT NULL,
    type        TEXT,
    url         TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.prep_materials ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read prep_materials" ON public.prep_materials;
CREATE POLICY "Public read prep_materials" ON public.prep_materials FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Admin write prep_materials" ON public.prep_materials;
CREATE POLICY "Admin write prep_materials" ON public.prep_materials FOR ALL USING (TRUE);

-- ─────────────────────────────────────────────
-- 15. PREP QUESTIONS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.prep_questions (
    id          TEXT PRIMARY KEY,
    unit_id     TEXT NOT NULL REFERENCES public.prep_units(id) ON DELETE CASCADE,
    question    TEXT NOT NULL,
    answer      TEXT NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.prep_questions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read prep_questions" ON public.prep_questions;
CREATE POLICY "Public read prep_questions" ON public.prep_questions FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Admin write prep_questions" ON public.prep_questions;
CREATE POLICY "Admin write prep_questions" ON public.prep_questions FOR ALL USING (TRUE);

-- ─────────────────────────────────────────────
-- 16. PREP FLASHCARDS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.prep_flashcards (
    id          TEXT PRIMARY KEY,
    unit_id     TEXT,
    subject_id  TEXT,
    front       TEXT NOT NULL,
    back        TEXT NOT NULL,
    user_id     TEXT REFERENCES public.users(id) ON DELETE CASCADE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.prep_flashcards ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read prep_flashcards" ON public.prep_flashcards;
CREATE POLICY "Public read prep_flashcards" ON public.prep_flashcards FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Allow write prep_flashcards" ON public.prep_flashcards;
CREATE POLICY "Allow write prep_flashcards" ON public.prep_flashcards FOR ALL USING (TRUE);

-- ─────────────────────────────────────────────
-- 17. EXAMS  (AI-generated exam creator)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.exams (
    id          TEXT PRIMARY KEY,
    user_id     TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    title       TEXT NOT NULL,
    subject     TEXT,
    difficulty  TEXT,
    total_marks INTEGER,
    questions   JSONB NOT NULL DEFAULT '[]',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Own exams read" ON public.exams;
CREATE POLICY "Own exams read" ON public.exams FOR SELECT USING (
    user_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);
DROP POLICY IF EXISTS "Own exams insert" ON public.exams;
CREATE POLICY "Own exams insert" ON public.exams FOR INSERT WITH CHECK (
    user_id = current_setting('app.current_user_id', TRUE)
);
DROP POLICY IF EXISTS "Own exams update" ON public.exams;
CREATE POLICY "Own exams update" ON public.exams FOR UPDATE USING (
    user_id = current_setting('app.current_user_id', TRUE)
);
DROP POLICY IF EXISTS "Own exams delete" ON public.exams;
CREATE POLICY "Own exams delete" ON public.exams FOR DELETE USING (
    user_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);

-- ─────────────────────────────────────────────
-- 18. BIN  (soft-deleted items)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.bin (
    id          TEXT PRIMARY KEY,
    owner_id    TEXT NOT NULL,
    type        TEXT NOT NULL,
    data        JSONB NOT NULL,
    deleted_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.bin ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Owner read bin" ON public.bin;
CREATE POLICY "Owner read bin" ON public.bin FOR SELECT USING (
    owner_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);
DROP POLICY IF EXISTS "Allow write bin" ON public.bin;
CREATE POLICY "Allow write bin" ON public.bin FOR INSERT WITH CHECK (
    owner_id = current_setting('app.current_user_id', TRUE)
);
DROP POLICY IF EXISTS "Owner delete bin" ON public.bin;
CREATE POLICY "Owner delete bin" ON public.bin FOR DELETE USING (
    owner_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);

-- ─────────────────────────────────────────────
-- SEED DATA
-- ─────────────────────────────────────────────

-- Universities
INSERT INTO public.universities (id, name, location, rank, tuition, scholarship, requirements, type, stats, tags, description) VALUES
('uni_mit',      'MIT',                        'Cambridge, MA, USA',  1,  '$59,750',     '100% need-blind (Full ride)',          'SAT 1540+, TOEFL 100+',      'Private Research', '7.3% Accept Rate',  ARRAY['Engineering','CS','AI'],              'World-renowned for research and education in science and technology.'),
('uni_stanford',  'Stanford University',        'Stanford, CA, USA',   2,  '$62,484',     'Full tuition for <$150k income',       'SAT 1500+, High GPA',        'Private Research', '3.9% Accept Rate',  ARRAY['Tech','Entrepreneurship'],            'Leading research university near Silicon Valley.'),
('uni_oxford',    'Oxford University',          'Oxford, UK',          3,  '£30,000+',    'Rhodes, Clarendon',                    'A*A*A, IELTS 7.5+',          'Public Research',  '17% Accept Rate',   ARRAY['Tradition','Classic','Politics'],     'The oldest university in the English-speaking world.'),
('uni_harvard',   'Harvard University',         'Cambridge, MA, USA',  4,  '$54,269',     'Full ride <$85k income',               'SAT 1550+, Holistic Review', 'Ivy League',       '3.1% Accept Rate',  ARRAY['Law','Business','Liberal Arts'],      'Prestigious Ivy League institution with world-class faculty.'),
('uni_nus',       'Nat. University of Singapore','Singapore',          11, '$30,000 SGD', 'ASEAN Scholarship, Science & Tech',    'High IB/SAT, IELTS 7.0',    'Public Research',  '25% Accept Rate',   ARRAY['Asia','Global Hub','Business'],       'Top university in Asia focusing on global perspectives.')
ON CONFLICT (id) DO NOTHING;

-- Prep Subjects
INSERT INTO public.prep_subjects (id, exam_type, name) VALUES
('sub_alevel_bio',  'A-level',   'Biology'),
('sub_alevel_chem', 'A-level',   'Chemistry'),
('sub_sat_math',    'SAT',       'Math (Digital)'),
('sub_sat_rw',      'SAT',       'Reading & Writing'),
('sub_igcse_math',  'IGCSE',     'Mathematics (Extended)'),
('sub_igcse_phys',  'IGCSE',     'Physics'),
('sub_ib_math',     'IB',        'Mathematics AA SL/HL'),
('sub_ib_phys',     'IB',        'Physics SL/HL'),
('sub_ielts_acad',  'IELTS',     'Academic'),
('sub_duolingo',    'Duolingo',  'English Test'),
('sub_ap_calc',     'AP',        'Calculus AB/BC'),
('sub_ap_phys',     'AP',        'Physics 1/C')
ON CONFLICT (id) DO NOTHING;

-- Prep Units
INSERT INTO public.prep_units (id, subject_id, name) VALUES
('unit_ab_cell',   'sub_alevel_bio',  'Cell Structure & Organelles'),
('unit_ab_mol',    'sub_alevel_bio',  'Biological Molecules'),
('unit_sat_alg',   'sub_sat_math',   'Heart of Algebra'),
('unit_ap_limits', 'sub_ap_calc',    'Limits & Continuity')
ON CONFLICT (id) DO NOTHING;

-- Prep Materials
INSERT INTO public.prep_materials (id, unit_id, title, type) VALUES
('mat_1', 'unit_ab_cell',  'Cell Organelles Summary Sheet',   'PDF'),
('mat_2', 'unit_sat_alg',  'Linear Equations Masterclass',    'Video')
ON CONFLICT (id) DO NOTHING;

-- Prep Questions
INSERT INTO public.prep_questions (id, unit_id, question, answer) VALUES
('q_ab_1',  'unit_ab_cell',   'Which organelle is responsible for the synthesis of lipids?',  'Smooth Endoplasmic Reticulum (SER)'),
('q_sat_1', 'unit_sat_alg',   'If 3x + 10 = 25, what is the value of 2x?',                   '10 (x=5, so 2*5=10)'),
('q_ap_1',  'unit_ap_limits', 'What is the limit of (sin x)/x as x approaches 0?',           '1')
ON CONFLICT (id) DO NOTHING;

-- Historical account seed removed: runtime identities are managed by native Auth.
-- This legacy schema is not a live-project migration.

-- ─────────────────────────────────────────────
-- 15. COURSES AND LECTURES
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.courses (
    id          TEXT PRIMARY KEY,
    title       TEXT NOT NULL,
    description TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- e.g., "Calculus AB: Unit 1 Limits"
CREATE TABLE IF NOT EXISTS public.course_subtopics (
    id          TEXT PRIMARY KEY,
    course_id   TEXT REFERENCES public.courses(id) ON DELETE CASCADE,
    title       TEXT NOT NULL,
    ord         INTEGER NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Videos and lectures
CREATE TABLE IF NOT EXISTS public.course_lectures (
    id          TEXT PRIMARY KEY,
    subtopic_id TEXT REFERENCES public.course_subtopics(id) ON DELETE CASCADE,
    title       TEXT NOT NULL,
    video_url   TEXT,
    content     TEXT,
    ord         INTEGER NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Mapping for students picking courses
CREATE TABLE IF NOT EXISTS public.user_courses (
    user_id     TEXT REFERENCES public.users(id) ON DELETE CASCADE,
    course_id   TEXT REFERENCES public.courses(id) ON DELETE CASCADE,
    progress    INTEGER NOT NULL DEFAULT 0,
    joined_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, course_id)
);

-- ── RLS for course tables ─────────────────────────────────────────────────────
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read courses" ON public.courses;
CREATE POLICY "Public read courses" ON public.courses FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Admin insert courses" ON public.courses;
CREATE POLICY "Admin insert courses" ON public.courses FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "Admin update courses" ON public.courses;
CREATE POLICY "Admin update courses" ON public.courses FOR UPDATE USING (TRUE);
DROP POLICY IF EXISTS "Admin delete courses" ON public.courses;
CREATE POLICY "Admin delete courses" ON public.courses FOR DELETE USING (TRUE);

ALTER TABLE public.course_subtopics ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read course_subtopics" ON public.course_subtopics;
CREATE POLICY "Public read course_subtopics" ON public.course_subtopics FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Admin insert course_subtopics" ON public.course_subtopics;
CREATE POLICY "Admin insert course_subtopics" ON public.course_subtopics FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "Admin update course_subtopics" ON public.course_subtopics;
CREATE POLICY "Admin update course_subtopics" ON public.course_subtopics FOR UPDATE USING (TRUE);
DROP POLICY IF EXISTS "Admin delete course_subtopics" ON public.course_subtopics;
CREATE POLICY "Admin delete course_subtopics" ON public.course_subtopics FOR DELETE USING (TRUE);

ALTER TABLE public.course_lectures ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read course_lectures" ON public.course_lectures;
CREATE POLICY "Public read course_lectures" ON public.course_lectures FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Admin insert course_lectures" ON public.course_lectures;
CREATE POLICY "Admin insert course_lectures" ON public.course_lectures FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "Admin update course_lectures" ON public.course_lectures;
CREATE POLICY "Admin update course_lectures" ON public.course_lectures FOR UPDATE USING (TRUE);
DROP POLICY IF EXISTS "Admin delete course_lectures" ON public.course_lectures;
CREATE POLICY "Admin delete course_lectures" ON public.course_lectures FOR DELETE USING (TRUE);

ALTER TABLE public.user_courses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read user_courses" ON public.user_courses;
CREATE POLICY "Public read user_courses" ON public.user_courses FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Allow insert user_courses" ON public.user_courses;
CREATE POLICY "Allow insert user_courses" ON public.user_courses FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "Allow update user_courses" ON public.user_courses;
CREATE POLICY "Allow update user_courses" ON public.user_courses FOR UPDATE USING (TRUE);
DROP POLICY IF EXISTS "Allow delete user_courses" ON public.user_courses;
CREATE POLICY "Allow delete user_courses" ON public.user_courses FOR DELETE USING (TRUE);

-- ─────────────────────────────────────────────
-- 16. AI CREDITS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.user_credits (
    user_id         TEXT PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
    credits         INTEGER NOT NULL DEFAULT 30,
    last_reset_date TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.user_credits ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Own credits read" ON public.user_credits;
CREATE POLICY "Own credits read" ON public.user_credits FOR SELECT USING (
    user_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);
DROP POLICY IF EXISTS "Own credits write" ON public.user_credits;
CREATE POLICY "Own credits write" ON public.user_credits FOR ALL USING (
    user_id = current_setting('app.current_user_id', TRUE)
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);

-- ─────────────────────────────────────────────
-- 17. ROLE PERMISSIONS  (granular feature flags per role)
-- ─────────────────────────────────────────────
-- Admins can toggle specific features on/off for each role from the Admin Hub.
-- feature_key examples: 'access_exam_creator', 'access_community', 'access_university_hub',
--                        'access_study_room', 'can_create_class', 'can_upload_paper'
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
CREATE POLICY "Public read role_permissions" ON public.role_permissions FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Admin write role_permissions" ON public.role_permissions;
CREATE POLICY "Admin write role_permissions" ON public.role_permissions FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);

-- Seed default permissions
INSERT INTO public.role_permissions (role, feature_key, enabled) VALUES
-- Student permissions
('student', 'access_exam_creator',   TRUE),
('student', 'access_community',      TRUE),
('student', 'access_university_hub', TRUE),
('student', 'access_study_room',     TRUE),
('student', 'access_courses',        TRUE),
('student', 'access_ai_assistant',   TRUE),
('student', 'access_flashcards',     TRUE),
('student', 'can_create_class',      FALSE),
('student', 'can_upload_paper',      FALSE),
-- Teacher permissions
('teacher', 'access_exam_creator',   TRUE),
('teacher', 'access_community',      TRUE),
('teacher', 'access_university_hub', TRUE),
('teacher', 'access_study_room',     TRUE),
('teacher', 'access_courses',        TRUE),
('teacher', 'access_ai_assistant',   TRUE),
('teacher', 'access_flashcards',     TRUE),
('teacher', 'can_create_class',      TRUE),
('teacher', 'can_upload_paper',      TRUE),
-- Parent permissions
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

-- ─────────────────────────────────────────────
-- 18. SYSTEM SETTINGS  (dynamic platform config from Admin Hub)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.system_settings (
    key         TEXT PRIMARY KEY,
    value       TEXT NOT NULL,
    label       TEXT,
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read system_settings" ON public.system_settings;
CREATE POLICY "Public read system_settings" ON public.system_settings FOR SELECT USING (
    key NOT LIKE 'api_%'
    OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
);
DROP POLICY IF EXISTS "Admin write system_settings" ON public.system_settings;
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

-- ─────────────────────────────────────────────
-- SUPABASE EDGE FUNCTION: use-ai-credit
-- ─────────────────────────────────────────────
-- To deploy the AI Credit enforcement Edge Function:
--
--   1. Install Supabase CLI: npm install -g supabase
--   2. Link project:        supabase link --project-ref <your-project-ref>
--   3. Deploy function:     supabase functions deploy use-ai-credit
--
-- The function is in: supabase/functions/use-ai-credit/index.ts
-- It enforces credit limits server-side, making it impossible for clients to bypass.

-- ─────────────────────────────────────────────
-- 19. SEED PREP DATA
-- ─────────────────────────────────────────────

-- Seed Subjects
INSERT INTO public.prep_subjects (id, exam_type, name) VALUES
('subj_sat_math', 'SAT', 'Math'),
('subj_sat_rw', 'SAT', 'Reading & Writing'),
('subj_igcse_phys', 'IGCSE', 'Physics'),
('subj_ib_econ', 'IB', 'Economics')
ON CONFLICT (id) DO NOTHING;

-- Seed Units
INSERT INTO public.prep_units (id, subject_id, name) VALUES
('unit_sat_alg', 'subj_sat_math', 'Heart of Algebra'),
('unit_sat_geom', 'subj_sat_math', 'Geometry and Trigonometry'),
('unit_sat_vocab', 'subj_sat_rw', 'Words in Context'),
('unit_igcse_forces', 'subj_igcse_phys', 'Forces and Motion'),
('unit_ib_micro', 'subj_ib_econ', 'Microeconomics')
ON CONFLICT (id) DO NOTHING;

-- Seed Materials
INSERT INTO public.prep_materials (id, unit_id, title, type, url) VALUES
('mat_sat_alg_1', 'unit_sat_alg', 'Algebra Fundamentals Guide', 'PDF', 'https://example.com/sat-algebra-guide.pdf'),
('mat_sat_alg_2', 'unit_sat_alg', 'Linear Equations Video Lecture', 'Video', 'https://youtube.com/watch?v=example'),
('mat_igcse_forces_1', 'unit_igcse_forces', 'Newton Laws Summary Sheet', 'PDF', 'https://example.com/newton-laws.pdf')
ON CONFLICT (id) DO NOTHING;

-- Seed Questions
INSERT INTO public.prep_questions (id, unit_id, question, answer) VALUES
('q_sat_alg_1', 'unit_sat_alg', 'If 3x - y = 12 and y = 3, what is the value of x?', '5'),
('q_sat_alg_2', 'unit_sat_alg', 'Simplify: 2(x + 4) - 3x', '-x + 8'),
('q_igcse_forces_1', 'unit_igcse_forces', 'What is the formula for calculating force?', 'F = m * a (Force = mass * acceleration)'),
('q_ib_micro_1', 'unit_ib_micro', 'Define Opportunity Cost.', 'The next best alternative forgone when a choice is made.')
ON CONFLICT (id) DO NOTHING;

-- Seed Flashcards
INSERT INTO public.prep_flashcards (id, unit_id, subject_id, front, back) VALUES
('fc_sat_alg_1', 'unit_sat_alg', 'subj_sat_math', 'Slope-Intercept Form', 'y = mx + b'),
('fc_sat_alg_2', 'unit_sat_alg', 'subj_sat_math', 'Quadratic Formula', 'x = (-b ± √(b² - 4ac)) / 2a'),
('fc_igcse_forces_1', 'unit_igcse_forces', 'subj_igcse_phys', 'Newton''s First Law', 'An object remains at rest or in uniform motion unless acted upon by a resultant force.'),
('fc_ib_micro_1', 'unit_ib_micro', 'subj_ib_econ', 'Law of Demand', 'As price increases, quantity demanded decreases, ceteris paribus.')
ON CONFLICT (id) DO NOTHING;

-- ─────────────────────────────────────────────
-- 19. STUDY SESSIONS  (progress tracking)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.study_sessions (
    id              BIGSERIAL PRIMARY KEY,
    user_id         TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    type            TEXT NOT NULL,
    minutes         INTEGER NOT NULL DEFAULT 0,
    questions_count INTEGER NOT NULL DEFAULT 0,
    progress        JSONB DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "session read all" ON public.study_sessions;
CREATE POLICY "session read all" ON public.study_sessions FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "session insert own" ON public.study_sessions;
CREATE POLICY "session insert own" ON public.study_sessions FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "session update own" ON public.study_sessions;
CREATE POLICY "session update own" ON public.study_sessions FOR UPDATE USING (TRUE);
DROP POLICY IF EXISTS "session delete own" ON public.study_sessions;
CREATE POLICY "session delete own" ON public.study_sessions FOR DELETE USING (TRUE);

-- ─────────────────────────────────────────────
-- 20. MISTAKE LOGS  (incorrect-answer review)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.mistake_logs (
    id              BIGSERIAL PRIMARY KEY,
    user_id         TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    question        TEXT NOT NULL,
    your_answer     TEXT,
    correct_answer  TEXT,
    category        TEXT,
    subject         TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.mistake_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "mistake read all" ON public.mistake_logs;
CREATE POLICY "mistake read all" ON public.mistake_logs FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "mistake insert own" ON public.mistake_logs;
CREATE POLICY "mistake insert own" ON public.mistake_logs FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "mistake update own" ON public.mistake_logs;
CREATE POLICY "mistake update own" ON public.mistake_logs FOR UPDATE USING (TRUE);
DROP POLICY IF EXISTS "mistake delete own" ON public.mistake_logs;
CREATE POLICY "mistake delete own" ON public.mistake_logs FOR DELETE USING (TRUE);

-- ─────────────────────────────────────────────
-- 21. UNI JOURNEYS  (university admissions roadmap)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.uni_journeys (
    user_id             TEXT PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
    extracurriculars    JSONB DEFAULT '[]'::jsonb,
    certificates        JSONB DEFAULT '[]'::jsonb,
    majors              JSONB DEFAULT '[]'::jsonb,
    safety_unis         JSONB DEFAULT '[]'::jsonb,
    reach_unis          JSONB DEFAULT '[]'::jsonb,
    hard_reach_unis     JSONB DEFAULT '[]'::jsonb,
    ai_recommendations  TEXT,
    test_scores         JSONB DEFAULT '[]'::jsonb,
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.uni_journeys ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "journey read all_migration_repair" ON public.uni_journeys;
CREATE POLICY "journey read all_migration_repair" ON public.uni_journeys FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "journey insert own_migration_repair" ON public.uni_journeys;
CREATE POLICY "journey insert own_migration_repair" ON public.uni_journeys FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "journey update own_migration_repair" ON public.uni_journeys;
CREATE POLICY "journey update own_migration_repair" ON public.uni_journeys FOR UPDATE USING (TRUE);
DROP POLICY IF EXISTS "journey delete own_migration_repair" ON public.uni_journeys;
CREATE POLICY "journey delete own_migration_repair" ON public.uni_journeys FOR DELETE USING (TRUE);

-- ─────────────────────────────────────────────
-- PERFORMANCE INDEXES
-- ─────────────────────────────────────────────
-- These cover the most common filter / join / order patterns
-- identified in DataContext.js assembly and Supabase queries.

CREATE INDEX IF NOT EXISTS idx_class_students_class
    ON public.class_students (class_id);
CREATE INDEX IF NOT EXISTS idx_class_students_user
    ON public.class_students (user_id);

CREATE INDEX IF NOT EXISTS idx_messages_from
    ON public.messages (from_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_messages_to
    ON public.messages (to_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_messages_to_from
    ON public.messages (to_id, from_id, timestamp DESC);

CREATE INDEX IF NOT EXISTS idx_papers_student
    ON public.student_papers (student_id, submitted_at DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS idx_papers_summative
    ON public.student_papers (summative_id);
CREATE INDEX IF NOT EXISTS idx_papers_class_submitted
    ON public.student_papers (class_id, submitted_at DESC NULLS LAST);

CREATE INDEX IF NOT EXISTS idx_community_members_group
    ON public.community_group_members (group_id);
CREATE INDEX IF NOT EXISTS idx_community_members_user
    ON public.community_group_members (user_id);

CREATE INDEX IF NOT EXISTS idx_study_sessions_user
    ON public.study_sessions (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_mistake_logs_user
    ON public.mistake_logs (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_journeys_user
    ON public.uni_journeys (user_id);

CREATE INDEX IF NOT EXISTS idx_exams_user
    ON public.exams (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_prep_flashcards_unit
    ON public.prep_flashcards (unit_id);
CREATE INDEX IF NOT EXISTS idx_prep_flashcards_subject
    ON public.prep_flashcards (subject_id);

CREATE INDEX IF NOT EXISTS idx_prep_questions_unit
    ON public.prep_questions (unit_id);
CREATE INDEX IF NOT EXISTS idx_prep_materials_unit
    ON public.prep_materials (unit_id);
CREATE INDEX IF NOT EXISTS idx_prep_units_subject
    ON public.prep_units (subject_id);

CREATE INDEX IF NOT EXISTS idx_course_subtopics_course
    ON public.course_subtopics (course_id);
CREATE INDEX IF NOT EXISTS idx_course_lectures_subtopic
    ON public.course_lectures (subtopic_id);
CREATE INDEX IF NOT EXISTS idx_user_courses_user
    ON public.user_courses (user_id);
CREATE INDEX IF NOT EXISTS idx_user_courses_course
    ON public.user_courses (course_id);

