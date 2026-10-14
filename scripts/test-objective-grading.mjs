import test from 'node:test';
import assert from 'node:assert/strict';
import { gradeObjectiveAnswers } from '../app/lib/objective-grading.mjs';
const questions = [{ id: 1, type: 'mcq', text: 'What is 2 + 2?', marks: 2, options: ['A) 3', 'B) 4', 'C) 5'] }, { id: 2, type: 'mcq', text: 'What is 3 + 3?', marks: 1, options: ['A) 5', 'B) 6', 'C) 7'] }];
const markScheme = [{ questionId: 1, answers: 'B) 4' }, { questionId: 2, answers: 'Option B' }];

test('objective grading awards exact full marks with actual selected options', () => {
    const grade = gradeObjectiveAnswers({ questions, markScheme, studentAnswers: { 1: '4', 2: 'B' } });
    assert.equal(grade.totalAwarded, 3); assert.equal(grade.totalAvailable, 3);
    assert.equal(grade.gradingMethod, 'objective'); assert.equal(grade.reviewRequired, true);
});
test('missing and wrong answers receive zero with the rubric preserved', () => {
    const grade = gradeObjectiveAnswers({ questions, markScheme, studentAnswers: { 1: 'A) 3' } });
    assert.equal(grade.totalAwarded, 0); assert.match(grade.results[0].feedback, /B\) 4/);
});
test('ambiguous, incomplete and prose answer keys require AI or teacher review', () => {
    for (const answers of ['B or C', 'The correct answer is B because 2 + 2 = 4', '']) {
        assert.equal(gradeObjectiveAnswers({ questions, markScheme: [{ questionId: 1, answers }, markScheme[1]], studentAnswers: {} }), null);
    }
    assert.equal(gradeObjectiveAnswers({ questions, markScheme: markScheme.slice(0, 1), studentAnswers: {} }), null);
    assert.equal(gradeObjectiveAnswers({ questions, markScheme: [...markScheme, markScheme[0]], studentAnswers: {} }), null);
    assert.equal(gradeObjectiveAnswers({ questions, markScheme: [{ ...markScheme[0], totalMarks: 99 }, markScheme[1]], studentAnswers: {} }), null);
});
test('mixed papers and duplicate options cannot be silently marked as objective', () => {
    assert.equal(gradeObjectiveAnswers({ questions: [questions[0], { ...questions[1], type: 'short' }], markScheme, studentAnswers: {} }), null);
    assert.equal(gradeObjectiveAnswers({ questions: [{ ...questions[0], options: ['B) 3', 'B) 4'] }], markScheme: [markScheme[0]], studentAnswers: {} }), null);
    assert.equal(gradeObjectiveAnswers({ questions: [{ ...questions[0], options: ['A) 4', 'B) 4'] }], markScheme: [{ questionId: 1, answers: '4' }], studentAnswers: {} }), null);
});
