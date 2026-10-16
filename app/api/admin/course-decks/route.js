import { NextResponse } from 'next/server';
import { requireAuth, hasAdminPermission, AuthError, authErrorResponse } from '../../../lib/serverAuth';

export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'private, no-store' };
async function access(req) {
    const auth = await requireAuth(req, { roles: ['admin'] });
    if (!hasAdminPermission(auth.profile, 'can_manage_courses') && !hasAdminPermission(auth.profile, 'can_manage_prep')) throw new AuthError('Course or exam preparation management permission is required.', 403);
    return auth;
}
export async function GET(req) {
    try {
        const auth = await access(req);
        const results = await Promise.all([
            auth.supabase.from('courses').select('id,name').order('name').limit(1000),
            auth.supabase.from('prep_subjects').select('id,name,exam_type').order('name').limit(1000),
            auth.supabase.from('course_prep_subjects').select('course_id,subject_id').limit(5000),
        ]);
        if (results.some(result => result.error)) throw new AuthError('Course flashcard connections could not be loaded.', 503);
        return NextResponse.json({ courses: results[0].data, subjects: results[1].data, links: results[2].data }, { headers });
    } catch (error) { return authErrorResponse(error); }
}
export async function POST(req) {
    try {
        const auth = await access(req);
        let body;
        try { body = await req.json(); } catch { throw new AuthError('Choose a course and preparation subject.', 400); }
        if (!['link', 'unlink'].includes(body?.action) || typeof body.courseId !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(body.courseId) || typeof body.subjectId !== 'string' || !/^[A-Za-z0-9_-]{1,200}$/.test(body.subjectId)) throw new AuthError('Choose a valid course and preparation subject.', 400);
        const result = body.action === 'link'
            ? await auth.supabase.from('course_prep_subjects').upsert({ course_id: body.courseId, subject_id: body.subjectId }, { onConflict: 'course_id,subject_id' }).select('course_id,subject_id').single()
            : await auth.supabase.from('course_prep_subjects').delete().eq('course_id', body.courseId).eq('subject_id', body.subjectId);
        if (result.error) throw new AuthError('The connection could not be saved. Check that both records still exist and try again.', 503);
        return NextResponse.json({ success: true }, { headers });
    } catch (error) { return authErrorResponse(error); }
}
