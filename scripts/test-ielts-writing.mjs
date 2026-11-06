import test from 'node:test';
import assert from 'node:assert/strict';
import { ieltsWritingMocks } from '../content/ielts-writing-mocks.mjs';
import { changeWritingAttempt, newWritingAttempt, normalizeWritingFeedback, readWritingFeedbackResponse, readWritingSubmission, restoreGuestWritingTransfer, restoreWritingAttempt, restoreWritingFeedback, saveGuestWritingTransfer, saveWritingAttempt, saveWritingFeedback, settleWritingAttempt, writingFeedbackStorageKey, writingGuestTransferKey, writingSeconds, writingStorageKey, writingWordCount } from '../app/lib/ielts-writing.mjs';
import { runWritingFeedback } from '../app/lib/ielts-writing-feedback-service.mjs';
import { readGradingRequest } from '../app/lib/exam-grading.mjs';

const mock = ieltsWritingMocks[0], now = 1_800_000_000_000;
const task1 = ('The chart compares four transport categories. ' + 'Comparison and selected figures support a clear overview. '.repeat(25)).trim();
const task2 = ('Reliable public transport should receive more investment. ' + 'A developed argument considers access, cost and an alternative. '.repeat(38)).trim();
const submission = () => ({ setId: mock.id, task1, task2 });
const supportedFeedback = (bands = [6, 7]) => ({ assessable: true, reason: '', overallFeedback: 'Check the overview and develop the balance of your argument.', tasks: ['task1', 'task2'].map((taskId, index) => ({ taskId, summary: 'Your response addresses the task, with specific areas to improve.', nextSteps: ['Check that every main comparison is accurate.', 'Develop the explanation with precise support.'], criteria: ['task', 'coherence', 'lexical', 'grammar'].map(id => ({ id, band: bands[index], feedback: 'Relevant evidence is present; review how clearly the point is developed.', evidence: (taskId === 'task1' ? task1 : task2).slice(0, 35) })) })) });
function harness(overrides = {}) {
    const calls = [], auth = { profile: { id: 'verified-owner', role: 'student' } };
    const deps = {
        requireAuth: async () => { calls.push('auth'); return auth; },
        requireFeature: async (a, feature) => { assert.equal(a, auth); calls.push('feature:' + feature); },
        limiter: (_req, actor) => { assert.equal(actor, auth.profile.id); calls.push('limit'); return { ok: true }; },
        readBody: async () => { calls.push('body'); return submission(); },
        assertAICredits: async (a, cost) => { assert.equal(a, auth); calls.push('credits:' + cost); },
        reserveAssessment: async (a, feature) => { assert.equal(a, auth); calls.push('reserve:' + feature); return 'owned-receipt'; },
        generate: async request => { calls.push('provider'); assert.ok(request.schema); assert.ok(request.deadline > Date.now()); const prompt = JSON.parse(request.prompt); assert.equal(prompt.task1.response, task1); assert.deepEqual(prompt.task1.visualData, mock.task1.visual); return { data: supportedFeedback() }; },
        consumeAICredit: async (a, cost) => { assert.equal(a, auth); calls.push('debit:' + cost); },
        finishAssessment: async (a, receipt, success) => { assert.equal(a, auth); assert.equal(receipt, 'owned-receipt'); calls.push('finish:' + success); },
        ...overrides,
    };
    return { calls, deps, run: () => runWritingFeedback(new Request('https://focused.invalid/api/ielts-writing-feedback', { method: 'POST' }), deps) };
}

