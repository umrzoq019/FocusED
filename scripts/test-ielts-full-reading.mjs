import test from 'node:test';
import assert from 'node:assert/strict';
import { fullIeltsReadingMock as exam } from '../content/ielts-full-reading.mjs';
import { validateMockExam, createMockAttempt, mockResults, mockAnswerCorrect, changeMockAttempt } from '../app/lib/mock-exam.mjs';

test('Full Academic Reading rehearsal has three substantial passages, 40 unique questions and a 60-minute deadline', () => {
    assert.deepEqual(validateMockExam(exam), []);
    assert.equal(exam.minutes, 60); assert.equal(exam.questions.length, 40); assert.equal(exam.passages.length, 3);
    assert.deepEqual(exam.passages.map(passage => exam.questions.filter(question => question.passageId === passage.id).length), [13, 13, 14]);
    for (const passage of exam.passages) {
        const words = passage.paragraphs.map(row => row.text).join(' ').trim().split(/\s+/).length;
        assert.ok(words >= 650 && words <= 950, passage.title + ': substantial readable passage');
    }
    assert.match(exam.scope, /fictional/); assert.match(exam.scope, /not an official IELTS paper/);
    const attempt = createMockAttempt(exam, 'timed', 1000);
    assert.equal(attempt.deadline, 3601000);
    assert.equal(changeMockAttempt(attempt, () => { throw Error('Late changes must not execute.'); }, attempt.deadline).status, 'review');
});

test('Every key has exact paragraph evidence and each completion answer meets its two-word instruction', () => {
    const domains = new Set();
    for (const question of exam.questions) {
        domains.add(question.domain);
        const passage = exam.passages.find(row => row.id === question.passageId);
        assert.ok(question.evidence.length, question.id);
        for (const evidence of question.evidence) {
            const paragraph = passage.paragraphs.find(row => row.label === evidence.paragraph);
            assert.ok(paragraph?.text.includes(evidence.quote), question.id + ': exact supporting quote');
        }
        if (question.type === 'text') for (const answer of question.answers) {
            assert.equal(answer.split(' ').length, 2);
            assert.ok(passage.paragraphs.some(row => row.text.toLowerCase().includes(answer.toLowerCase())));
            assert.equal(mockAnswerCorrect(question, '  ' + answer.toUpperCase() + ' '), true);
            assert.equal(mockAnswerCorrect(question, 'extra ' + answer), false);
        }
    }
    assert.deepEqual([...domains].sort(), ['Matching headings', 'Multiple choice', 'Summary completion', 'True / False / Not given'].sort());
});

test('All 40 accepted keys produce 40 raw marks, omissions and wrong choices never earn marks', () => {
    const attempt = createMockAttempt(exam, 'untimed');
    for (const question of exam.questions) attempt.answers[question.id] = question.answers[0];
    assert.equal(mockResults(exam, attempt).correct, 40);
    delete attempt.answers[exam.questions[0].id];
    attempt.answers[exam.questions[1].id] = 'An incorrect answer';
    const result = mockResults(exam, attempt);
    assert.equal(result.correct, 38); assert.equal(result.unanswered, 1);
    assert.equal(Object.values(result.byDomain).reduce((sum, row) => sum + row.total, 0), 40);
});
