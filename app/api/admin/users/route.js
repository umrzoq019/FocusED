import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { requireAuth, AuthError, authErrorResponse } from '../../../lib/serverAuth';
import { sanitize, validateEmail, validatePassword, validateUsername } from '../../../lib/security';
import { canManageAdministratorAccounts, isPrimaryAdmin, primaryTargetError } from '../../../lib/primary-admin.mjs';
import { permanentlyDeleteAccount } from '../../../lib/admin-account-deletion';

export const maxDuration = 120;

const ROLES = ['student', 'teacher', 'parent', 'admin'];
const validPermissions = value => value === null || value && typeof value === 'object' && !Array.isArray(value) && Object.entries(value).every(([key, enabled]) => /^can_manage_[a-z_]+$/.test(key) && typeof enabled === 'boolean');
const PATCH_FIELDS = new Set(['firstName', 'surname', 'username', 'role', 'isPremium', 'badges', 'streak', 'adminPermissions', 'credits', 'email', 'newPassword', 'accountStatus']);

async function readValues(req) {
  let values;
  try { values = await req.json(); } catch { throw new AuthError('Enter valid account details.', 400); }
  if (!values || typeof values !== 'object' || Array.isArray(values)) throw new AuthError('Enter valid account details.', 400);
  return values;
}

async function findTarget(auth, targetId) {
  if (typeof targetId !== 'string' || !targetId.trim() || targetId.length > 200) throw new AuthError('Select a valid user.', 400);
  const { data, error } = await auth.admin.from('users').select('id,username,email,auth_user_id,role,is_primary_admin,admin_permissions,disabled_at').eq('id', targetId).maybeSingle();
  if (error) throw new AuthError('The account could not be checked. Please try again.', 503);
  if (!data) throw new AuthError('The user was not found.', 404);
  return data;
}

async function saveStatus(auth, target, disabledAt) {
  const { data, error } = await auth.admin.from('users').update({ disabled_at: disabledAt }).eq('id', target.id).select('id,disabled_at').single();
  if (error || !data) throw new AuthError('Account access could not be saved. Please try again.', 503);
  return data;
}

async function changeAccountAccess(auth, target, status) {
  if (!['active', 'disabled'].includes(status)) throw new AuthError('Choose active or disabled account access.', 400);
  const protectedError = primaryTargetError(auth.profile, target, { operation: status === 'disabled' ? 'disable' : 'update' });
  if (protectedError) throw new AuthError(protectedError, 403);
  if (target.role === 'admin' && !canManageAdministratorAccounts(auth.profile)) throw new AuthError('Only the primary administrator can change administrator access.', 403);
  if (target.id === auth.profile.id && status === 'disabled') throw new AuthError('You cannot disable your own account.', 400);
  if (status === 'disabled') {
    // The database restriction takes effect even if Auth is temporarily unavailable.
    const row = await saveStatus(auth, target, target.disabled_at || new Date().toISOString());
    if (target.auth_user_id) {
      const { error } = await auth.admin.auth.admin.updateUserById(target.auth_user_id, { ban_duration: '876000h' });
      if (error) throw new AuthError('Account access is disabled, but its sign-in ban could not be confirmed. Retry disabling access to finish.', 503);
    }
    return { success: true, accountStatus: 'disabled', disabledAt: row.disabled_at, message: 'Account disabled. Existing learning records were preserved.' };
  }
  if (!target.auth_user_id) throw new AuthError('This account is missing its sign-in link. Repair the account link before restoring access.', 409);
  const { error } = await auth.admin.auth.admin.updateUserById(target.auth_user_id, { ban_duration: 'none' });
  if (error) throw new AuthError('The sign-in ban could not be removed. Account access was not restored.', 503);
  // An already active profile needs no database change; this also avoids
  // re-banning an active account if an unnecessary write were to fail.
  if (!target.disabled_at) return { success: true, accountStatus: 'active', disabledAt: null, message: 'Account access is active.' };
  try { await saveStatus(auth, target, null); }
  catch {
    // Supabase Auth and the profile are separate services. Keep the profile blocked
    // and compensate the native unban when its matching database save fails.
    const { error: rollbackError } = await auth.admin.auth.admin.updateUserById(target.auth_user_id, { ban_duration: '876000h' });
    throw new AuthError(rollbackError
      ? 'Account access remains disabled. Its sign-in ban could not be confirmed; retry restoring access.'
      : 'Account access could not be restored. The account remains disabled; please try again.', 503);
  }
  return { success: true, accountStatus: 'active', disabledAt: null, message: 'Account access restored. The member can sign in with their existing password.' };
}

