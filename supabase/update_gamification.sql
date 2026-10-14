-- ============================================================================
-- FocusED Update: Gamification & Study Plans
-- Adds xp, level, and study_plans to the users table
-- ============================================================================

-- 1. Add XP and Level to users table
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS xp INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS level INTEGER DEFAULT 1,
ADD COLUMN IF NOT EXISTS study_plans JSONB DEFAULT '{}'::jsonb;

-- 2. Ensure RLS policies allow users to read/update their own new columns
-- (Assuming standard RLS policies are in place, the existing ones should cover updates
-- since we just added columns to the existing users table.)

-- Notify successful execution
DO $$ BEGIN
    RAISE NOTICE 'Successfully added xp, level, and study_plans to users table.';
END $$;
