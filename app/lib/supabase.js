import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});

// A failed old JWT verification must never remove the active browser session.
export const authVerification = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storageKey: 'focused-auth-verification-' + new URL(supabaseUrl).hostname,
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

/**
 * Set the current user ID so RLS policies can reference it.
 * Call this after login / on page load when user is known.
 */
// RLS derives identity exclusively from Supabase Auth JWTs.
