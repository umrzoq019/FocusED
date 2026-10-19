import test from 'node:test';
import assert from 'node:assert/strict';
import { assessmentReadiness, assessmentInputSummary, assessmentReviewCopy } from '../app/lib/assessment-readiness.mjs';

const paper = { title: 'Original worked practice', questions: [{ id: 1, type: 'short', text: 'Evaluate 3 × 4.', marks: 2, parts: null }, { id: 2, type: 'structured', text: 'Explain both steps.', marks: 3, parts: [{ label: '(a)', text: 'State the rule.', marks: 1 }, { label: '(b)', text: 'Apply the rule.', marks: 2 }] }], markScheme: [{ questionId: 1, answers: '12.', totalMarks: 2, markAllocation: 'One for the method; one for the correct result.' }, { questionId: 2, answers: '(a) The rule. (b) A justified application.', totalMarks: 3, markAllocation: '(a) One for naming the rule. (b) Two for applying it.' }], totalMarks: 5, metadata: { requestedTotalMarks: 5 } };

test('Readiness uses real question/rubric validation and reports remaining target marks without mutating a paper', () => {
    const before = JSON.stringify(paper), summary = assessmentReadiness(paper);
    assert.equal(summary.ready, true); assert.equal(summary.completeQuestions, 2); assert.equal(summary.allocatedMarks, 5); assert.equal(summary.marksRemaining, 0);
    const changed = structuredClone(paper); changed.metadata.requestedTotalMarks = 8;
    const mismatch = assessmentReadiness(changed); assert.equal(mismatch.ready, false); assert.equal(mismatch.completeQuestions, 2); assert.equal(mismatch.marksRemaining, 3);
    assert.equal(JSON.stringify(paper), before);
});

test('Incomplete question and marking fields are linked to the affected question instead of a generic success count', () => {
    const changed = structuredClone(paper); changed.questions[0].text = ''; changed.markScheme[1].markAllocation = '';
    const summary = assessmentReadiness(changed);
    assert.equal(summary.ready, false); assert.equal(summary.completeQuestions, 0);
    assert.ok(summary.rows[0].issues.includes('Add the question text.')); assert.ok(summary.rows[1].issues.includes('Explain how the marks are awarded.'));
    assert.equal(assessmentReadiness(null).ready, false); assert.equal(assessmentReadiness(null).rows.length, 0);
});

test('Malformed structured and ambiguous MCQ questions cannot look ready merely because fields contain text', () => {
    const changed = structuredClone(paper); changed.questions[1].parts[1].marks = 1;
    assert.equal(assessmentReadiness(changed).rows[1].complete, false);
    const mcq = { ...structuredClone(paper), questions: [{ id: 1, type: 'mcq', text: 'Choose one.', marks: 1, options: ['A) One', 'B) Two'] }], markScheme: [{ questionId: 1, answers: 'A or B', totalMarks: 1, markAllocation: 'One for the answer.' }], metadata: {} };
    assert.equal(assessmentReadiness(mcq).rows[0].complete, false);
});

test('Typed coverage separates partial structured work, blank questions and attachment evidence without inventing marks', () => {
    assert.deepEqual(assessmentInputSummary(paper, { 1: '12', '2_(a)': 'The rule.' }, 1), { total: 2, complete: 1, partial: 1, blank: 0, attachments: 1 });
    assert.deepEqual(assessmentInputSummary(paper, {}, 2), { total: 2, complete: 0, partial: 0, blank: 2, attachments: 2 });
    assert.deepEqual(assessmentInputSummary(null), { total: 0, complete: 0, partial: 0, blank: 0, attachments: 0 });
});

test('Review controls have complete wording in all five existing interface languages', () => {
    const keys = Object.keys(assessmentReviewCopy.en);
    for (const language of ['en', 'uz', 'ru', 'ko', 'zh']) { assert.deepEqual(Object.keys(assessmentReviewCopy[language]), keys); assert.ok(Object.values(assessmentReviewCopy[language]).every(value => typeof value === 'string' && value.trim())); }
});