export async function POST(req) {
  try {
    const auth = await requireAuth(req, { permission: 'can_manage_users' });
    const values = await readValues(req);
    const role = values.role || 'student';
    if (!ROLES.includes(role)) throw new AuthError('Invalid role.', 400);
    if (role === 'admin' && !canManageAdministratorAccounts(auth.profile)) throw new AuthError('Only the primary administrator can create administrators.', 403);
    if (!validateEmail(values.email) || !validateUsername(values.username) || !validatePassword(values.password) || typeof values.firstName !== 'string' || typeof values.surname !== 'string' || !sanitize(values.firstName) || !sanitize(values.surname)) throw new AuthError('Check the names, username, email and password requirements.', 400);
    if (values.adminPermissions !== undefined && !validPermissions(values.adminPermissions)) throw new AuthError('Administrator permissions must contain enabled or disabled permission values.', 400);
    const linkToken = randomUUID();
    const email = values.email.trim().toLowerCase();
    const { error: linkError } = await auth.admin.from('auth_account_links').insert({ token: linkToken, email, approved_role: role, admin_permissions: role === 'admin' ? values.adminPermissions ?? null : null });
    if (linkError) throw new AuthError('The account could not be prepared.', 503);
    const { data, error } = await auth.admin.auth.admin.createUser({ email, password: values.password, email_confirm: true,
      user_metadata: { first_name: sanitize(values.firstName), surname: sanitize(values.surname), username: values.username.trim(), account_link_token: linkToken } });
    if (error) await auth.admin.from('auth_account_links').delete().eq('token', linkToken);
    if (error) throw new AuthError(error.message.includes('Database') ? 'The email or username is already registered.' : error.message, 400);
    return NextResponse.json({ success: true, authUserId: data.user.id });
  } catch (error) { return authErrorResponse(error); }
}

