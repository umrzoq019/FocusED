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
