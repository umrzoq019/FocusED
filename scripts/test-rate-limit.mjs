import assert from 'node:assert/strict';
import { createLimiter, promoLimiter } from '../app/lib/rate-limit.js';

const request = ip => new Request('https://example.test/api', { headers: { 'x-forwarded-for': ip } });
const realNow = Date.now;
let clock = 1_000_000;
Date.now = () => clock;
try {
    // Allows the configured number of calls, then blocks with a retry hint.
    const limiter = createLimiter(3, 60_000);
    for (let i = 0; i < 3; i++) assert.equal(limiter(request('1.1.1.1')).ok, true);
    const blocked = limiter(request('1.1.1.1'));
    assert.equal(blocked.ok, false);
    assert.equal(blocked.retryAfter, 60);
    // Another caller is not affected, and the window resets.
    assert.equal(limiter(request('2.2.2.2')).ok, true);
    clock += 60_001;
    assert.equal(limiter(request('1.1.1.1')).ok, true);

    // An explicit identity wins over the address, so one account cannot hide behind many networks.
    const byAccount = createLimiter(2, 60_000);
    assert.equal(byAccount(request('3.3.3.3'), 'user:a').ok, true);
    assert.equal(byAccount(request('4.4.4.4'), 'user:a').ok, true);
    assert.equal(byAccount(request('5.5.5.5'), 'user:a').ok, false);

    // Promo codes: 8 attempts per account in ten minutes.
    for (let i = 0; i < 8; i++) assert.equal(promoLimiter(request('6.6.6.6'), 'promo:account-1').ok, true, `attempt ${i + 1}`);
    assert.equal(promoLimiter(request('7.7.7.7'), 'promo:account-1').ok, false);
    assert.equal(promoLimiter(request('6.6.6.6'), 'promo:account-2').ok, true);
    clock += 10 * 60_000 + 1;
    assert.equal(promoLimiter(request('6.6.6.6'), 'promo:account-1').ok, true);

    // Expired entries from many distinct callers are swept instead of accumulating.
    const wide = createLimiter(1, 1_000);
    for (let i = 0; i < 5100; i++) wide(request('9.9.' + (i >> 8) + '.' + (i & 255)));
    clock += 5_000;
    assert.equal(wide(request('8.8.8.8')).ok, true);
    assert.equal(wide(request('9.9.0.0')).ok, true, 'an expired caller starts a fresh window');
} finally { Date.now = realNow; }
console.log('rate limit tests passed');
