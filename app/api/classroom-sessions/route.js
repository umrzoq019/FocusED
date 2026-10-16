import { NextResponse } from 'next/server';
import { requireAuth, requireFeature, authErrorResponse, AuthError } from '../../lib/serverAuth';
import { CLASS_SESSION_COLUMNS, CLASS_SESSION_PAGE_SIZE, ClassSessionError, sessionRecordId, normalizeClassSession, canManageClassSessions } from '../../lib/classroom-sessions.mjs';
import { managesClassroom } from '../../lib/classroom-access';

export const dynamic = 'force-dynamic';
const response = (body, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });
const unavailable = () => new ClassSessionError('The classroom or session is unavailable to your account.', 404);
function failure(error) {
    if (error instanceof ClassSessionError) return response({ success: false, error: error.message }, error.status);
    if (error instanceof AuthError) return authErrorResponse(error);
    return response({ success: false, error: 'Classroom sessions could not be saved or loaded. Please try again.' }, 503);
}
async function bodyOf(req) {
    let body;
    try { body = await req.json(); } catch { throw new ClassSessionError('Send valid session details.'); }
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new ClassSessionError('Send valid session details.');
    return body;
}
async function access(req, classId, writing = false) {
    const auth = await requireAuth(req, { roles: ['student', 'teacher', 'admin'] });
    await requireFeature(auth, 'access_classrooms');
    const { data: classroom, error } = await auth.supabase.from('classes').select('id,teacher_id').eq('id', sessionRecordId(classId, 'Classroom')).maybeSingle();
    if (error) throw new Error('Classroom access could not be verified.');
    if (!classroom) throw unavailable();
    let canManage = canManageClassSessions(auth.profile, classroom) || await managesClassroom(auth, classroom);
    if (canManage && auth.profile.role === 'teacher') {
        try { await requireFeature(auth, 'can_create_class'); }
        catch (failure) {
            if (!writing && failure instanceof AuthError && failure.status === 403) canManage = false;
            else throw failure;
        }
    }
    if (writing && !canManage) throw new AuthError('Only the classroom teacher or an authorized administrator can manage sessions.', 403);
    return { ...auth, classroom, canManage };
}
export async function GET(req) {
    try {
        const params = new URL(req.url).searchParams;
        const { supabase, classroom, canManage } = await access(req, params.get('classId'));
        const rawPage = params.get('page') || '1';
        if (!/^\d+$/.test(rawPage) || Number(rawPage) < 1 || Number(rawPage) > 10000) throw new ClassSessionError('Session page is invalid.');
        const page = Number(rawPage);
        const scope = params.get('scope') || 'upcoming';
        if (!['upcoming', 'history', 'all'].includes(scope) || scope === 'all' && !canManage) throw new ClassSessionError('Choose upcoming sessions or history.');
        const now = new Date().toISOString();
        let query = supabase.from('class_sessions').select(CLASS_SESSION_COLUMNS, { count: 'exact' }).eq('class_id', classroom.id);
        if (scope === 'upcoming') query = query.gte('ends_at', now);
        if (scope === 'history') query = query.lt('ends_at', now);
        const { data, error, count } = await query.order('starts_at', { ascending: scope === 'upcoming' }).order('id').range((page - 1) * CLASS_SESSION_PAGE_SIZE, page * CLASS_SESSION_PAGE_SIZE - 1);
        if (error) throw new Error('Session list could not be loaded.');
        return response({ success: true, sessions: data || [], canManage, page, total: count ?? 0, hasMore: page * CLASS_SESSION_PAGE_SIZE < (count ?? 0) });
    } catch (error) { return failure(error); }
}
export async function POST(req) {
    try {
        const body = await bodyOf(req);
        const { supabase, classroom } = await access(req, body.classId, true);
        const row = { ...normalizeClassSession(body), class_id: classroom.id };
        const { data, error } = await supabase.from('class_sessions').insert(row).select(CLASS_SESSION_COLUMNS).single();
        if (error || !data) throw new Error('Session could not be created.');
        return response({ success: true, session: data }, 201);
    } catch (error) { return failure(error); }
}
export async function PATCH(req) {
    try {
        const body = await bodyOf(req);
        const { supabase, classroom } = await access(req, body.classId, true);
        const id = sessionRecordId(body.id);
        const { data: existing, error: lookupError } = await supabase.from('class_sessions').select(CLASS_SESSION_COLUMNS).eq('class_id', classroom.id).eq('id', id).maybeSingle();
        if (lookupError) throw new Error('Session access could not be verified.');
        if (!existing) throw unavailable();
        const { data, error } = await supabase.from('class_sessions').update({ ...normalizeClassSession(body, existing), updated_at: new Date().toISOString() }).eq('class_id', classroom.id).eq('id', id).select(CLASS_SESSION_COLUMNS).maybeSingle();
        if (error) throw new Error('Session could not be changed.');
        if (!data) throw unavailable();
        return response({ success: true, session: data });
    } catch (error) { return failure(error); }
}
export async function DELETE(req) {
    try {
        const body = await bodyOf(req);
        const { supabase, classroom } = await access(req, body.classId, true);
        const id = sessionRecordId(body.id);
        const { data, error } = await supabase.from('class_sessions').delete().eq('class_id', classroom.id).eq('id', id).select('id').maybeSingle();
        if (error) throw new Error('Session could not be deleted.');
        if (!data) throw unavailable();
        return response({ success: true, id: data.id });
    } catch (error) { return failure(error); }
}
