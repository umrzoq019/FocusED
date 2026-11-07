import { randomUUID } from 'node:crypto';
import { AuthError } from './serverAuth';
import { sanitize, validateEmail, validateUsername, validatePassword } from './security';
import { loginIdentifier } from './login-identifier.mjs';
import { normalizeSchoolName, profileSchoolName, validSchoolName } from './teacher-school.mjs';

export function registrationValues(body) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new AuthError('Enter valid account details.', 400);
    const values = { firstName: sanitize(body.firstName), surname: sanitize(body.surname), username: sanitize(body.username), email: typeof body.email === 'string' ? body.email.trim().toLowerCase() : '', password: body.password, role: body.role || 'student' };
    if (!['student', 'teacher', 'parent'].includes(values.role)) throw new AuthError('Choose student, teacher or parent.', 400);
    if (values.role === 'teacher') {
        if (!validSchoolName(body.schoolName)) throw new AuthError('Enter your school or teaching institution name using 2–160 characters.', 400);
        values.schoolName = normalizeSchoolName(body.schoolName);
    }
    if (![values.firstName, values.surname].every(value => typeof value === 'string' && value.length <= 100 && /\p{L}/u.test(value)) || !validateUsername(values.username) || !validatePassword(values.password) || values.email.length > 254 || !validateEmail(values.email) || values.email.split('@')[1].split('.').some(label => !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(label))) throw new AuthError('Check your name, username, valid email and password requirements.', 400);
    return values;
}

export async function createEmailAccount(admin, values) {
    if (values.role === 'teacher' && !validSchoolName(values.schoolName)) throw new AuthError('Enter your school or teaching institution name using 2–160 characters.', 400);
    const schoolName = values.role === 'teacher' ? normalizeSchoolName(values.schoolName) : '';
    // These checks improve feedback. Native Auth and the profile's unique
    // constraints also enforce uniqueness when two requests race.
    const existing = await Promise.all(['email', 'username'].map(field => admin.from('users').select('id').ilike(field, loginIdentifier(values[field]).pattern).limit(1)));
    if (existing.some(result => result.error)) throw new AuthError('Account availability could not be checked. Please retry.', 503);
    if (existing[0].data?.length) throw new AuthError('That email already has an account. Sign in, or delete the existing account from Profile settings before registering again.', 409);
    if (existing[1].data?.length) throw new AuthError('That username is already in use. Choose another one.', 409);
    const token = randomUUID();
    const link = await admin.from('auth_account_links').insert({ token, email: values.email, approved_role: values.role });
    if (link.error) throw new AuthError('Registration could not be prepared. Please retry.', 503);
    // Immediate email/password signup is the explicitly selected product policy.
    // No SMTP message is sent and this does not establish mailbox ownership.
    const result = await admin.auth.admin.createUser({ email: values.email, password: values.password, email_confirm: true, user_metadata: { first_name: values.firstName, surname: values.surname, username: values.username, account_link_token: token, ...(values.role === 'teacher' ? { school_name: schoolName } : {}) } });
    if (result.error || !result.data?.user) {
        await admin.from('auth_account_links').delete().eq('token', token);
        if (['email_exists', 'user_already_exists'].includes(result.error?.code)) throw new AuthError('That email already has an account. Sign in instead.', 409);
        throw new AuthError('The account could not be created. The email or username may already be in use; try signing in or choose another username.', 400);
    }
    const user = result.data.user;
    if (values.role === 'teacher' && profileSchoolName(user) !== schoolName) throw new AuthError('Your account was created, but its school details could not be verified. Sign in and update your school in Profile settings.', 503);
    const profile = await admin.from('users').select('id,auth_user_id,email,role,disabled_at').eq('auth_user_id', user.id).single();
    if (profile.error || !profile.data || profile.data.email.toLowerCase() !== values.email || profile.data.role !== values.role || profile.data.disabled_at) throw new AuthError('Your account was created, but its profile could not be verified. Try signing in; contact support if the problem continues.', 503);
    return { success: true, confirmationRequired: false };
}
