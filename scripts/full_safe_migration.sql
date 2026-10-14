-- ============================================================
-- FocusED — Merged Safe Migration (executable standalone)
-- Use for: study_sessions, mistake_logs, uni_journeys + RLS tightening
-- ============================================================

-- ── study_sessions ─────────────────────────────────────────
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

DROP POLICY IF EXISTS "ss_public_read" ON public.study_sessions;
CREATE POLICY "ss_public_read"
    ON public.study_sessions FOR SELECT
    USING (user_id = current_setting('app.current_user_id', TRUE)
           OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin'));

DROP POLICY IF EXISTS "ss_insert_own" ON public.study_sessions;
CREATE POLICY "ss_insert_own"
    ON public.study_sessions FOR INSERT
    WITH CHECK (user_id = current_setting('app.current_user_id', TRUE));

DROP POLICY IF EXISTS "ss_update_own" ON public.study_sessions;
CREATE POLICY "ss_update_own"
    ON public.study_sessions FOR UPDATE
    USING (user_id = current_setting('app.current_user_id', TRUE)
           OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin'));

DROP POLICY IF EXISTS "ss_delete_own" ON public.study_sessions;
CREATE POLICY "ss_delete_own"
    ON public.study_sessions FOR DELETE
    USING (user_id = current_setting('app.current_user_id', TRUE)
           OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin'));

-- ── mistake_logs ───────────────────────────────────────────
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

DROP POLICY IF EXISTS "ml_public_read" ON public.mistake_logs;
CREATE POLICY "ml_public_read"
    ON public.mistake_logs FOR SELECT
    USING (user_id = current_setting('app.current_user_id', TRUE)
           OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin'));

DROP POLICY IF EXISTS "ml_insert_own" ON public.mistake_logs;
CREATE POLICY "ml_insert_own"
    ON public.mistake_logs FOR INSERT
    WITH CHECK (user_id = current_setting('app.current_user_id', TRUE));

DROP POLICY IF EXISTS "ml_update_own" ON public.mistake_logs;
CREATE POLICY "ml_update_own"
    ON public.mistake_logs FOR UPDATE
    USING (user_id = current_setting('app.current_user_id', TRUE)
           OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin'));

DROP POLICY IF EXISTS "ml_delete_own" ON public.mistake_logs;
CREATE POLICY "ml_delete_own"
    ON public.mistake_logs FOR DELETE
    USING (user_id = current_setting('app.current_user_id', TRUE)
           OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin'));

-- ── uni_journeys ───────────────────────────────────────────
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

-- add test_scores if it was absent from an earlier version
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name='uni_journeys' AND column_name='test_scores'
    ) THEN
        ALTER TABLE public.uni_journeys ADD COLUMN test_scores JSONB DEFAULT '[]'::jsonb;
    END IF;
END $$;

ALTER TABLE public.uni_journeys ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "uj_read_safe" ON public.uni_journeys;
CREATE POLICY "uj_read_safe"
    ON public.uni_journeys FOR SELECT
    USING (user_id = current_setting('app.current_user_id', TRUE)
           OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role IN ('admin','teacher')));

DROP POLICY IF EXISTS "uj_insert_safe" ON public.uni_journeys;
CREATE POLICY "uj_insert_safe"
    ON public.uni_journeys FOR INSERT
    WITH CHECK (user_id = current_setting('app.current_user_id', TRUE));

DROP POLICY IF EXISTS "uj_update_safe" ON public.uni_journeys;
CREATE POLICY "uj_update_safe"
    ON public.uni_journeys FOR UPDATE
    USING (user_id = current_setting('app.current_user_id', TRUE)
           OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin'));

DROP POLICY IF EXISTS "uj_delete_safe" ON public.uni_journeys;
CREATE POLICY "uj_delete_safe"
    ON public.uni_journeys FOR DELETE
    USING (user_id = current_setting('app.current_user_id', TRUE)
           OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin'));

-- ── messages RLS tightened ──────────────────────────────────
DROP POLICY IF EXISTS "msg_edit_owner_safe" ON public.messages;
CREATE POLICY "msg_edit_owner_safe"
    ON public.messages FOR UPDATE
    USING (from_id = current_setting('app.current_user_id', TRUE) OR from_id = 'system');

DROP POLICY IF EXISTS "msg_delete_owner_admin_safe" ON public.messages;
CREATE POLICY "msg_delete_owner_admin_safe"
    ON public.messages FOR DELETE
    USING (
        from_id  = current_setting('app.current_user_id', TRUE)
        OR from_id = 'system'
        OR EXISTS (SELECT 1 FROM public.users u
                   WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
    );

-- ── student_papers SELECT restricted ───────────────────────
DROP POLICY IF EXISTS "sp_read_all_restricted" ON public.student_papers;
CREATE POLICY "sp_read_all_restricted"
    ON public.student_papers FOR SELECT
    USING (
        student_id = current_setting('app.current_user_id', TRUE)
        OR EXISTS (SELECT 1 FROM public.users u
                   WHERE u.id = current_setting('app.current_user_id', TRUE)
                     AND u.role IN ('admin', 'teacher'))
    );
