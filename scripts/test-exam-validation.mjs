import test from 'node:test';
import assert from 'node:assert/strict';
import { z } from 'zod/v4';
import { examOutputSchema } from '../app/lib/exam-output-schema.mjs';
import { needsAIGradeReview, reviewedPaperProjection } from '../app/lib/exam-validation.mjs';
import { normalizeExam, normalizeGrade, normalizeAnswers, parseAIJSON, validateAttachments, validateStoredExamAttachments, getExamDeadline, canViewExamResults, isPaperSubmitted } from '../app/lib/exam-validation.mjs';
const questions = [{ id: 1, type: 'mcq', text: 'What is 2 + 2?', marks: 1, options: ['A) 3', 'B) 4'] }, { id: 2, type: 'structured', text: 'Explain respiration', marks: 3, parts: [{ label: '(a)', text: 'Name a reactant.', marks: 1 }, { label: '(b)', text: 'Explain energy transfer.', marks: 2 }] }];
test('AI marks require teacher review before release and never enter confirmed averages', () => {
    const paper = { mark: 8, submitted_at: '2026-01-01', is_ai_submission: true, grading_results: { gradingMethod: 'ai', totalAwarded: 8 } };
    assert.equal(needsAIGradeReview(paper), true);
    assert.equal(canViewExamResults({ results_visible: true, results_mode: 'immediate' }, paper), false);
    assert.equal(canViewExamResults({ results_visible: true }, paper, true), true);
    assert.equal(reviewedPaperProjection(paper).mark, null);
    assert.equal(reviewedPaperProjection(paper).provisional_mark, 8);
    assert.equal(paper.mark, 8);
    const reviewed = { ...paper, is_ai_submission: false, grading_results: null };
    assert.equal(canViewExamResults({ results_visible: true }, reviewed), true);
    assert.equal(reviewedPaperProjection(reviewed).mark, 8);
    assert.equal(canViewExamResults({ results_mode: 'immediate' }, { ...reviewed, grading_method: 'ai' }), false);
});
const markScheme = [{ questionId: 1, answers: 'B) 4', totalMarks: 1 }, { questionId: 2, answers: 'Glucose or oxygen. Chemical energy is transferred.', totalMarks: 3 }];
test('generation schema separates question types and rejects incompatible substantive parts or options', () => {
    const schema = z.fromJSONSchema(examOutputSchema(1).properties.questions.items);
    const base = { id: 1, text: 'A self-contained question.', marks: 1, topic: 'A topic', subtopic: 'A subtopic', skill: 'knowledge' };
    for (const type of ['mcq', 'short', 'structured', 'essay']) {
        const question = { ...base, type, parts: type === 'structured' ? [{ label: '(a)', text: 'A part.', marks: 1 }] : null, options: type === 'mcq' ? ['A) One', 'B) Two'] : null };
        assert.equal(schema.safeParse(question).success, true, type);
        const direct = examOutputSchema(1, type).properties.questions.items;
        assert.deepEqual(direct.properties.type.enum, [type]);
        assert.equal(z.fromJSONSchema(direct).safeParse(question).success, true);
        if (type !== 'structured') assert.equal(schema.safeParse({ ...question, parts: [{ label: '(a)', text: 'Contradictory part.', marks: 1 }] }).success, false);
        if (type !== 'mcq') assert.equal(schema.safeParse({ ...question, options: ['A) One', 'B) Two'] }).success, false);
    }
    const short = { ...base, type: 'short', parts: [{ label: '(a)', text: 'Do not silently strip this part.', marks: 1 }], options: null };
    assert.throws(() => normalizeExam({ questions: [short], markScheme: [markScheme[0]] }), /Only structured/);
    assert.equal(short.parts.length, 1); assert.equal(short.type, 'short');
});
test('exam totals derive from validated questions, not hallucinated totals', () => {
    const exam = normalizeExam({ title: 'Practice', questions, markScheme, totalMarks: 999 }, { expectedCount: 2 });
    assert.equal(exam.totalMarks, 4);
    assert.equal(exam.markScheme.length, 2);
});
test('generation rejects incomplete rubric, wrong count, mismatched parts and type', () => {
    assert.throws(() => normalizeExam({ questions, markScheme: markScheme.slice(0, 1) }));
    assert.throws(() => normalizeExam({ questions, markScheme }, { expectedCount: 3 }));
    assert.throws(() => normalizeExam({ questions, markScheme }, { questionType: 'mcq' }));
    assert.throws(() => normalizeExam({ questions: questions.map(q => ({ ...q, marks: 2 })), markScheme }));
    assert.throws(() => normalizeExam({ questions: questions.map(q => ({ ...q, id: 1 })), markScheme }));
    assert.throws(() => normalizeExam({ questions, markScheme: markScheme.map(m => ({ ...m, questionId: 1 })) }));
});
test('structured answers include every part under its parent question', () => {
    const answers = normalizeAnswers({ 1: 'B) 4', '2_(a)': 'Glucose', '2_(b)': 'Chemical energy' }, questions);
    assert.equal(answers[1].answer, '(a): Glucose\n(b): Chemical energy');
    assert.equal(normalizeAnswers({}, questions)[0].answer, '[No answer]');
    assert.equal(normalizeAnswers({ 2: 'Whole-question response' }, questions)[1].answer, 'Whole-question response\n(a): [No answer]\n(b): [No answer]');
    assert.equal(normalizeAnswers({ '2_(a)': '  ' }, questions)[1].hasAnswer, false);
    assert.throws(() => normalizeAnswers({ '2_(z)': 'Answer to a missing part' }, questions));
});

