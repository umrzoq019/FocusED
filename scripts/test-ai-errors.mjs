import test from 'node:test';
import assert from 'node:assert/strict';
import { describeAIError } from '../app/lib/ai-errors.mjs';

test('provider errors never disclose upstream secrets or request URLs', () => {
    const secret = 'private-key-that-must-never-reach-clients';
    for (const statusCode of [400, 401, 403, 404, 429, 500, 503]) {
        const result = describeAIError({ statusCode, message: secret, responseBody: `https://provider.invalid?key=${secret}` });
        assert(!JSON.stringify(result).includes(secret));
        assert(!JSON.stringify(result).includes('provider.invalid'));
        assert(result.status >= 400);
    }
});
test('retired model and exhausted provider quota have different actionable messages', () => {
    assert.match(describeAIError({ lastError: { statusCode: 404 } }).message, /model is unavailable/);
    assert.match(describeAIError({ lastError: { statusCode: 429 } }).message, /quota or rate limit/);
});
test('bounded provider timeouts keep saved classroom work available for review', () => {
    const result = describeAIError({ name: 'TimeoutError' });
    assert.equal(result.status, 504);
    assert.match(result.message, /saved work/);
});

import { providerRetryDelayMs, isDailyQuota } from '../app/lib/ai-errors.mjs';
import { withRateLimitRecovery } from '../app/lib/ai-recovery.mjs';
const limited = (extra = {}) => Object.assign(new Error('limited'), { statusCode: 429, ...extra });
test('Provider retry hints are read from headers and Google error bodies', () => {
    assert.equal(providerRetryDelayMs(limited({ responseHeaders: { 'retry-after': '7' } })), 7000);
    assert.equal(providerRetryDelayMs(limited({ responseBody: '{"error":{"details":[{"retryDelay":"34s"}]}}' })), 34000);
    assert.equal(providerRetryDelayMs(limited({ responseBody: 'Please retry in 12.4s.' })), 12400);
    assert.equal(providerRetryDelayMs(limited()), null);
    assert.equal(providerRetryDelayMs({ lastError: limited({ responseHeaders: { 'retry-after': '3' } }) }), 3000);
});
test('Rate-limit messages tell people how long to wait and separate daily quotas', () => {
    assert.match(describeAIError(limited({ responseBody: '"retryDelay":"34s"' })).message, /about 34 seconds/);
    assert.match(describeAIError(limited({ responseBody: 'GenerateRequestsPerDayPerProjectPerModel' })).message, /today/);
    assert.equal(isDailyQuota(limited({ responseBody: 'quota per day exhausted' })), true);
    assert.match(describeAIError(limited()).message, /quota or rate limit/);
});
test('A short provider delay is waited out once, then the request succeeds', async () => {
    const calls = [], waits = [];
    const result = await withRateLimitRecovery(async model => { calls.push(model); if (calls.length === 1) throw limited({ responseHeaders: { 'retry-after': '2' } }); return 'ok'; }, { model: 'a', fallbackModel: '', wait: async ms => waits.push(ms) });
    assert.equal(result, 'ok'); assert.deepEqual(calls, ['a', 'a']); assert.deepEqual(waits, [2250]);
});
test('A fallback model is tried before waiting, and its answer is used', async () => {
    const calls = [], waits = [];
    const result = await withRateLimitRecovery(async model => { calls.push(model); if (model === 'a') throw limited({ responseHeaders: { 'retry-after': '30' } }); return model; }, { model: 'a', fallbackModel: 'models/b', wait: async ms => waits.push(ms) });
    assert.equal(result, 'b'); assert.deepEqual(calls, ['a', 'b']); assert.deepEqual(waits, []);
});
test('Long waits, daily quotas and unrelated errors fail straight away; server errors retry once', async () => {
    for (const error of [limited({ responseHeaders: { 'retry-after': '90' } }), limited({ responseBody: 'PerDay' }), limited(), Object.assign(new Error('bad'), { statusCode: 400 })]) {
        let n = 0; await assert.rejects(() => withRateLimitRecovery(async () => { n++; throw error; }, { model: 'a', fallbackModel: '', wait: async () => {} })); assert.equal(n, 1);
    }
    let n = 0; assert.equal(await withRateLimitRecovery(async () => { if (++n === 1) throw Object.assign(new Error('busy'), { statusCode: 503 }); return 'ok'; }, { model: 'a', wait: async () => {} }), 'ok'); assert.equal(n, 2);
    let m = 0; await assert.rejects(() => withRateLimitRecovery(async () => { m++; throw Object.assign(new Error('busy'), { statusCode: 503 }); }, { model: 'a', wait: async () => {} })); assert.equal(m, 2);
});
test('A cancelled request stops waiting', async () => {
    const controller = new AbortController(); controller.abort(new Error('timeout'));
    await assert.rejects(() => withRateLimitRecovery(async () => { throw limited({ responseHeaders: { 'retry-after': '1' } }); }, { model: 'a', fallbackModel: '', signal: controller.signal }), /timeout/);
});
