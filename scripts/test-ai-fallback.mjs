import test from 'node:test';
import assert from 'node:assert/strict';
import { withRateLimitRecovery } from '../app/lib/ai-recovery.mjs';
import { googleFallbackModels, DEFAULT_GOOGLE_MODEL, DEFAULT_GOOGLE_FALLBACKS } from '../app/lib/ai-model-defaults.mjs';

const fail = (statusCode, responseBody = '', extra = {}) => Object.assign(new Error('provider ' + statusCode), { statusCode, responseBody, ...extra });
const quota = () => fail(429, '{"quotaId":"GenerateRequestsPerDayPerProjectPerModel-FreeTier"}');
const perMinute = seconds => fail(429, `"retryDelay":"${seconds}s"`);
const noWait = async () => {};

test('a model out of its daily quota hands over to the next model', async () => {
    const calls = [];
    const result = await withRateLimitRecovery(async model => { calls.push(model); if (model === 'a') throw quota(); return 'from ' + model; }, { model: 'a', fallbackModels: ['b', 'c'], wait: noWait });
    assert.equal(result, 'from b'); assert.deepEqual(calls, ['a', 'b']);
});

test('the chain keeps going while models are limited, and the first unlimited one answers', async () => {
    const calls = [];
    const result = await withRateLimitRecovery(async model => { calls.push(model); if (model !== 'c') throw quota(); return 'c answered'; }, { model: 'a', fallbackModels: ['b', 'c'], wait: noWait });
    assert.equal(result, 'c answered'); assert.deepEqual(calls, ['a', 'b', 'c']);
});

test('a model that is not available is skipped, on the primary and on fallbacks', async () => {
    const calls = [];
    const result = await withRateLimitRecovery(async model => { calls.push(model); if (model !== 'good') throw fail(404, 'model not found'); return 'ok'; }, { model: 'typo', fallbackModels: ['gone', 'good'], wait: noWait });
    assert.equal(result, 'ok'); assert.deepEqual(calls, ['typo', 'gone', 'good']);
});

test('when every model is out of daily quota, the first error is reported as a daily quota', async () => {
    const first = quota();
    let n = 0;
    await assert.rejects(() => withRateLimitRecovery(async () => { throw n++ === 0 ? first : quota(); }, { model: 'a', fallbackModels: ['b', 'c'], wait: noWait }), error => error === first);
    assert.equal(n, 3);
});

test('when every model is limited per minute, a short delay is waited out once on the first model', async () => {
    const calls = [], waits = [];
    let round = 0;
    const result = await withRateLimitRecovery(async model => { calls.push(model); if (++round <= 2) throw perMinute(5); return 'ok'; }, { model: 'a', fallbackModels: ['b'], wait: async ms => waits.push(ms) });
    assert.equal(result, 'ok'); assert.deepEqual(calls, ['a', 'b', 'a']); assert.deepEqual(waits, [5250]);
});

test('a long provider delay is not waited out', async () => {
    const waits = [];
    await assert.rejects(() => withRateLimitRecovery(async () => { throw perMinute(90); }, { model: 'a', fallbackModels: ['b'], wait: async ms => waits.push(ms) }));
    assert.deepEqual(waits, []);
});

test('a busy server is retried once, then the next model is tried', async () => {
    const calls = [], waits = [];
    const result = await withRateLimitRecovery(async model => { calls.push(model); if (model === 'a') throw fail(503); return 'ok'; }, { model: 'a', fallbackModels: ['b'], wait: async ms => waits.push(ms) });
    assert.equal(result, 'ok'); assert.deepEqual(calls, ['a', 'a', 'b']); assert.deepEqual(waits, [1000]);
});

test('errors that another model would not fix are thrown at once', async () => {
    for (const status of [400, 401, 403]) {
        let n = 0;
        await assert.rejects(() => withRateLimitRecovery(async () => { n++; throw fail(status); }, { model: 'a', fallbackModels: ['b'], wait: noWait }));
        assert.equal(n, 1, 'status ' + status);
    }
    let n = 0;
    await assert.rejects(() => withRateLimitRecovery(async model => { n++; if (model === 'a') throw quota(); throw fail(400); }, { model: 'a', fallbackModels: ['b', 'c'], wait: noWait }));
    assert.equal(n, 2, 'a bad request on a fallback stops the chain');
});

test('duplicates, the primary model and the older single fallback setting are handled', async () => {
    const calls = [];
    await withRateLimitRecovery(async model => { calls.push(model); if (calls.length < 3) throw quota(); return 'ok'; }, { model: 'a', fallbackModels: ['a', 'models/b', 'b'], fallbackModel: 'c', wait: noWait });
    assert.deepEqual(calls, ['a', 'b', 'c']);
});

test('the fallback is reported so it can be logged', async () => {
    const seen = [];
    await withRateLimitRecovery(async model => { if (model === 'a') throw quota(); return 'ok'; }, { model: 'a', fallbackModels: ['b'], wait: noWait, onFallback: info => seen.push(info) });
    assert.deepEqual(seen, [{ from: 'a', to: 'b', status: 429 }]);
});

test('a cancelled request does not start another model', async () => {
    const controller = new AbortController(); controller.abort(new Error('timeout'));
    const calls = [];
    await assert.rejects(() => withRateLimitRecovery(async model => { calls.push(model); throw quota(); }, { model: 'a', fallbackModels: ['b'], signal: controller.signal, wait: noWait }), /timeout/);
    assert.deepEqual(calls, ['a']);
});

test('default fallbacks apply, skip the primary model, and can be switched off or replaced', () => {
    assert.deepEqual(googleFallbackModels(DEFAULT_GOOGLE_MODEL, {}), [...DEFAULT_GOOGLE_FALLBACKS]);
    assert.deepEqual(googleFallbackModels('gemini-flash-lite-latest', {}), []);
    assert.deepEqual(googleFallbackModels('x', { AI_FALLBACK_MODELS: 'none' }), []);
    assert.deepEqual(googleFallbackModels('x', { AI_FALLBACK_MODELS: 'OFF', AI_FALLBACK_MODEL: 'y' }), []);
    assert.deepEqual(googleFallbackModels('x', { AI_FALLBACK_MODELS: 'models/a, b ,a,x' }), ['a', 'b']);
    assert.deepEqual(googleFallbackModels('x', { AI_FALLBACK_MODEL: 'models/legacy' }), ['legacy']);
    assert.deepEqual(googleFallbackModels('x', { AI_FALLBACK_MODELS: 'a,b,c,d,e' }), ['a', 'b', 'c']);
});

test('model names from the environment are validated', () => {
    assert.deepEqual(googleFallbackModels('x', { AI_FALLBACK_MODELS: 'ok-1.5, bad name,../evil,?key=1,fine_2' }), ['ok-1.5', 'fine_2']);
});

test('the default model written in serverAuth.js matches the shared constant', async () => {
    const { readFileSync } = await import('node:fs');
    const source = readFileSync(new URL('../app/lib/serverAuth.js', import.meta.url), 'utf8');
    assert.ok(source.includes(`'${DEFAULT_GOOGLE_MODEL}'`), 'serverAuth.js default model differs from DEFAULT_GOOGLE_MODEL');
});
