import test from 'node:test';
import { mockExams } from '../content/mock-exams.mjs';
import { inlineAnswerParts, readingResponseKind, readingQuestionGroups } from '../app/lib/ielts-exam-layout.mjs';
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


test('Inline completion blanks retain every character around the actual answer position', () => {
    for (const prompt of ['Teacher: Helen ____', 'Price: £____', 'Arrives on ____ May', '____ at the start', 'Two ____ blanks ____ remain authored', 'A question without a blank?', 'a_b remains an identifier']) {
        const parts = inlineAnswerParts(prompt);
        if (parts.hasBlank) {
            const originalBlank = /_{3,}/.exec(prompt)[0];
            assert.equal(parts.before + originalBlank + parts.after, prompt);
        } else assert.deepEqual(parts, { before: prompt, after: '', hasBlank: false });
    }
    assert.deepEqual(inlineAnswerParts('Arrives on ____ May'), { before: 'Arrives on ', after: ' May', hasBlank: true });
    assert.deepEqual(inlineAnswerParts(null), { before: '', after: '', hasBlank: false });
});

test('Reading question documents preserve all authored questions, numbering and headings by passage', () => {
    for (const paper of mockExams.filter(paper => paper.kind === 'reading')) for (const passage of paper.passages) {
        const groups = readingQuestionGroups(paper, passage.id);
        const items = groups.flatMap(group => group.items);
        const expected = paper.questions.map((question,index) => ({ question,index })).filter(item => item.question.passageId === passage.id);
        assert.deepEqual(items, expected, paper.slug + ' ' + passage.id);
        assert.equal(new Set(items.map(item => item.question.id)).size, expected.length);
        for (const group of groups) {
            assert.equal(group.from, group.items[0].index + 1);
            assert.equal(group.to, group.items.at(-1).index + 1);
            assert.ok(group.instructions.length > 10);
            for (const item of group.items) assert.equal(readingResponseKind(item.question), group.kind);
            if (group.kind === 'heading') assert.deepEqual(group.options, group.items[0].question.options);
        }
    }
});

test('Question response shape uses inline blanks, compact judgements and full stored heading values', () => {
    assert.equal(readingResponseKind({type:'text',prompt:'A ____ suffix'}),'completion');
    assert.equal(readingResponseKind({type:'text',prompt:'Which location?'}),'short');
    assert.equal(readingResponseKind({type:'choice',options:['True','False','Not given']}),'judgement');
    assert.equal(readingResponseKind({type:'choice',options:['Yes','No','Not given']}),'judgement');
    assert.equal(readingResponseKind({type:'choice',options:['False friends','True meaning','Not given']}),'choice');
    const heading = exam.questions.find(question => question.domain === 'Matching headings');
    assert.equal(readingResponseKind(heading),'heading');
    assert.equal(mockAnswerCorrect(heading,heading.answers[0]),true);
    assert.equal(mockAnswerCorrect(heading,heading.answers[0].split('.')[0]),false);
});
