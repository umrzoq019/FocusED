import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import config from '../next.config.mjs';

const rules = await config.headers();
const all = rules.find(rule => rule.source === '/(.*)');
assert.ok(all, 'site-wide header rule exists');
const header = name => all.headers.find(item => item.key.toLowerCase() === name.toLowerCase())?.value;

const csp = header('Content-Security-Policy');
assert.match(csp, /frame-ancestors 'self' https:\/\/web\.telegram\.org/, 'embedding stays limited to the app and Telegram');
for (const directive of ["object-src 'none'", "base-uri 'self'", "form-action 'self'"]) assert.ok(csp.includes(directive), directive);
assert.equal(header('X-Content-Type-Options'), 'nosniff');
assert.ok(header('Referrer-Policy'), 'referrer policy is set');
assert.match(header('Permissions-Policy'), /camera=\(\)/, 'camera stays off');

// The unused credit-forwarding proxy was removed; credits go through /api/ai-credits.
assert.equal(existsSync(new URL('../app/api/ai-credit/route.js', import.meta.url)), false, 'old ai-credit proxy is gone');
assert.equal(existsSync(new URL('../app/api/ai-credits/route.js', import.meta.url)), true);
console.log('security header tests passed');
