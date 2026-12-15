import test from 'node:test';
import assert from 'node:assert/strict';
import { weakestDomain, recordCoachAttempt, readCoachAttempts, hasCoachRecord } from '../app/lib/coach-attempts.mjs';
import { localStudyRecord } from '../app/lib/focused-ai-client.mjs';
import { performanceSummary } from '../app/lib/focused-ai.mjs';

const memory = () => { const data = new Map(); return { getItem: k => data.has(k) ? data.get(k) : null, setItem: (k, v) => data.set(k, String(v)), removeItem: k => data.delete(k) }; };

test('the weakest topic is the lowest share correct among topics with two or more questions', () => {
    assert.equal(weakestDomain({ Algebra: { correct: 3, scored: 4 }, Geometry: { correct: 1, scored: 4 }, Tiny: { correct: 0, scored: 1 } }), 'Geometry');
    assert.equal(weakestDomain({ Algebra: { correct: 4, scored: 4 } }), '');
    assert.equal(weakestDomain({}), '');
});

test('attempts are kept per student, newest first, capped, and reach the coach summary', () => {
    const storage = memory();
    for (let i = 0; i < 15; i++) recordCoachAttempt(storage, 'u1', { title: 'Set ' + i, score: i % 5, total: 5, weakest: 'Algebra' });
    recordCoachAttempt(storage, 'u1', { title: 'Bad', score: NaN, total: 5 });
    const rows = readCoachAttempts(storage, 'u1');
    assert.equal(rows.length, 12);
    assert.equal(rows[0].title, 'Set 14');
    assert.deepEqual(readCoachAttempts(storage, 'u2'), []);
    assert.ok(hasCoachRecord(storage, 'u1'));
    const record = localStudyRecord(storage, 'u1');
    assert.equal(record.attempts.length, 12);
    const summary = performanceSummary({ attempts: record.attempts });
    assert.match(summary, /Set 14: 4\/5 \(weakest: Algebra\)/);
});
