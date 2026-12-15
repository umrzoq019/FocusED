import assert from 'node:assert/strict';
import { MAX_PRACTICE_ANSWERS, PracticeXpError, gradePracticeAnswers, practiceQuestion } from '../app/lib/practice-xp.mjs';
import { mockExams } from '../content/mock-exams.mjs';

let passed = 0;
const test = (name, run) => { run(); passed++; console.log('PASS ' + name); };
const all = mockExams.flatMap(exam => exam.questions);
const choice = all.find(question => question.type === 'choice'), numeric = all.find(question => question.type === 'numeric');

test('every catalog question can be found by id on the server', () => {
    assert.equal(new Set(all.map(question => question.id)).size, all.length);
    for (const question of all) assert.equal(practiceQuestion(question.id), question);
    assert.equal(practiceQuestion('not-a-question'), null);
});

test('answers are graded on the server; blanks count as wrong attempts; unknown ids are skipped', () => {
    const wrong = choice.options.find(option => !choice.answers.includes(option));
    const rows = gradePracticeAnswers({ [choice.id]: choice.answers[0], [numeric.id]: '', 'unknown-id': 'A' });
    assert.deepEqual(rows, [{ question_id: choice.id, correct: true }, { question_id: numeric.id, correct: false }]);
    assert.deepEqual(gradePracticeAnswers({ [choice.id]: wrong }), [{ question_id: choice.id, correct: false }]);
    assert.deepEqual(gradePracticeAnswers({ [numeric.id]: numeric.answers[0] }), [{ question_id: numeric.id, correct: true }]);
});

test('malformed or oversized submissions are refused', () => {
    for (const bad of [null, [], 'x', {}, { 'bad id!': 'A' }, { [choice.id]: 4 }, { [choice.id]: 'x'.repeat(1001) }]) assert.throws(() => gradePracticeAnswers(bad), PracticeXpError);
    const many = Object.fromEntries(all.slice(0, MAX_PRACTICE_ANSWERS + 1).map(question => [question.id, '']));
    assert.throws(() => gradePracticeAnswers(many), PracticeXpError);
});

console.log(`Practice XP: ${passed}/${passed} checks passed.`);
