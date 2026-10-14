-- Create University Journey Table to track user applications, targets, and progress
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

-- Ensure test_scores column exists (Idempotent schema update)
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='uni_journeys' AND column_name='test_scores') THEN
        ALTER TABLE public.uni_journeys ADD COLUMN test_scores JSONB DEFAULT '[]'::jsonb;
    END IF;
END $$;

-- Enable RLS
ALTER TABLE public.uni_journeys ENABLE ROW LEVEL SECURITY;

-- Policies (Idempotent)
DROP POLICY IF EXISTS "Users can read their own journey" ON public.uni_journeys;
CREATE POLICY "Users can read their own journey" 
ON public.uni_journeys FOR SELECT 
USING (auth.uid()::text = user_id);

DROP POLICY IF EXISTS "Users can insert their own journey" ON public.uni_journeys;
CREATE POLICY "Users can insert their own journey" 
ON public.uni_journeys FOR INSERT 
WITH CHECK (auth.uid()::text = user_id);

DROP POLICY IF EXISTS "Users can update their own journey" ON public.uni_journeys;
CREATE POLICY "Users can update their own journey" 
ON public.uni_journeys FOR UPDATE 
USING (auth.uid()::text = user_id);

DROP POLICY IF EXISTS "Admin read all journeys" ON public.uni_journeys;
CREATE POLICY "Admin read all journeys" 
ON public.uni_journeys FOR SELECT 
USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid()::text AND role = 'admin'));

DROP POLICY IF EXISTS "Admin update all journeys" ON public.uni_journeys;
CREATE POLICY "Admin update all journeys" 
ON public.uni_journeys FOR UPDATE 
USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid()::text AND role = 'admin'));
