import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { effectiveAICredits } from './ai-costs.mjs';
import { planConfig } from './monetization.mjs';

export const PROFILE_COLUMNS = 'id,auth_user_id,first_name,surname,username,email,role,is_primary_admin,badges,streak,last_login_date,avatar,is_premium,language,vision_mode,created_at,telegram_id,admin_permissions,xp,level,study_plans,bio,disabled_at';

export class AuthError extends Error {
  constructor(message, status = 401) { super(message); this.status = status; }
}

export function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new AuthError('The server database connection is not configured.', 503);
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export function hasAdminPermission(profile, permission) {
  return profile?.role === 'admin' && (!permission || profile.is_primary_admin === true || profile.admin_permissions == null || profile.admin_permissions[permission] === true || permission === 'can_manage_uni' && profile.admin_permissions.can_manage_universities === true);
}

export async function requireAuth(req, options = {}) {
  const authorization = req.headers.get('authorization') || '';
  const match = /^Bearer\s+(\S+)$/i.exec(authorization);
  if (!match) throw new AuthError('Please sign in to continue.');
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${match[1]}` } },
  });
  const { data, error } = await supabase.auth.getUser(match[1]);
  if (error || !data.user) throw new AuthError('Your session has expired. Please sign in again.');
  const { data: profile, error: profileError } = await supabase.from('users').select(PROFILE_COLUMNS).eq('auth_user_id', data.user.id).single();
  if (profileError || !profile || profile.disabled_at) throw new AuthError('Your account profile is unavailable.', 403);
  if (options.roles && !options.roles.includes(profile.role)) throw new AuthError('You do not have access to this action.', 403);
  if (options.permission && !hasAdminPermission(profile, options.permission)) throw new AuthError('Your administrator permissions do not allow this action.', 403);
  return { user: data.user, profile, supabase, admin: getAdminClient() };
}

export function authErrorResponse(error) {
  const status = error instanceof AuthError ? error.status : 500;
  return NextResponse.json({ success: false, error: status === 500 ? 'The request could not be completed. Please try again.' : error.message }, { status });
}

export async function requireFeature(auth, featureKey) {
  if (auth.profile.role === 'admin') return;
  const { data, error } = await auth.admin.from('role_permissions').select('enabled').eq('role', auth.profile.role).eq('feature_key', featureKey).maybeSingle();
  if (error) throw new AuthError('Feature permissions could not be verified.', 503);
  const defaultAllowed = featureKey === 'can_create_class' || featureKey === 'can_upload_paper' ? auth.profile.role === 'teacher' : auth.profile.role !== 'parent' || ['access_community', 'access_university_hub'].includes(featureKey);
  if (data ? !data.enabled : !defaultAllowed) throw new AuthError('This feature is not enabled for your account type.', 403);
}

export async function getAISettings({ signal } = {}) {
  let query = getAdminClient().from('system_settings').select('key,value').in('key', ['ai_provider','ai_model','ai_base_url','api_openai','api_google_gemini']);
  if (signal) query = query.abortSignal(signal);
  const { data, error } = await query;
  if (error) throw new AuthError('AI settings could not be loaded.', 503);
  const settings = Object.fromEntries((data || []).map(row => [row.key, row.value?.trim()]));
  const provider = settings.ai_provider || 'google';
  const apiKey = provider === 'openai' ? (settings.api_openai || process.env.OPENAI_API_KEY) : (settings.api_google_gemini || process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GEMINI_API_KEY);
  if (!apiKey) throw new AuthError('AI is not configured. An administrator can add a provider key in Settings.', 503);
  return { provider, apiKey, model: (settings.ai_model || (provider === 'openai' ? 'gpt-4.1-mini' : 'gemini-flash-latest')).replace(/^models\//, ''), baseURL: settings.ai_base_url || undefined };
}

export async function consumeAICredit(auth, cost = 1) {
  const { data, error } = await auth.admin.rpc('consume_ai_credit', { profile_id: auth.profile.id, credit_cost: cost });
  if (error) throw new AuthError('AI credits could not be updated.', 503);
  if (!data?.success) throw new AuthError(data?.error || 'You have insufficient AI credits.', 402);
  return data;
}

// The monthly AI credit amount is an administrator setting (-1 means unlimited).
export async function monthlyAICredits(auth) {
  const { data, error } = await auth.admin.from('premium_plan_config').select('settings').eq('id', true).maybeSingle();
  if (error) throw new AuthError('AI credits could not be verified.', 503);
  return planConfig(data?.settings).ai_credits_monthly;
}

// The atomic debit after success remains authoritative. This cheap check avoids
// known-exhausted provider calls; it is not a credit reservation.
export async function assertAICredits(auth, cost = 1) {
  if (auth.profile.role === 'admin' || auth.profile.is_premium) return;
  const monthly = await monthlyAICredits(auth);
  if (monthly < 0) return;
  const { data, error } = await auth.admin.from('user_credits').select('credits,last_reset_date,bonus_credits').eq('user_id', auth.profile.id).maybeSingle();
  if (error) throw new AuthError('AI credits could not be verified.', 503);
  let summary;
  try { summary = effectiveAICredits(auth.profile, data, new Date(), monthly); }
  catch { throw new AuthError('AI credits could not be verified.', 503); }
  if (summary.balance < cost) throw new AuthError('You have insufficient AI credits. Monthly assessment allowances and AI credits are separate.', 402);
}
