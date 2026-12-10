import assert from 'node:assert/strict';
import { mockExams } from '../content/mock-exams.mjs';
import { validateMockExam } from '../app/lib/mock-exam.mjs';
import { adaptiveContentRevision, adaptiveModule, adaptiveModuleResult, adaptiveModuleStart, buildAdaptiveSat, practiceScoreForSection, restoreAdaptiveRun, SAT_ADAPTIVE_STEPS, SAT_BREAK_MS } from '../app/lib/sat-adaptive.mjs';

const forms = buildAdaptiveSat(mockExams);
assert.deepEqual(SAT_ADAPTIVE_STEPS.map(step => [step.minutes, step.count]), [[32, 27], [32, 27], [35, 22], [35, 22]]);
const hard = exam => exam.questions.filter(question => question.difficulty === 'hard').length;
const correct = exam => Object.fromEntries(exam.questions.map(question => [question.id, question.answers[0]]));
for (const [kind, { first, foundation, stretch }] of Object.entries(forms)) {
    for (const form of [first, foundation, stretch]) assert.deepEqual(validateMockExam(form), []);
    assert.ok(hard(foundation) < hard(first) && hard(first) < hard(stretch), kind);
    for (const next of [foundation, stretch]) {
        assert.deepEqual(next.questions.map(question => question.domain), first.questions.map(question => question.domain));
        assert.equal(new Set([...first.questions, ...next.questions].map(question => question.id)).size, first.questions.length * 2);
    }
    const items = [first, stretch];
    const low = practiceScoreForSection(items.map(exam => ({ exam, answers: {} })));
    const high = practiceScoreForSection(items.map(exam => ({ exam, answers: correct(exam) })));
    assert.ok(low.point < high.point && low.low >= 200 && high.high <= 800);
}
const revision = adaptiveContentRevision(forms);
const startedAt = 1_800_000_000_000;
const run = { revision, id: '550e8400-e29b-41d4-a716-446655440000', startedAt, completed: [] };
for (let step = 0; step < 4; step++) {
    const start = adaptiveModuleStart(run);
    const exam = adaptiveModule(forms, step, run.completed);
    if (step === 1) assert.equal(exam, forms.rw.stretch);
    if (step === 2) assert.equal(start, run.completed[1].endedAt + SAT_BREAK_MS);
    if (step === 3) assert.equal(exam, forms.math.foundation);
    run.completed.push({ ...adaptiveModuleResult(exam, step === 0 ? correct(exam) : {}), endedAt: start + exam.minutes * 60000 });
}
const endedAt = run.completed.at(-1).endedAt;
assert.deepEqual(restoreAdaptiveRun(JSON.stringify(run), forms, revision, endedAt), run);
const mismatched = structuredClone(run);
mismatched.completed[1].slug = forms.rw.foundation.slug;
assert.equal(restoreAdaptiveRun(JSON.stringify(mismatched), forms, revision, endedAt), null);
assert.equal(restoreAdaptiveRun(JSON.stringify(run), forms, revision, startedAt + 86400001), null);
console.log('SAT adaptive routing, difficulty, score bounds and timer recovery verified.');
