import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getAdminClient, AuthError, authErrorResponse } from '../../../lib/serverAuth';
import { createLimiter } from '../../../lib/rate-limit';

const loginLimiter = createLimiter(15, 60_000);

export async function POST(req) {
  try {
    const limit = loginLimiter(req);
    if (!limit.ok) return NextResponse.json({ error: 'Too many sign-in attempts. Please try again shortly.' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } });
    const { identifier, password } = await req.json();
    if (typeof identifier !== 'string' || typeof password !== 'string' || identifier.length > 254 || password.length > 128 || !identifier.trim() || !password) throw new AuthError('Enter your username/email and password.', 400);
    const normalized = identifier.trim().toLowerCase();
    const lookupColumn = normalized.includes('@') ? 'email' : 'username';
    const { data: profile, error } = await getAdminClient().from('users').select('id,email,disabled_at').ilike(lookupColumn, normalized.replace(/[%_]/g, char => `\\${char}`)).maybeSingle();
    if (error || !profile || profile.disabled_at) throw new AuthError('Invalid username/email or password.');
    const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error: signinError } = await client.auth.signInWithPassword({ email: profile.email, password });
    if (signinError || !data.session) throw new AuthError('Invalid username/email or password.');
    await getAdminClient().rpc('record_login', { profile_id: profile.id });
    // Tokens are sent only to the signing-in browser; never expose the email lookup or credential records.
    return NextResponse.json({ session: { access_token: data.session.access_token, refresh_token: data.session.refresh_token } }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return authErrorResponse(error); }
}
