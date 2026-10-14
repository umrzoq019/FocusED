// One-time migration. Passwords are decoded only in server memory and never logged or written.
import 'dotenv/config';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { randomUUID, randomBytes } from 'node:crypto';
dotenv.config({ path: '.env.local', quiet: true });
const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
const { data: rows, error } = await admin.from('users').select('id,email,password_hash,auth_user_id');
if (error) throw new Error('Legacy account migration could not read profiles.');
const keys = [...new Set([process.env.ENCRYPTION_KEY, 'FocusED_Platform_2026_SecureKey_XOR_Cipher!'].filter(Boolean))];
let migrated = 0, verified = 0, failed = 0, requiresReset = 0;
for (const row of rows) {
  if (row.auth_user_id) continue;
  const raw = Buffer.from(row.password_hash, 'base64').toString('utf8');
  const candidates = keys.flatMap(key => [raw,row.password_hash].map(value => Array.from(value).map((char, i) => String.fromCharCode(char.charCodeAt(0) ^ key.charCodeAt(i % key.length))).join('')));
  // Preserve known plain legacy credentials only when their stored representation is a conventional password.
  if (/^[A-Za-z][A-Za-z0-9!@#$%^&*._-]{5,127}$/.test(row.password_hash)) candidates.push(row.password_hash);
  const legacyPassword = candidates.find(value => value.length >= 6 && /^[\x20-\x7E]+$/.test(value));
  const password = legacyPassword || randomBytes(32).toString('base64url');
  if (!legacyPassword) requiresReset++;
  const linkToken = randomUUID();
  const { error: linkError } = await admin.from('auth_account_links').insert({ token: linkToken, email: row.email, profile_id: row.id });
  if (linkError) { failed++; continue; }
  const { data, error: createError } = await admin.auth.admin.createUser({ email: row.email, password, email_confirm: true, user_metadata: { account_link_token: linkToken } });
  if (createError || !data.user) { await admin.from('auth_account_links').delete().eq('token',linkToken); failed++; console.log(JSON.stringify({ profile: row.id, stage: 'create', code: createError?.code || 'unknown' })); continue; }
  migrated++;
  const verifier = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error: signinError } = await verifier.auth.signInWithPassword({ email: row.email, password });
  if (!signinError) {
    verified++;
    await verifier.auth.signOut();
    const { error: cleanupError } = await admin.from('users').update({ password_hash: 'managed-by-supabase-auth' }).eq('id', row.id);
    if (cleanupError) failed++;
  } else { failed++; }
}
console.log(JSON.stringify({ totalProfiles: rows.length, migrated, verified, requiresReset, failed }));
if (failed) process.exitCode = 1;
