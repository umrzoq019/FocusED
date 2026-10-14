-- ============================================================================
-- FocusED: Create Notes Table for Cross-Device Cloud Sync
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.user_notes (
    id          TEXT PRIMARY KEY,
    user_id     TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    title       TEXT NOT NULL DEFAULT 'Untitled Note',
    content     TEXT NOT NULL DEFAULT '',
    subject     TEXT DEFAULT '',
    date        TEXT,
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.user_notes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own notes" ON public.user_notes;
CREATE POLICY "Users can read own notes"
    ON public.user_notes FOR SELECT
    USING (
        user_id = current_setting('app.current_user_id', TRUE)
        OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = current_setting('app.current_user_id', TRUE) AND u.role = 'admin')
    );

DROP POLICY IF EXISTS "Users can insert own notes" ON public.user_notes;
CREATE POLICY "Users can insert own notes"
    ON public.user_notes FOR INSERT
    WITH CHECK (user_id = current_setting('app.current_user_id', TRUE));

DROP POLICY IF EXISTS "Users can update own notes" ON public.user_notes;
CREATE POLICY "Users can update own notes"
    ON public.user_notes FOR UPDATE
    USING (user_id = current_setting('app.current_user_id', TRUE));

DROP POLICY IF EXISTS "Users can delete own notes" ON public.user_notes;
CREATE POLICY "Users can delete own notes"
    ON public.user_notes FOR DELETE
    USING (user_id = current_setting('app.current_user_id', TRUE));

CREATE INDEX IF NOT EXISTS idx_user_notes_user ON public.user_notes(user_id);
