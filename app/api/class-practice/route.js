import { NextResponse } from 'next/server';
import { AuthError, requireAuth, authErrorResponse } from '../../lib/serverAuth';
import { createLimiter } from '../../lib/rate-limit';
import { contestWeek, previousWeek } from '../../lib/contest-league.mjs';

// Practice activity for one class: correct, unaided practice-test answers per student this
// week and last week. Only the class's teachers (or an admin) can read it.
export const dynamic = 'force-dynamic';
const limiter = createLimiter(30, 60_000);
const noStore = { 'Cache-Control': 'no-store' };

async function manages(admin, profile, classId) {
    if (profile.role === 'admin') return true;
    const [owned, extra] = await Promise.all([
        admin.from('classes').select('id').eq('id', classId).eq('teacher_id', profile.id).maybeSingle(),
        admin.from('class_teachers').select('class_id').eq('class_id', classId).eq('user_id', profile.id).maybeSingle(),
    ]);
    if (owned.error || extra.error) throw new Error('lookup');
    return Boolean(owned.data || extra.data);
}

export async function GET(req) {
    try {
        const auth = await requireAuth(req, { roles: ['teacher', 'admin'] });
        const limit = limiter(req, auth.profile.id);
        if (!limit.ok) return NextResponse.json({ success: false, error: `Try again in ${limit.retryAfter} seconds.` }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } });
        const classId = new URL(req.url).searchParams.get('classId') || '';
        if (!classId || classId.length > 100) return NextResponse.json({ success: false, error: 'Choose a class.' }, { status: 400, headers: noStore });
        if (!(await manages(auth.admin, auth.profile, classId))) return NextResponse.json({ success: false, error: 'Only this class’s teachers can see its practice activity.' }, { status: 403, headers: noStore });
        const week = contestWeek(), last = previousWeek(week).key;
        const { data, error } = await auth.admin.rpc('class_practice_counts', { class: classId, weeks: [week.key, last] });
        if (error) throw error;
        const practice = {};
        for (const row of data || []) {
            const entry = practice[row.user_id] ||= { thisWeek: 0, lastWeek: 0 };
            if (row.week_key === week.key) entry.thisWeek = Number(row.correct) || 0;
            else entry.lastWeek = Number(row.correct) || 0;
        }
        return NextResponse.json({ success: true, week: week.key, practice }, { headers: noStore });
    } catch (error) {
        if (error instanceof AuthError) return authErrorResponse(error);
        return NextResponse.json({ success: false, error: 'Practice activity could not be loaded.' }, { status: 503, headers: noStore });
    }
}