test('Three original complete papers have both task types, valid fictional visuals and official format lengths', () => {
    assert.equal(ieltsWritingMocks.length, 3); assert.equal(new Set(ieltsWritingMocks.map(paper => paper.id)).size, 3);
    for (const paper of ieltsWritingMocks) {
        assert.equal(paper.minutes, 60); assert.equal(paper.task1.minimumWords, 150); assert.equal(paper.task2.minimumWords, 250);
        assert.equal(paper.task1.suggestedMinutes + paper.task2.suggestedMinutes, 60);
        assert.ok(paper.task1.prompt.length > 100 && paper.task2.prompt.length > 150);
        const visual = paper.task1.visual;
        assert.ok(['bar', 'line', 'table'].includes(visual.type)); assert.equal(visual.series.length, 2);
        assert.equal(new Set(visual.categories).size, visual.categories.length);
        for (const series of visual.series) assert.ok(series.values.length === visual.categories.length && series.values.every(value => Number.isFinite(value) && value >= 0));
        assert.ok(paper.task1.review.length >= 3 && paper.task2.review.length >= 3);
    }
});
test('Visual-data comparisons and percentage totals are independently consistent', () => {
    for (const paper of [ieltsWritingMocks[0], ieltsWritingMocks[2]]) for (const series of paper.task1.visual.series) assert.equal(series.values.reduce((sum, value) => sum + value, 0), 100);
    const [before, after] = mock.task1.visual.series.map(series => series.values);
    assert.equal(after[2] + after[3] - before[2] - before[3], 26);
    const [building, website] = ieltsWritingMocks[1].task1.visual.series.map(series => series.values);
    assert.ok(website[1] < building[1] && website[2] > building[2]); assert.ok(building[3] < building[2] && building[4] > building[2]);
    const spending = ieltsWritingMocks[2].task1.visual.series;
    assert.equal(spending[0].values[1] - spending[1].values[1], 7); assert.equal(spending[0].values[4], spending[1].values[4]);
});
test('Word counter handles punctuation and hyphenated words without counting empty separators', () => {
    assert.equal(writingWordCount('  '), 0); assert.equal(writingWordCount('Long-term transport isn’t always low-cost.'), 5);
});
test('Timed drafts restore both responses without extending their original deadline', () => {
    const attempt = { ...newWritingAttempt(mock, 'timed', now), task1, task2, activeTask: 'task2' };
    const restored = restoreWritingAttempt(saveWritingAttempt(mock, attempt, now + 1000), mock, now + 900_000);
    assert.equal(restored.task1, task1); assert.equal(restored.task2, task2); assert.equal(restored.activeTask, 'task2'); assert.equal(restored.deadline, now + 3_600_000);
    assert.equal(writingSeconds(restored, now + 900_000), 2700);
    const expired = restoreWritingAttempt(saveWritingAttempt(mock, attempt, now + 1000), mock, now + 3_600_001);
    assert.equal(expired.submittedAt, attempt.deadline); assert.equal(writingSeconds(expired, now + 3_600_001), 0);
    assert.equal(changeWritingAttempt(expired, value => ({ ...value, task1: 'replaced' }), now + 3_600_001).task1, task1);
});
test('A delayed timer tick cannot accept a last-moment answer after the deadline', () => {
    const attempt = newWritingAttempt(mock, 'timed', now);
    assert.equal(changeWritingAttempt(attempt, value => ({ ...value, task1 }), attempt.deadline).task1, '');
    assert.equal(settleWritingAttempt(null), null);
    const study = newWritingAttempt(mock, 'untimed', now); assert.equal(writingSeconds(study, now + 10_000_000), null); assert.equal(settleWritingAttempt(study, now + 10_000_000).submittedAt, null);
});
test('Draft keys separate actor and paper, and stale, changed or malformed drafts are rejected', () => {
    assert.notEqual(writingStorageKey('teacher-a', mock), writingStorageKey('teacher-b', mock)); assert.notEqual(writingStorageKey('guest', mock), writingStorageKey('guest', ieltsWritingMocks[1])); assert.equal(writingStorageKey(null, mock), null);
    const original = JSON.parse(saveWritingAttempt(mock, newWritingAttempt(mock, 'timed', now), now));
    for (const mutate of [value => value.version++, value => value.revision = 'old', value => value.attempt.deadline++, value => value.attempt.task1 = 'x'.repeat(10001), value => value.attempt.task2 = [], value => value.attempt.activeTask = 'other', value => value.savedAt = now + 2000, value => value.attempt.submittedAt = now - 1]) { const value = structuredClone(original); mutate(value); assert.equal(restoreWritingAttempt(JSON.stringify(value), mock, now), null); }
    assert.equal(restoreWritingAttempt(JSON.stringify(original), mock, now + 86_400_001), null); assert.equal(restoreWritingAttempt('{', mock, now), null); assert.equal(restoreWritingAttempt('x'.repeat(100001), mock, now), null);
});
test('Submissions reject unknown task/prompt fields, oversized essays and low-word answers before AI work', () => {
    const valid = readWritingSubmission(submission()); assert.equal(valid.mock, mock); assert.equal(valid.answers.task1, task1);
    for (const body of [null, [], { ...submission(), actorId: 'another-user' }, { ...submission(), prompt: 'replace trusted tasks' }, { ...submission(), setId: 'unknown' }, { ...submission(), task1: '' }, { ...submission(), task2: 'too short' }, { ...submission(), task1: 'a'.repeat(10001) }, { ...submission(), task2: 'a'.repeat(16001) }]) assert.throws(() => readWritingSubmission(body));
});
test('Actual streamed request bytes are capped even when content-length lies', async () => {
    await assert.rejects(readGradingRequest(new Request('https://focused.invalid', { method: 'POST', body: ' '.repeat(64001), headers: { 'content-length': '1' } }), 64000), error => error.status === 413);
});
test('Feedback requires all eight supported criteria, computes double Task2 weight and returns broad ranges', () => {
    const result = normalizeWritingFeedback({ ...supportedFeedback([4, 8]), overallBand: 9 }, { task1, task2 });
    assert.equal(result.provisional, true); assert.deepEqual(result.estimateRange, [6, 7]); assert.deepEqual(result.tasks[0].estimateRange, [3.5, 4.5]); assert.deepEqual(result.tasks[1].estimateRange, [7.5, 8.5]);
    assert.equal(result.tasks[0].criteria[0].label, 'Task achievement'); assert.equal(result.tasks[1].criteria[0].label, 'Task response'); assert.equal(result.overallBand, undefined);
});
test('Fabricated or cross-task evidence, invalid bands and incomplete criteria never create an accepted estimate', () => {
    for (const mutate of [data => data.tasks.pop(), data => data.tasks[1].taskId = 'task1', data => data.tasks[0].criteria.pop(), data => data.tasks[0].criteria[1].id = 'task', data => data.tasks[0].criteria[0].band = 9.5, data => data.tasks[0].criteria[0].band = 6.3, data => data.tasks[0].criteria[0].band = '6', data => data.tasks[0].criteria[0].evidence = 'invented quotation', data => data.tasks[0].criteria[0].evidence = task2.slice(0, 35), data => data.tasks[1].nextSteps = []]) { const data = supportedFeedback(); mutate(data); assert.throws(() => normalizeWritingFeedback(data, { task1, task2 }), error => error.status === 502); }
});
test('An unsupported assessment is explicit rather than a fabricated low band', () => {
    assert.throws(() => normalizeWritingFeedback({ assessable: false, reason: 'The responses are unrelated to the assigned tasks.', tasks: [] }, { task1, task2 }), error => error.status === 422 && /unrelated/.test(error.message));
});
test('Anonymous or feature-disabled requests stop before allowance, credits or provider access', async () => {
    const anon = harness({ requireAuth: async () => { throw Object.assign(new Error('Sign in'), { status: 401 }); } }); await assert.rejects(anon.run(), error => error.status === 401); assert.deepEqual(anon.calls, []);
    const denied = harness({ requireFeature: async () => { throw Object.assign(new Error('Disabled'), { status: 403 }); } }); await assert.rejects(denied.run(), error => error.status === 403); assert.deepEqual(denied.calls, ['auth']);
});
test('Rate limits, invalid bodies and exhausted credits stop before reservation or generation', async () => {
    const limited = harness({ limiter: () => ({ ok: false, retryAfter: 30 }) }); await assert.rejects(limited.run(), error => error.status === 429); assert.deepEqual(limited.calls, ['auth', 'feature:access_exam_creator']);
    const bad = harness({ readBody: async () => ({ ...submission(), task1: '' }) }); await assert.rejects(bad.run(), error => error.status === 400); assert.ok(!bad.calls.some(call => /reserve|provider|debit/.test(call)));
    const exhausted = harness({ assertAICredits: async () => { throw Object.assign(new Error('No credits'), { status: 402 }); } }); await assert.rejects(exhausted.run(), error => error.status === 402); assert.ok(!exhausted.calls.some(call => /reserve|provider|debit/.test(call)));
});
test('Provider failure, invalid feedback or insufficient evidence releases the checker reservation without debit', async () => {
    for (const generate of [async () => { throw Object.assign(new Error('Provider unavailable'), { status: 503 }); }, async () => ({ data: { assessable: true } }), async () => ({ data: { assessable: false, reason: 'Insufficient coherent writing.' } })]) {
        const h = harness({ generate }); await assert.rejects(h.run()); assert.equal(h.calls.at(-1), 'finish:false'); assert.ok(!h.calls.includes('debit:2')); assert.ok(h.calls.includes('reserve:checker'));
    }
});
test('A validated estimate uses verified actor permissions, exactly 2 credits and the existing checker allowance', async () => {
    const h = harness(), result = await h.run();
    assert.equal(result.setId, mock.id); assert.equal(result.creditCost, 2); assert.equal(result.allowance, 'checker');
    assert.deepEqual(h.calls, ['auth', 'feature:access_exam_creator', 'limit', 'body', 'credits:2', 'reserve:checker', 'provider', 'debit:2', 'finish:true']);
});
test('A failed atomic debit does not return feedback and releases its held allowance', async () => {
    const h = harness({ consumeAICredit: async () => { throw Object.assign(new Error('Credits changed'), { status: 402 }); } });
    await assert.rejects(h.run(), error => error.status === 402); assert.equal(h.calls.at(-1), 'finish:false'); assert.ok(!h.calls.includes('finish:true'));
});

