import { NextResponse } from 'next/server';
import { requireAuth, requireFeature, authErrorResponse } from '../../lib/serverAuth';
import { ExamValidationError } from '../../lib/exam-validation.mjs';
import { examCourseCatalog } from '../../lib/exam-course-scope';
export async function GET(req) {
    try {
        const auth = await requireAuth(req); await requireFeature(auth, 'access_exam_creator');
        return NextResponse.json({ courses: await examCourseCatalog(auth.supabase) }, { headers: { 'Cache-Control': 'no-store' } });
    } catch (error) {
        if (error instanceof ExamValidationError) return NextResponse.json({ error: error.message }, { status: error.status });
        return authErrorResponse(error);
    }
}
