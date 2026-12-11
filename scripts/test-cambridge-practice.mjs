import assert from 'node:assert/strict';
import { cambridgeQuestions } from '../content/cambridge-question-index.mjs';
import { readCambridgeProgress, searchCambridgeQuestions } from '../app/lib/cambridge-topical-search.mjs';
import { parseCambridgeRubric } from '../app/lib/cambridge-rubric.mjs';
import { normalizePlannedGrade, planStructuredGrading } from '../app/lib/exam-grading.mjs';

const find = (filters, progress) => searchCambridgeQuestions(cambridgeQuestions, filters, progress);
assert.equal(cambridgeQuestions.length, 62);
assert.equal(new Set(cambridgeQuestions.map(row => row.id)).size, cambridgeQuestions.length);
assert.ok(cambridgeQuestions.every(row => /^https:\/\/www\.cambridgeinternational\.org\/Images\/.*\.pdf#page=\d+$/.test(row.url)));
assert.deepEqual(find({ query: 'polarization', code: '9702', difficulty: 'hard' }).map(row => row.number), [5]);
assert.deepEqual(find({ query: 'rounding', level: 'igcse', year: '2025' }).map(row => row.number), [2]);
assert.equal(find({ code: '9709', year: '2022' }).length, 0);
assert.equal(find({ code: '9701', level: 'advanced', year: '2024' }).length, 35);
assert.equal(find({ code: '9701', level: 'as' }).length, 26);
assert.equal(find({ code: '9701', level: 'a2' }).length, 9);
assert.deepEqual(find({ code: '9701', paper: '41', query: 'electrochemical' }).map(row => row.number), [4]);
assert.ok(find({ code: '9701', paper: '11', query: 'redox' }).some(row => row.number === 11));
assert.ok(find({ code: '9701' }).every(row => row.schemeUrl && row.schemeUrl.includes('mark-scheme')));
const progress = readCambridgeProgress({ getItem: () => JSON.stringify({ '9702-02-2022-5': 'wrong', '0580-02-2025-2': 'fake', other: 'mastered' }) }, 'key', cambridgeQuestions);
assert.deepEqual(progress, { '9702-02-2022-5': 'wrong' });
assert.deepEqual(find({ status: 'wrong' }, progress).map(row => row.id), ['9702-02-2022-5']);
assert.equal(find({ status: 'unattempted' }, progress).length, cambridgeQuestions.length - 1);

const rubric = parseCambridgeRubric('Q1(a) | M1 | Uses 2x = 8\n1(a) | A1 | Gives x = 4 | M1');
assert.equal(rubric.totalMarks, 2);
assert.equal(rubric.questions[0].id, '1(a)');
assert.deepEqual(rubric.markScheme[0].criteria[1].requires, ['M1']);
assert.throws(() => parseCambridgeRubric('1(a) | A1 | Correct result | M1'), /earlier point/);
assert.throws(() => parseCambridgeRubric('1 | M1 | Method\n1 | M1 | Another method'), /unique code/);
const plan = planStructuredGrading({ ...rubric, studentAnswers: { '1(a)': '2x = 8, so x = 4' } });
const method = { criterionId: 'M1', marksAwarded: 1, marksAvailable: 1, feedback: 'Correct setup.', evidence: '2x = 8' };
const accuracy = { criterionId: 'A1', marksAwarded: 1, marksAvailable: 1, feedback: 'Correct value.', evidence: 'x = 4' };
const grade = (marksAwarded, criteriaResults) => ({
    results: [{ questionId: '1(a)', marksAwarded, marksAvailable: 2, feedback: 'Review the criteria.', criteriaResults }],
    overallFeedback: 'Detailed rubric review.',
});
assert.equal(normalizePlannedGrade(grade(2, [method, accuracy]), plan).totalAwarded, 2);
assert.throws(() => normalizePlannedGrade(grade(1, [{ ...method, marksAwarded: 0, evidence: '' }, accuracy]), plan), /dependent point/);
assert.throws(() => normalizePlannedGrade(grade(2, [method, { ...accuracy, evidence: 'x = 5' }]), plan), /supporting student evidence/);
console.log('Cambridge question filters, saved status, marking prerequisites and evidence passed.');
