import test from 'node:test';
import assert from 'node:assert/strict';
import { ieltsReadingExpansion as exams } from '../content/ielts-reading-expansion.mjs';
import { fullIeltsReadingMock } from '../content/ielts-full-reading.mjs';
import { validateMockExam, createMockAttempt, changeMockAttempt, mockAnswerCorrect, mockResults } from '../app/lib/mock-exam.mjs';
import { mockExamRevision, serializeMockAttempt, restoreMockAttempt } from '../app/lib/mock-attempt-storage.mjs';

test('Two added papers each supply three substantial passages and a complete 40-question/60-minute format', () => {
    assert.equal(exams.length, 2);
    const ids = new Set(fullIeltsReadingMock.questions.map(question => question.id));
    for (const exam of exams) {
        assert.deepEqual(validateMockExam(exam), []);
        assert.equal(exam.kind, 'reading'); assert.equal(exam.minutes, 60);
        assert.equal(exam.questions.length, 40); assert.equal(exam.passages.length, 3);
        assert.deepEqual(exam.passages.map(passage => exam.questions.filter(question => question.passageId === passage.id).length), [13, 13, 14]);
        assert.match(exam.scope, /fictional original/); assert.match(exam.scope, /not an official IELTS paper/);
        for (const passage of exam.passages) {
            const words = passage.paragraphs.map(paragraph => paragraph.text).join(' ').trim().split(/\s+/).length;
            assert.ok(words >= 700 && words <= 900, passage.id + ': ' + words + ' words');
            assert.equal(new Set(passage.paragraphs.map(paragraph => paragraph.label)).size, passage.paragraphs.length);
        }
        for (const question of exam.questions) { assert.ok(!ids.has(question.id), question.id + ': globally distinct'); ids.add(question.id); }
    }
});

test('All 80 keys have exact evidence, bounded completion answers and complete explanations', () => {
    for (const exam of exams) for (const question of exam.questions) {
        const passage = exam.passages.find(passage => passage.id === question.passageId);
        assert.ok(question.prompt.length > 25, question.id + ': complete question wording');
        assert.ok(question.explanation.length > 50, question.id + ': explanation beyond an answer label');
        assert.ok(question.evidence.length >= 1);
        for (const evidence of question.evidence) {
            const paragraph = passage.paragraphs.find(paragraph => paragraph.label === evidence.paragraph);
            assert.ok(evidence.quote.length >= 20);
            assert.ok(paragraph?.text.includes(evidence.quote), question.id + ': verbatim evidence');
        }
        if (question.type === 'text') {
            assert.equal(question.domain, question.prompt.startsWith('Copy the two-word') ? 'Short-answer questions' : 'Sentence completion');
            assert.equal(question.maxWords, 2);
            for (const answer of question.answers) {
                assert.ok(answer.split(/\s+/).length <= 2);
                assert.ok(question.evidence.some(evidence => evidence.quote.includes(answer)), question.id + ': answer in evidence');
                assert.equal(mockAnswerCorrect(question, '  ' + answer.toUpperCase() + '  '), true);
                assert.equal(mockAnswerCorrect(question, 'irrelevant ' + answer), false);
            }
        }
    }
});

test('Each passage mixes tasks and heading keys are unique with unused distractors', () => {
    const expected = ['Matching headings', 'Multiple choice', 'Sentence completion', 'Short-answer questions', 'True / False / Not given'].sort();
    for (const exam of exams) {
        assert.deepEqual([...new Set(exam.questions.map(question => question.domain))].sort(), expected);
        for (const passage of exam.passages) {
            const questions = exam.questions.filter(question => question.passageId === passage.id);
            assert.ok(new Set(questions.map(question => question.domain)).size >= 3);
            const headings = questions.filter(question => question.domain === 'Matching headings');
            if (headings.length) {
                assert.equal(new Set(headings.map(question => question.answers[0])).size, headings.length);
                assert.equal(new Set(headings.map(question => question.evidence[0].paragraph)).size, headings.length);
                assert.ok(headings[0].options.length > headings.length);
                for (const question of headings) {
                    assert.deepEqual(question.options, headings[0].options);
                    assert.ok(question.prompt.includes('paragraph ' + question.evidence[0].paragraph));
                }
            }
        }
        const information = exam.questions.filter(question => question.domain === 'True / False / Not given');
        for (const response of ['True', 'False', 'Not given']) assert.ok(information.some(question => question.answers[0] === response));
    }
    const multipleChoice = exams.flatMap(exam => exam.questions.filter(question => question.domain === 'Multiple choice'));
    assert.deepEqual([...new Set(multipleChoice.map(question => question.options.indexOf(question.answers[0])))].sort(), [0, 1, 2, 3]);
});

test('Both complete accepted-answer sets mark 40/40, while omissions and incorrect responses never gain marks', () => {
    const source = JSON.stringify(exams);
    for (const exam of exams) {
        const attempt = createMockAttempt(exam, 'untimed', 1000);
        for (const question of exam.questions) attempt.answers[question.id] = question.answers[0];
        assert.equal(mockResults(exam, attempt).correct, 40);
        delete attempt.answers[exam.questions[0].id];
        attempt.answers[exam.questions[1].id] = 'A deliberately incorrect heading';
        const result = mockResults(exam, attempt);
        assert.equal(result.correct, 38); assert.equal(result.unanswered, 1);
        assert.equal(Object.values(result.byDomain).reduce((sum, group) => sum + group.total, 0), 40);
    }
    assert.equal(JSON.stringify(exams), source, 'Marking does not mutate authored content.');
});

test('Expanded papers use continuous deadlines and preserve valid drafts without accepting a changed key', () => {
    for (const exam of exams) {
        const attempt = createMockAttempt(exam, 'timed', 1000);
        attempt.answers[exam.questions[0].id] = exam.questions[0].answers[0];
        assert.equal(attempt.deadline, 3_601_000);
        const raw = serializeMockAttempt(exam, attempt, 2000);
        const restored = restoreMockAttempt(raw, exam, 3000);
        assert.equal(restored.deadline, attempt.deadline);
        assert.equal(restored.answers[exam.questions[0].id], exam.questions[0].answers[0]);
        assert.equal(restoreMockAttempt(raw, exam, attempt.deadline).reason, 'expired');
        assert.equal(changeMockAttempt(attempt, () => { throw Error('Late edits must not run.'); }, attempt.deadline).status, 'review');
        const edited = structuredClone(exam); edited.questions[0].explanation += ' A reviewed update.';
        assert.notEqual(mockExamRevision(edited), mockExamRevision(exam));
        assert.equal(restoreMockAttempt(raw, edited, 3000), null);
    }
});
