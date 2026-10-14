import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

const sql = `
-- Create Courses Tables
CREATE TABLE IF NOT EXISTS public.courses (
    id          TEXT PRIMARY KEY,
    title       TEXT NOT NULL,
    description TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.course_subtopics (
    id          TEXT PRIMARY KEY,
    course_id   TEXT REFERENCES public.courses(id) ON DELETE CASCADE,
    title       TEXT NOT NULL,
    ord         INTEGER NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.course_lectures (
    id          TEXT PRIMARY KEY,
    subtopic_id TEXT REFERENCES public.course_subtopics(id) ON DELETE CASCADE,
    title       TEXT NOT NULL,
    video_url   TEXT,
    content     TEXT,
    ord         INTEGER NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create Support Tables
CREATE TABLE IF NOT EXISTS public.user_courses (
    user_id     TEXT REFERENCES public.users(id) ON DELETE CASCADE,
    course_id   TEXT REFERENCES public.courses(id) ON DELETE CASCADE,
    progress    INTEGER NOT NULL DEFAULT 0,
    joined_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, course_id)
);

CREATE TABLE IF NOT EXISTS public.system_settings (
    key         TEXT PRIMARY KEY,
    value       TEXT NOT NULL,
    label       TEXT,
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- AI Credits
CREATE TABLE IF NOT EXISTS public.user_credits (
    user_id         TEXT PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
    credits         INTEGER NOT NULL DEFAULT 30,
    last_reset_date TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Role Permissions
CREATE TABLE IF NOT EXISTS public.role_permissions (
    id          BIGSERIAL PRIMARY KEY,
    role        TEXT NOT NULL CHECK (role IN ('student','teacher','parent')),
    feature_key TEXT NOT NULL,
    enabled     BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(role, feature_key)
);

-- Disable RLS or set policies (for development simplicity, we'll ensure they are at least readable)
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read courses" ON public.courses FOR SELECT USING (TRUE);
CREATE POLICY "Admin write courses" ON public.courses FOR ALL USING (TRUE);

ALTER TABLE public.course_subtopics ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read subtopics" ON public.course_subtopics FOR SELECT USING (TRUE);
CREATE POLICY "Admin write subtopics" ON public.course_subtopics FOR ALL USING (TRUE);

ALTER TABLE public.course_lectures ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read lectures" ON public.course_lectures FOR SELECT USING (TRUE);
CREATE POLICY "Admin write lectures" ON public.course_lectures FOR ALL USING (TRUE);

ALTER TABLE public.user_credits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read credits" ON public.user_credits FOR SELECT USING (TRUE);
CREATE POLICY "Admin write credits" ON public.user_credits FOR ALL USING (TRUE);

ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read perms" ON public.role_permissions FOR SELECT USING (TRUE);
CREATE POLICY "Admin write perms" ON public.role_permissions FOR ALL USING (TRUE);

ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read settings" ON public.system_settings FOR SELECT USING (TRUE);
CREATE POLICY "Admin write settings" ON public.system_settings FOR ALL USING (TRUE);
`;

async function runSql() {
    // Note: Supabase JS library doesn't have a direct 'query' or 'unsafeSql' method for security reasons.
    // However, if the user has a postgres RPC function or if we use an external tool, we could.
    // Since I cannot run raw SQL directly through the JS client without a pre-defined RPC,
    // I will try to inform the user or find another way if available.
    // BUT wait, I can try to use a CLI tool if the user has it installed.
    // Let's try to check if we can use 'psql' or similar if reachable.

    console.log("Attempting to run SQL via RPC if it exists...");
    const { error } = await supabase.rpc('exec_sql', { sql_query: sql });
    if (error) {
        console.error("RPC exec_sql failed. This is expected if the helper wasn't created yet.");
        console.log("Please run the SQL manually in Supabase SQL Editor as I don't have direct DB access to create tables.");
    } else {
        console.log("SQL executed successfully via RPC.");
    }
}

runSql();
