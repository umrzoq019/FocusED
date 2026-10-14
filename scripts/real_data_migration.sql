-- ============================================================
-- Migration: Study Sessions + Mistake Logs
-- ============================================================
-- This table/shape is now DEFINED in supabase_schema.sql (tables 19-20)
-- with `current_setting('app.current_user_id', TRUE)` RLS.
-- Run scripts/full_safe_migration.sql instead of this file.
-- ============================================================

ALTER TABLE public.study_sessions DISABLE TRIGGER ALL;
ALTER TABLE public.mistake_logs DISABLE TRIGGER ALL;

-- Drop any auth.uid()-based policies left over from earlier migrations
DROP POLICY IF EXISTS "Users can read their own study_sessions" ON public.study_sessions;
DROP POLICY IF EXISTS "Users can insert their own study_sessions" ON public.study_sessions;
DROP POLICY IF EXISTS "Users can read their own mistake_logs" ON public.mistake_logs;
DROP POLICY IF EXISTS "Users can insert their own mistake_logs" ON public.mistake_logs;

ALTER TABLE public.study_sessions ENABLE TRIGGER ALL;
ALTER TABLE public.mistake_logs ENABLE TRIGGER ALL;

COMMENT ON TABLE public.study_sessions IS 'Tracks actual study time and activity per user';
COMMENT ON TABLE public.mistake_logs IS 'Stores specific incorrect answers for review and score improvement';