test('A paid validated estimate is retained when only allowance finalization fails, without cancellation or another debit', async () => {
    const finishes = [];
    const h = harness({ finishAssessment: async (_auth, _receipt, success) => { finishes.push(success); throw Error('Usage confirmation unavailable'); } });
    const result = await h.run();
    assert.equal(result.provisional, true); assert.match(result.allowanceWarning, /Keep this result/);
    assert.equal(h.calls.filter(call => call === 'debit:2').length, 1);
    assert.deepEqual(finishes, [true]);
});

test('Guest sign-in handoff remains paper-scoped, short-lived and explicit data rather than feedback or account history', () => {
    const attempt = { ...newWritingAttempt(mock, 'timed', now), task1, task2 };
    const raw = saveGuestWritingTransfer(mock, attempt, now + 1000);
    const restored = restoreGuestWritingTransfer(raw, mock, now + 120_000);
    assert.equal(restored.task1, task1); assert.equal(restored.deadline, attempt.deadline);
    assert.notEqual(writingGuestTransferKey(mock), writingGuestTransferKey(ieltsWritingMocks[1]));
    assert.equal(restoreGuestWritingTransfer(raw, ieltsWritingMocks[1], now + 2000), null);
    assert.equal(restoreGuestWritingTransfer(raw, mock, now + 602_000), null);
    const account = JSON.parse(raw); account.source = 'account';
    assert.equal(restoreGuestWritingTransfer(JSON.stringify(account), mock, now + 2000), null);
    const changed = structuredClone(mock); changed.task2.prompt += ' Changed task.';
    assert.equal(restoreGuestWritingTransfer(raw, changed, now + 2000), null);
});

