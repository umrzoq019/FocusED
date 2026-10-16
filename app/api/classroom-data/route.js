import { NextResponse } from 'next/server';
import { requireAuth, authErrorResponse } from '../../lib/serverAuth';
import { canViewExamResults, isPaperSubmitted, reviewedPaperProjection } from '../../lib/exam-validation.mjs';
import { canManageClassroom } from '../../lib/classroom-controls.mjs';
export const dynamic = 'force-dynamic';
const PRIVATE_QUESTION_FIELDS = new Set(['answer', 'answers', 'correctanswer', 'correctanswers', 'correct_answer', 'correct_answers', 'solution', 'solutions', 'markscheme', 'mark_scheme', 'explanation', 'expectedanswer', 'expected_answer', 'modelanswer', 'model_answer', 'correctoption', 'correct_option', 'correctindex', 'correct_index', 'rubric', 'gradingcriteria', 'grading_criteria', 'correct', 'iscorrect', 'is_correct']);
function studentQuestions(value) {
    if (Array.isArray(value)) return value.map(studentQuestions);
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).filter(([key]) => !PRIVATE_QUESTION_FIELDS.has(key.toLowerCase())).map(([key, item]) => [key, studentQuestions(item)]));
    return value;
}
export async function GET(req) {
    try {
        const auth = await requireAuth(req);
        const params = new URL(req.url).searchParams;
        const summary = params.get('summary') === '1';
        const requestedClass = params.get('classId');
        const { data: classes, error } = await auth.supabase.from('classes').select('id,teacher_id');
        if (error) throw new Error('Classroom access could not be loaded.');
        const ids = (classes || []).filter(cls => !requestedClass || cls.id === requestedClass).map(cls => cls.id);
        if (!ids.length) return NextResponse.json({ summatives: [], studentPapers: [] }, { headers: { 'Cache-Control': 'private, no-store' } });
        const { data: teachers, error: teacherError } = await auth.supabase.from('class_teachers').select('class_id,user_id,name,joined_at').in('class_id', ids);
        if (teacherError) throw new Error('Classroom teaching access could not be loaded.');
        const [{ data: summatives, error: examError }, { data: papers, error: paperError }] = await Promise.all([
            auth.admin.from('summatives').select(summary ? 'id,class_id,name,total_marks,is_ai_exam,results_visible,created_at,time_limit,available_from,available_until,timer_mode,results_mode,proctoring,curriculum,subject,language,exam_type,difficulty' : '*').in('class_id', ids),
            auth.admin.from('student_papers').select(summary ? 'id,summative_id,class_id,student_id,mark,total_marks,is_ai_submission,grading_method:grading_results->>gradingMethod,started_at,submitted_at,uploaded_at,files,progress,violations' : '*').in('class_id', ids),
        ]);
        if (examError || paperError) throw new Error('Assessment records could not be loaded.');
        const owns = classId => canManageClassroom({ ...classes.find(cls => cls.id === classId), teachers: (teachers || []).filter(member => member.class_id === classId) }, auth.profile);
        const projectedExams = (summatives || []).map(exam => {
            if (owns(exam.class_id)) return exam;
            const { mark_scheme, ...safe } = exam;
            safe.questions = exam.available_from && Date.now() < new Date(exam.available_from).getTime() ? [] : studentQuestions(exam.questions || []);
            safe.question_count = exam.questions?.length || 0;
            return safe;
        });
        const projectedPapers = (papers || []).filter(paper => owns(paper.class_id) || paper.student_id === auth.profile.id).map(paper => {
            const submitted = isPaperSubmitted(paper);
            if (summary) {
                const { files, ...metadata } = paper;
                paper = { ...metadata, is_submitted: submitted };
            }
            if (owns(paper.class_id)) return reviewedPaperProjection(paper);
            const exam = summatives.find(item => item.id === paper.summative_id);
            if (canViewExamResults(exam, paper)) return paper;
            const { mark, feedback, grading_results, provisional_mark, question_marks, comments, ...safe } = paper;
            return { ...safe, mark: null, feedback: null, grading_results: null };
        });
        return NextResponse.json({ summatives: projectedExams, studentPapers: projectedPapers, teachers: teachers || [] }, { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) { return error?.status ? authErrorResponse(error) : NextResponse.json({ error: 'Classroom data could not be loaded. Please refresh.' }, { status: 503 }); }
}
