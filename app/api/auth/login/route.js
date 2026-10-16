import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getAdminClient, AuthError, authErrorResponse } from '../../../lib/serverAuth';
import { createLimiter } from '../../../lib/rate-limit';
import { loginIdentifier } from '../../../lib/login-identifier.mjs';

const loginLimiter = createLimiter(15, 60_000);

export async function POST(req) {
  try {
    const limit = loginLimiter(req);
    if (!limit.ok) return NextResponse.json({ error: 'Too many sign-in attempts. Please try again shortly.' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } });
    const { identifier, password } = await req.json();
    if (typeof identifier !== 'string' || typeof password !== 'string' || identifier.length > 254 || password.length > 128 || !identifier.trim() || !password) throw new AuthError('Enter your username/email and password.', 400);
    const lookup = loginIdentifier(identifier);
    const admin = getAdminClient();
    const { data: profile, error } = await admin.from('users').select('id,email,auth_user_id,disabled_at').ilike(lookup.column, lookup.pattern).maybeSingle();
    if (error) throw new AuthError('Sign-in is temporarily unavailable. Please retry shortly.', 503);
    if (!profile || profile.disabled_at || !profile.auth_user_id) throw new AuthError('Invalid username/email or password.');
    const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    let { data, error: signinError } = await client.auth.signInWithPassword({ email: profile.email, password });
    // Supabase checks the password before returning email_not_confirmed.
    // Apply the selected no-email-confirmation policy to an existing pending
    // signup only after that password proof; never reset its password or role.
    if (signinError?.code === 'email_not_confirmed') {
      const native = await admin.auth.admin.getUserById(profile.auth_user_id);
      if (!native.error && native.data.user?.email?.toLowerCase() === profile.email.toLowerCase() && !native.data.user.deleted_at) {
        const confirmed = await admin.auth.admin.updateUserById(profile.auth_user_id, { email_confirm: true });
        if (confirmed.error) throw new AuthError('Sign-in could not finish activating this pending account. Please retry shortly.', 503);
        ({ data, error: signinError } = await client.auth.signInWithPassword({ email: profile.email, password }));
      }
    }
    if (signinError && (signinError.status >= 500 || signinError.status === 429 || signinError.name === 'AuthRetryableFetchError')) throw new AuthError('Sign-in is temporarily unavailable. Please retry shortly.', signinError.status === 429 ? 429 : 503);
    if (signinError || !data.session || data.user?.id !== profile.auth_user_id) throw new AuthError('Invalid username/email or password.');
    await admin.rpc('record_login', { profile_id: profile.id });
    // Tokens are sent only to the signing-in browser; never expose the email lookup or credential records.
    return NextResponse.json({ session: { access_token: data.session.access_token, refresh_token: data.session.refresh_token } }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return authErrorResponse(error); }
}