export async function PATCH(req) {
  try {
    const auth = await requireAuth(req, { permission: 'can_manage_users' });
    const { targetId, updates } = await readValues(req);
    if (typeof targetId !== 'string' || !targetId || !updates || typeof updates !== 'object' || Array.isArray(updates)) throw new AuthError('A user and changes are required.', 400);
    if (!Object.keys(updates).length || Object.keys(updates).some(key => !PATCH_FIELDS.has(key))) throw new AuthError('Select supported account changes.', 400);
    if (updates.role !== undefined && !ROLES.includes(updates.role)) throw new AuthError('Invalid role.', 400);
    if (updates.accountStatus !== undefined && Object.keys(updates).length !== 1) throw new AuthError('Change account access separately from profile or password details.', 400);
    const target = await findTarget(auth, targetId);
    const pending = await auth.admin.from('admin_account_deletions').select('id').eq('profile_id', targetId).neq('state', 'completed').maybeSingle();
    if (pending.error) throw new AuthError('The account deletion state could not be checked.', 503);
    if (pending.data) throw new AuthError('Permanent deletion is already in progress. Retry permanent deletion to finish; this account cannot be edited or restored.', 409);
    const protectedError = primaryTargetError(auth.profile, target);
    if (protectedError) throw new AuthError(protectedError, 403);
    if (updates.accountStatus !== undefined) return NextResponse.json(await changeAccountAccess(auth, target, updates.accountStatus));
    if ((target.role === 'admin' || updates.role === 'admin' || updates.adminPermissions !== undefined) && targetId !== auth.profile.id && !canManageAdministratorAccounts(auth.profile)) throw new AuthError('Only the primary administrator can change administrator accounts.', 403);
    if (updates.role === 'admin' && target.role !== 'admin' && !canManageAdministratorAccounts(auth.profile)) throw new AuthError('Only the primary administrator can promote administrators.', 403);
    if (targetId === auth.profile.id && (updates.role && updates.role !== target.role || updates.adminPermissions !== undefined)) throw new AuthError(isPrimaryAdmin(auth.profile) ? 'The primary administrator keeps full management authority.' : 'Ask the primary administrator to change your administrator access.', 400);
    const mapped = {};
    const fields = { firstName: 'first_name', surname: 'surname', username: 'username', role: 'role', isPremium: 'is_premium', badges: 'badges', streak: 'streak', adminPermissions: 'admin_permissions' };
    for (const [key, column] of Object.entries(fields)) if (updates[key] !== undefined) mapped[column] = typeof updates[key] === 'string' ? sanitize(updates[key]) : updates[key];
    if (mapped.role !== undefined && !ROLES.includes(mapped.role)) throw new AuthError('Invalid role.', 400);
    if (mapped.username !== undefined && !validateUsername(mapped.username)) throw new AuthError('Invalid username.', 400);
    if (['first_name', 'surname'].some(key => mapped[key] !== undefined && (typeof mapped[key] !== 'string' || !mapped[key]))) throw new AuthError('First name and surname are required.', 400);
    if (mapped.is_premium !== undefined && typeof mapped.is_premium !== 'boolean') throw new AuthError('Premium status must be enabled or disabled.', 400);
    if (mapped.admin_permissions !== undefined && !validPermissions(mapped.admin_permissions)) throw new AuthError('Invalid administrator permissions.', 400);
    if (mapped.badges !== undefined && (!Array.isArray(mapped.badges) || mapped.badges.length > 100 || mapped.badges.some(badge => typeof badge !== 'string' || badge.length > 100))) throw new AuthError('Badges must be a list of short names.', 400);
    if (mapped.streak !== undefined && (!Number.isInteger(mapped.streak) || mapped.streak < 0 || mapped.streak > 100000)) throw new AuthError('Invalid streak.', 400);
    if (updates.credits !== undefined && (!Number.isInteger(updates.credits) || updates.credits < 0 || updates.credits > 1000000)) throw new AuthError('Invalid credit amount.', 400);
    if (updates.newPassword !== undefined && typeof updates.newPassword !== 'string') throw new AuthError('Enter a valid password.', 400);
    const authUpdates = {};
    if (updates.email !== undefined) { if (!validateEmail(updates.email)) throw new AuthError('Invalid email.', 400); authUpdates.email = updates.email.trim().toLowerCase(); authUpdates.email_confirm = true; }
    if (updates.newPassword?.trim()) { if (!validatePassword(updates.newPassword)) throw new AuthError('Password must have 8–128 characters, one uppercase letter and one number.', 400); authUpdates.password = updates.newPassword; }
    if (Object.keys(authUpdates).length) {
      if (!target.auth_user_id) throw new AuthError('This account is missing its sign-in link. Repair the account link before changing sign-in details.', 409);
      const { error } = await auth.admin.auth.admin.updateUserById(target.auth_user_id, authUpdates);
      if (error) throw new AuthError(error.message, 400);
    }
    if (Object.keys(mapped).length) {
      const { data, error } = await auth.admin.from('users').update(mapped).eq('id', targetId).select('id').single();
      if (error || !data) throw new AuthError(Object.keys(authUpdates).length ? 'Sign-in details were saved, but the profile could not be updated. Reload and retry the profile changes.' : error?.code === '23505' ? 'This username is taken.' : 'The user could not be updated.', error?.code === '23505' ? 409 : 503);
    }
    if (updates.credits !== undefined) {
      const { error } = await auth.admin.from('user_credits').upsert({ user_id: targetId, credits: updates.credits, last_reset_date: new Date().toISOString() }, { onConflict: 'user_id' });
      if (error) throw new AuthError('User credits could not be saved.', 400);
    }
    return NextResponse.json({ success: true });
  } catch (error) { return authErrorResponse(error); }
}

export async function DELETE(req) {
  try {
    const auth = await requireAuth(req, { permission: 'can_manage_users' });
    const { targetId, confirmation, confirmedUsername } = await readValues(req);
    const target = await findTarget(auth, targetId);
    return NextResponse.json(await permanentlyDeleteAccount(auth, target, confirmation, confirmedUsername), { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return authErrorResponse(error); }
}