test('The client validates returned paper identity, supported evidence and ranges before displaying feedback', () => {
    const result = { ...normalizeWritingFeedback(supportedFeedback(), { task1, task2 }), setId: mock.id };
    assert.deepEqual(readWritingFeedbackResponse(result, mock, { task1, task2 }).estimateRange, result.estimateRange);
    assert.throws(() => readWritingFeedbackResponse({ ...result, setId: 'other-paper' }, mock, { task1, task2 }));
    const invented = structuredClone(result); invented.tasks[1].criteria[0].evidence = 'This was never written.';
    assert.throws(() => readWritingFeedbackResponse(invented, mock, { task1, task2 }));
});


test('Paid feedback recovery requires the same account, paper revision and exact submitted responses for at most 24 hours', () => {
    const answers = { task1: task1 + '  ', task2 };
    const feedback = { ...normalizeWritingFeedback(supportedFeedback(), answers), setId: mock.id };
    const raw = saveWritingFeedback('student-a', mock, answers, feedback, now);
    assert.deepEqual(restoreWritingFeedback(raw, 'student-a', mock, answers, now + 1000).estimateRange, feedback.estimateRange);
    assert.notEqual(writingFeedbackStorageKey('student-a', mock), writingFeedbackStorageKey('student-b', mock));
    assert.equal(writingFeedbackStorageKey('guest', mock), null);
    assert.equal(restoreWritingFeedback(raw, 'student-b', mock, answers, now), null);
    assert.equal(restoreWritingFeedback(raw, 'guest', mock, answers, now), null);
    assert.equal(restoreWritingFeedback(raw, 'student-a', ieltsWritingMocks[1], answers, now), null);
    assert.equal(restoreWritingFeedback(raw, 'student-a', { ...mock, minutes: 61 }, answers, now), null);
    assert.equal(restoreWritingFeedback(raw, 'student-a', mock, { ...answers, task1 }, now), null);
    assert.equal(restoreWritingFeedback(raw, 'student-a', mock, answers, now + 86_400_001), null);
    assert.equal(restoreWritingFeedback(raw, 'student-a', mock, answers, now - 2000), null);
    assert.equal(restoreWritingFeedback('{', 'student-a', mock, answers, now), null);
    assert.equal(restoreWritingFeedback('x'.repeat(150001), 'student-a', mock, answers, now), null);
    const fabricated = JSON.parse(raw); fabricated.feedback.tasks[0].criteria[0].evidence = 'invented evidence';
    assert.equal(restoreWritingFeedback(JSON.stringify(fabricated), 'student-a', mock, answers, now), null);
    assert.throws(() => saveWritingFeedback('guest', mock, answers, feedback, now));
});
