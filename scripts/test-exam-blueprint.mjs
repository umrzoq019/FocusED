import test from 'node:test';
import assert from 'node:assert/strict';
import { examBlueprintRequest, boundedChapterSources, validateExamBlueprint, validateExamReview } from '../app/lib/exam-blueprint.mjs';
import { validateDraftExam } from '../app/lib/exam-workspace.mjs';
const id = n => '00000000-0000-4000-8000-' + String(n).padStart(12, '0');
const course = { id: id(100), name: 'Ordered mathematics' };
const chapters = [1, 2, 3, 14].map(n => ({ id: id(n), course_id: course.id, title: 'Chapter ' + n, ord: n }));
const quote = 'A quadratic expression has degree two and may have two real roots.';
const lessons = chapters.map(row => ({ id: id(1000 + row.ord), subtopic_id: row.id, title: row.title, content: quote + ' Material for ' + row.title, ord: 10 }));
const selected = [id(1), id(2), id(3)];
const scope = boundedChapterSources(course, chapters, [...lessons, { id: id(2000), subtopic_id: id(1), title: 'Start here: syllabus, scope and study order', content: 'Chapter 14 integration must not leak into the selected source.' }], selected);
const raw = { questions: [{ sourceChapterId: id(1), sourceLessonId: id(1001), sourceQuote: quote }] };
const exam = { title: 'Original practice', totalMarks: 3, questions: [{ id: 1, type: 'short', text: 'Find the roots of x²−5x+6.', topic: 'Quadratics', marks: 3 }], markScheme: [{ questionId: 1, answers: '2 and 3', markAllocation: '1 for factorisation; 1 for each root.', totalMarks: 3 }] };

test('first-three-chapter sources never include chapter fourteen or the whole-course overview', () => {
    assert.deepEqual(scope.chapters.map(row => row.order), [1, 2, 3]);
    assert.equal(scope.lessons.length, 3); assert.ok(!JSON.stringify(scope).includes('Chapter 14'));
    assert.throws(() => boundedChapterSources(course, [{ ...chapters[0], course_id: id(999) }], lessons, [id(1)]));
});
test('out-of-range chapters, forged lesson mappings and unsupported source excerpts are rejected', () => {
    const result = validateExamBlueprint(structuredClone(exam), raw, { totalMarks: 3 }, scope);
    assert.equal(result.questions[0].sourceChapterId, id(1));
    for (const change of [{ sourceChapterId: id(14) }, { sourceLessonId: id(1014) }, { sourceChapterId: id(2) }, { sourceQuote: 'Invented source evidence that does not exist in the selected lesson.' }]) assert.throws(() => validateExamBlueprint(structuredClone(exam), { questions: [{ ...raw.questions[0], ...change }] }, { totalMarks: 3 }, scope));
});
test('requested totals and unique explicit chapter selections are checked before generation', () => {
    assert.deepEqual(examBlueprintRequest({ courseId: course.id, chapterIds: selected, totalMarks: 12 }, 3), { courseId: course.id, chapterIds: selected, totalMarks: 12 });
    for (const body of [{ totalMarks: 2 }, { totalMarks: 301 }, { totalMarks: 4.5 }, { courseId: course.id, chapterIds: [] }, { courseId: course.id, chapterIds: [id(1), id(1)] }, { context: 'Chapters 1–3 only' }]) assert.throws(() => examBlueprintRequest(body, 3));
});
test('teacher edits cannot silently change a fixed paper maximum before save or assignment', () => {
    assert.equal(validateDraftExam({ ...exam, metadata: { requestedTotalMarks: 3 } }).totalMarks, 3);
    assert.throws(() => validateDraftExam({ ...exam, metadata: { requestedTotalMarks: 40 } }), /exactly 40/);
});
test('a fabricated, missing or failed review does not become an approved draft', () => {
    const check = { questionId: 1, inScope: true, answerCorrect: true, rubricComplete: true, selfContained: true };
    assert.equal(validateExamReview({ questions: [check] }, exam).teacherReviewRequired, true);
    for (const review of [{}, { questions: [] }, { questions: [{ ...check, inScope: false }] }, { questions: [{ ...check, answerCorrect: 'true' }] }, { questions: [{ ...check, questionId: 14 }] }]) assert.throws(() => validateExamReview(review, exam));
});
