-- ============================================================
-- Migration: Admissions & Community Ecosystem Update
-- Run this in Supabase SQL Editor
-- ============================================================

-- 1. Update uni_journeys to support Testing Center
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='uni_journeys' AND column_name='test_scores') THEN
        ALTER TABLE public.uni_journeys ADD COLUMN test_scores JSONB DEFAULT '[]'::jsonb;
    END IF;
END $$;

-- 2. Update uni_posts to support Multi-Reactions
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='uni_posts' AND column_name='reactions') THEN
        ALTER TABLE public.uni_posts ADD COLUMN reactions JSONB DEFAULT '{}'::jsonb;
    END IF;
END $$;

-- 3. Ensure users have global XP/credits for leveling
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='credits') THEN
        ALTER TABLE public.users ADD COLUMN credits INTEGER DEFAULT 0;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='bio') THEN
        ALTER TABLE public.users ADD COLUMN bio TEXT;
    END IF;
END $$;

COMMENT ON COLUMN public.uni_journeys.test_scores IS 'Stores SAT, ACT, IELTS attempts for the admissions roadmap';
COMMENT ON COLUMN public.uni_posts.reactions IS 'Stores emoji reactions (fire, lightbulb, pray) for community engagement';
