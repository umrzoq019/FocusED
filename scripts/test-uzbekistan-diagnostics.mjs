import assert from 'node:assert/strict';
import { uzbekistanDiagnostics } from '../content/uzbekistan-diagnostics.mjs';
import { createMockAttempt, mockResults, validateMockExam } from '../app/lib/mock-exam.mjs';
import { mockAttemptStorageKey, mockExamRevision, restoreMockAttempt, serializeMockAttempt } from '../app/lib/mock-attempt-storage.mjs';
import { buildAssessmentExam, assessmentHref, assessmentTopics, assessmentTracks } from '../app/lib/uzbekistan-assessments.mjs';
import { createPracticeReport, objectiveReportItems, readPracticeReport } from '../app/lib/practice-report.mjs';
import { parentMessage } from '../app/lib/mock-report.mjs';

assert.deepEqual(Object.keys(uzbekistanDiagnostics), ['4', '7', '9', '11']);
assert.deepEqual(Object.keys(assessmentTracks), Object.keys(uzbekistanDiagnostics));
const languages = ['en', 'uz', 'ru'];
const started = Date.parse('2026-12-11T09:00:00+05:00');
function checkText(text, description) {
    for (const locale of languages) assert.ok(text?.[locale]?.trim(), description + ' ' + locale);
}

for (const [grade, bank] of Object.entries(uzbekistanDiagnostics)) {
    const exam = buildAssessmentExam(grade, bank);
    assert.deepEqual(validateMockExam(exam), []);
    assert.notEqual(mockAttemptStorageKey('guest', exam), mockAttemptStorageKey('student', exam));
    assert.ok(bank.questions.length >= 10);
    checkText(assessmentTracks[grade].title, 'title');
    checkText(assessmentTracks[grade].description, 'description');
    for (const question of bank.questions) {
        assert.ok(question.id.startsWith('g' + grade + '-'));
        assert.ok(Number.isInteger(question.correct) && question.correct >= 0 && question.correct < 4);
        assert.equal(question.options.length, 4);
        checkText(question.prompt, question.id + ' prompt');
        checkText(question.explanation, question.id + ' explanation');
        checkText(assessmentTopics[question.domain], question.id + ' topic');
        for (const locale of languages) {
            const options = question.options.map(option => typeof option === 'string' ? option : option?.[locale]);
            assert.ok(options.every(option => option?.trim()), question.id + ' ' + locale);
            assert.equal(new Set(options).size, 4, question.id + ' ' + locale);
        }
    }
    const revision = mockExamRevision(bank);
    const attempt = createMockAttempt(exam, 'timed', started);
    const answers = Object.fromEntries(exam.questions.map(question => [question.id, question.answers[0]]));
    assert.equal(mockResults(exam, { ...attempt, answers }).correct, exam.questions.length);
    const [first] = exam.questions;
    const partial = { ...attempt, answers: { [first.id]: answers[first.id] } };
    const raw = serializeMockAttempt(exam, partial, started + 1000, revision);
    assert.equal(restoreMockAttempt(raw, exam, started + 2000, revision).deadline, attempt.deadline);
    assert.equal(restoreMockAttempt(raw, exam, started + 2000, 'different bank'), null);
    const completed = restoreMockAttempt(raw, exam, attempt.deadline + 500, revision);
    assert.equal(completed.reason, 'expired');
    assert.equal(completed.endedAt, attempt.deadline);
    assert.deepEqual(completed.answers, partial.answers);
    const openedAt = attempt.deadline + 1000;
    const items = objectiveReportItems(exam, completed.answers);
    const snapshot = readPracticeReport(JSON.stringify({ title: exam.title, assessmentGrade: grade, items, openedAt, finishedAt: completed.endedAt }), openedAt);
    for (const locale of languages) {
        const report = createPracticeReport(snapshot, 'Practice', 'General', locale);
        assert.equal(report.graded[0].correct, 1);
        assert.equal(report.graded[0].unanswered, bank.questions.length - 1);
        assert.equal(report.title, assessmentTracks[grade].title[locale]);
        assert.equal(report.key.questions[0].topic, assessmentTopics[first.domain][locale]);
        assert.equal(report.practiceUrl, 'https://focused-edu.vercel.app' + assessmentHref(grade));
        assert.ok(parentMessage(report.graded[0], { language: locale, practiceUrl: report.practiceUrl }).endsWith(report.practiceUrl));
    }
}

console.log('Four trilingual assessment sets, timed recovery, grading and localized practice reports passed.');
