import { NextResponse } from 'next/server';
import { requireAuth, requireFeature, authErrorResponse, AuthError } from '../../lib/serverAuth';
import { classroomControlInput, ClassroomControlError } from '../../lib/classroom-controls.mjs';
import { createLimiter } from '../../lib/rate-limit';

export const dynamic = 'force-dynamic';
const limitChanges = createLimiter(30, 60_000);

export async function POST(req) {
    try {
        const auth = await requireAuth(req);
        const limit = limitChanges(req, auth.profile.id);
        if (!limit.ok) return NextResponse.json({ success: false, error: 'Too many classroom changes. Try again shortly.' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter), 'Cache-Control': 'private, no-store' } });
        await requireFeature(auth, 'access_classrooms');
        let body;
        try { body = await req.json(); } catch { throw new ClassroomControlError('Send valid classroom settings.'); }
        const { classId, action, details } = classroomControlInput(body);
        const { data, error } = await auth.supabase.rpc('manage_classroom', { target_class: classId, requested_action: action, details });
        if (error) {
            const denied = error.code === '42501';
            const invalid = error.code === '22023';
            if (denied || invalid) throw new ClassroomControlError(error.message, denied ? 403 : 400);
            throw new ClassroomControlError('Classroom settings could not be saved. Refresh and try again.', 503);
        }
        return NextResponse.json({ success: true, ...data }, { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) {
        if (error instanceof AuthError) return authErrorResponse(error);
        return NextResponse.json({ success: false, error: error instanceof ClassroomControlError ? error.message : 'Classroom settings are temporarily unavailable.' }, { status: error instanceof ClassroomControlError ? error.status : 503, headers: { 'Cache-Control': 'private, no-store' } });
    }
}