test('question and part identifiers cannot share one student-answer field', () => {
    const overlapping = [{ id: 1, parts: [{ label: '(a)' }] }, { id: '1_(a)', parts: null }];
    assert.throws(() => normalizeAnswers({ '1_(a)': 'One submitted answer' }, overlapping), /identifiers overlap/);
});
test('grading canonicalizes string IDs and recalculates totals and status', () => {
    const grade = normalizeGrade({ results: [{ questionId: '1', marksAwarded: 1, marksAvailable: 1, feedback: 'Correct' }, { questionId: '2', marksAwarded: 2, feedback: 'Missing a point' }], totalAwarded: 100, percentage: 100 }, questions, 4);
    assert.equal(grade.totalAwarded, 3); assert.equal(grade.totalAvailable, 4); assert.equal(grade.percentage, 75);
    assert.equal(grade.results[1].status, 'partial'); assert.equal(grade.grade, null); assert.equal(grade.reviewRequired, true);
});
test('invalid AI grades never create fabricated scores', () => {
    assert.throws(() => normalizeGrade({ results: [] }, questions, 4));
    assert.throws(() => normalizeGrade({ results: [{ questionId: 1, marksAwarded: 2, feedback: 'Invalid' }, { questionId: 2, marksAwarded: 0, feedback: 'Zero' }] }, questions, 4));
    assert.throws(() => normalizeGrade({ results: [{ questionId: 1, marksAwarded: 0.5, feedback: 'Invalid partial MCQ' }, { questionId: 2, marksAwarded: 0, feedback: 'Zero' }] }, questions, 4));
    assert.throws(() => normalizeGrade({ results: [{ questionId: 1, marksAwarded: 1, feedback: 'Duplicate' }, { questionId: 1, marksAwarded: 1, feedback: 'Duplicate' }] }, questions, 4));
    assert.throws(() => normalizeGrade({ results: [{ questionId: 1, marksAwarded: 1, marksAvailable: 99, feedback: 'Wrong allocation' }, { questionId: 2, marksAwarded: 2, feedback: 'Partial' }] }, questions, 4));
});
test('generated marking criteria cover exact question and part totals while legacy rubrics remain usable', () => {
    const criteria = [
        [{ id: 'key', description: 'Select B.', marks: 1, partLabel: '' }],
        [{ id: 'a1', description: 'Name glucose or oxygen.', marks: 1, partLabel: '(a)' }, { id: 'b1', description: 'Describe energy transfer.', marks: 2, partLabel: '(b)' }],
    ];
    const full = { questions, markScheme: markScheme.map((row, index) => ({ ...row, criteria: criteria[index] })) };
    assert.deepEqual(normalizeExam(full, { requireCriteria: true }).markScheme[1].criteria, criteria[1]);
    assert.doesNotThrow(() => normalizeExam({ questions, markScheme }));
    assert.throws(() => normalizeExam({ questions, markScheme }, { requireCriteria: true }), /criteria/);
    for (const mutate of [
        exam => exam.markScheme[1].criteria[1].marks = 1,
        exam => exam.markScheme[1].criteria[1].partLabel = '(a)',
        exam => exam.markScheme[1].criteria[1].id = 'a1',
        exam => exam.markScheme[1].criteria[1].description = ' ',
        exam => exam.markScheme[0].criteria[0].partLabel = '(a)',
    ]) { const value = structuredClone(full); mutate(value); assert.throws(() => normalizeExam(value), /criteria/); }
});
test('attachments reject unsupported types and invalid or oversized payloads', () => {
    assert.equal(validateAttachments([{ type: 'application/pdf', base64: 'YQ==', name: 'paper.pdf' }]).length, 1);
    assert.throws(() => validateAttachments([{ type: 'application/msword', base64: 'YQ==' }]));
    assert.throws(() => validateAttachments([{ type: 'application/pdf', base64: 'not base64!' }]));
    assert.throws(() => validateAttachments([{ type: 'application/pdf', base64: 'a'.repeat(2_000_004) }]));
    assert.deepEqual(validateStoredExamAttachments([]), []);
    assert.equal(validateStoredExamAttachments([{ type: 'text/plain', base64: 'YQ==', name: 'readable.txt' }]).length, 1);
    assert.throws(() => validateStoredExamAttachments([{ name: 'original.pdf', url: 'stored-file-reference' }]), error => error.status === 422 && /saved attachment/.test(error.message));
    assert.throws(() => validateStoredExamAttachments([null]), error => error.status === 422);
});
test('parser accepts JSON fences and rejects incomplete provider data', () => {
    assert.deepEqual(parseAIJSON('```json\n{"ok":true}\n```'), { ok: true });
    assert.throws(() => parseAIJSON('{"results":['));
});
test('on-open deadline survives refresh and is bounded by close time', () => {
    const paper = { started_at: '2026-10-08T10:00:00Z' };
    assert.equal(getExamDeadline({ time_limit: 45, timer_mode: 'on_open', available_until: '2026-10-08T10:30:00Z' }, paper), Date.parse('2026-10-08T10:30:00Z'));
    assert.equal(getExamDeadline({ time_limit: 45, timer_mode: 'on_open' }, paper), Date.parse('2026-10-08T10:45:00Z'));
    assert.equal(getExamDeadline({ time_limit: 45, timer_mode: 'on_assign', created_at: '2026-10-08T09:00:00Z' }, paper), Date.parse('2026-10-08T09:45:00Z'));
});
test('draft uploaded_at default never masquerades as a submitted paper', () => {
    const draft = { started_at: '2026-10-08T10:00:00Z', uploaded_at: '2026-10-08T10:00:00Z', mark: null };
    assert.equal(isPaperSubmitted(draft), false);
    assert.equal(canViewExamResults({ results_mode: 'immediate' }, draft), false);
});
test('results obey teacher release and closing time', () => {
    const paper = { submitted_at: '2026-10-08T10:00:00Z', mark: 0 };
    assert.equal(canViewExamResults({ results_mode: 'manual', results_visible: false }, paper), false);
    assert.equal(canViewExamResults({ results_mode: 'manual', results_visible: true }, paper), true);
    assert.equal(canViewExamResults({ results_mode: 'after_close' }, paper), false);
    assert.equal(canViewExamResults({ results_mode: 'after_close', available_until: '2026-10-08T11:00:00Z' }, paper, false, Date.parse('2026-10-08T10:30:00Z')), false);
    assert.equal(canViewExamResults({ results_mode: 'after_close', available_until: '2026-10-08T11:00:00Z' }, paper, false, Date.parse('2026-10-08T11:30:00Z')), true);
});
