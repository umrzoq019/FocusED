import { NextResponse } from 'next/server';
import { requireAuth, authErrorResponse, requireFeature } from '../../lib/serverAuth';
import { ExamValidationError, normalizeAnswers, validateAttachments, getExamDeadline, isPaperSubmitted } from '../../lib/exam-validation.mjs';
export async function POST(req) {
    try {
        const auth = await requireAuth(req);
        const body = await req.json();
        if (!body || !body.classId || !body.summativeId || !['start', 'progress', 'submit'].includes(body.action)) throw new ExamValidationError('Specify a classroom, assessment and submission action.');
        const { data: member, error: memberError } = await auth.admin.from('class_students').select('user_id').eq('class_id', body.classId).eq('user_id', auth.profile.id).maybeSingle();
        if (memberError) throw new ExamValidationError('Class membership could not be verified.', 503);
        if (!member) throw new ExamValidationError('You are not enrolled in this classroom.', 403);
        const { data: exam, error: examError } = await auth.admin.from('summatives').select('*').eq('id', body.summativeId).eq('class_id', body.classId).maybeSingle();
        if (examError) throw new ExamValidationError('Assessment could not be loaded.', 503);
        if (!exam) throw new ExamValidationError('Assessment not found.', 404);
        const { data: existing, error: paperError } = await auth.admin.from('student_papers').select('*').eq('summative_id', exam.id).eq('student_id', auth.profile.id).maybeSingle();
        if (paperError) throw new ExamValidationError('Your submission could not be loaded.', 503);
        if (isPaperSubmitted(existing)) throw new ExamValidationError('This paper has already been submitted. Your teacher can review it.', 409);
        const now = Date.now(), timestamp = new Date(now).toISOString();
        if (exam.available_from && now < new Date(exam.available_from).getTime()) throw new ExamValidationError('The assessment has not opened yet.', 403);
        const deadline = getExamDeadline(exam, existing);
        if (deadline !== null && now > deadline + (body.action === 'submit' ? 30_000 : 0)) throw new ExamValidationError('The assessment window has closed. Contact your teacher.', 403);
        const payload = { class_id: body.classId, summative_id: exam.id, student_id: auth.profile.id, total_marks: exam.total_marks };
        if (body.action === 'start') {
            if (!exam.questions?.length) throw new ExamValidationError('Use paper upload for this assessment.');
            payload.started_at = existing?.started_at || timestamp;
        }
        if (body.answers !== undefined) {
            normalizeAnswers(body.answers, exam.questions || []);
            const allowed = new Set((exam.questions || []).flatMap((q, index) => [String(q.id ?? index + 1), ...(q.parts || []).map(part => `${q.id ?? index + 1}_${part.label}`)]));
            const entries = Array.isArray(body.answers) ? body.answers.map(answer => [String(answer.questionId), answer.answer]) : Object.entries(body.answers);
            payload.answers = Object.fromEntries(entries.filter(([id]) => allowed.has(id)));
            payload.progress = { answeredCount: Object.values(payload.answers).filter(answer => answer.trim()).length, totalQuestions: allowed.size };
        }
        if (body.files !== undefined) {
            if (auth.profile.role !== 'student') await requireFeature(auth, 'can_upload_paper');
            payload.files = validateAttachments(body.files);
            if (!payload.files.length) throw new ExamValidationError('Choose a paper document.');
        }
        if (body.violation) {
            if (!['tab_switch', 'window_blur', 'fullscreen_exit'].includes(body.violation.trigger)) throw new ExamValidationError('Invalid exam event.');
            payload.violations = [...(existing?.violations || []), { trigger: body.violation.trigger, time: timestamp }].slice(-100);
        }
        if (body.action === 'submit') {
            if (exam.questions?.length && !existing?.started_at && !payload.files?.length) throw new ExamValidationError('Start the assessment before submitting answers.', 409);
            if (body.answers === undefined && !payload.files?.length) throw new ExamValidationError('Provide your answers or a scanned paper.');
            payload.submitted_at = timestamp;
            payload.is_ai_submission = !!exam.is_ai_exam;
        }
        const query = existing
            ? auth.admin.from('student_papers').update(payload).eq('id', existing.id).is('submitted_at', null)
            : auth.admin.from('student_papers').insert(payload);
        const { data: paper, error: saveError } = await query.select('*').single();
        if (saveError) throw new ExamValidationError('Your submission could not be saved. Please retry; your teacher can check its status.', 409);
        const { mark, feedback, grading_results, comments, question_marks, ...safe } = paper;
        return NextResponse.json({ success: true, paper: safe });
    } catch (error) {
        if (error instanceof ExamValidationError) return NextResponse.json({ error: error.message }, { status: error.status });
        if (error instanceof SyntaxError) return NextResponse.json({ error: 'Provide a valid JSON submission.' }, { status: 400 });
        return error?.status ? authErrorResponse(error) : NextResponse.json({ error: 'The submission could not be saved. Please retry.' }, { status: 503 });
    }
}
