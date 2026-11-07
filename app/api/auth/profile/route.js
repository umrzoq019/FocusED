import { NextResponse } from 'next/server';
import { requireAuth, AuthError, authErrorResponse } from '../../../lib/serverAuth';
import { sanitize, validateEmail, validateUsername } from '../../../lib/security';
import { createLimiter } from '../../../lib/rate-limit';
import { normalizeSchoolName, validSchoolName } from '../../../lib/teacher-school.mjs';

const pointsLimiter = createLimiter(20, 60_000);
export async function PATCH(req) {
  try {
    const auth = await requireAuth(req);
    const values = await req.json();
    const updates = {};
    const fields = { firstName: 'first_name', surname: 'surname', username: 'username', bio: 'bio', avatar: 'avatar', language: 'language', visionMode: 'vision_mode', studyPlans: 'study_plans' };
    for (const [key, column] of Object.entries(fields)) if (values[key] !== undefined) updates[column] = typeof values[key] === 'string' ? sanitize(values[key]).slice(0, key === 'bio' ? 2000 : key === 'avatar' ? 2048 : 100) : values[key];
    if (updates.username !== undefined && !validateUsername(updates.username)) throw new AuthError('Username must be 3–20 letters, numbers or underscores.', 400);
    if (updates.first_name === '' || updates.surname === '') throw new AuthError('First name and surname are required.', 400);
    if (updates.study_plans && (typeof updates.study_plans !== 'object' || Array.isArray(updates.study_plans))) throw new AuthError('Invalid study plan.', 400);
    let schoolName;
    if (values.schoolName !== undefined) {
      if (auth.profile.role !== 'teacher') throw new AuthError('School details are available for teacher profiles.', 400);
      if (!validSchoolName(values.schoolName)) throw new AuthError('Enter your school or teaching institution name using 2–160 characters.', 400);
      schoolName = normalizeSchoolName(values.schoolName);
    }
    let emailConfirmation = false;
    if (values.email !== undefined && values.email.toLowerCase().trim() !== auth.user.email) {
      if (!validateEmail(values.email)) throw new AuthError('Enter a valid email address.', 400);
      const { error } = await auth.supabase.auth.updateUser({ email: values.email.trim().toLowerCase() });
      if (error) throw new AuthError(error.message, 400);
      emailConfirmation = true;
    }
    if (Object.keys(updates).length) {
      const { error } = await auth.supabase.from('users').update(updates).eq('id', auth.profile.id).select('id').single();
      if (error) throw new AuthError(error.code === '23505' ? 'This username is already taken.' : 'Your profile could not be saved.', 400);
    }
    if (schoolName !== undefined) {
      const { error } = await auth.supabase.auth.updateUser({ data: { school_name: schoolName } });
      if (error) throw new AuthError('Your school name could not be saved. Other profile changes may have been saved; please retry.', 503);
    }
    return NextResponse.json({ success: true, emailConfirmation });
  } catch (error) { return authErrorResponse(error); }
}

export async function POST(req) {
  try {
    const auth = await requireAuth(req);
    if (!pointsLimiter(req).ok) throw new AuthError('Please wait before recording more focus points.', 429);
    const { amount } = await req.json();
    if (!Number.isInteger(amount) || amount < 1 || amount > 100) throw new AuthError('Invalid focus-point amount.', 400);
    const { data, error } = await auth.admin.rpc('award_focus_points', { profile_id: auth.profile.id, points: amount });
    if (error) throw new AuthError('Focus points could not be saved.', 503);
    return NextResponse.json({ success: true, ...data });
  } catch (error) { return authErrorResponse(error); }
}
