import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { CONTACT_RECIPIENT, CONTACT_COLUMNS, validateContact, contactMailto, deliverContact } from '../app/lib/contact.mjs';
import { OAUTH_PROVIDERS, PHONE_SIGN_IN_READY, normalizePhone, safeAuthDestination, publicProviderSettings } from '../app/lib/provider-auth.mjs';

const outcomes = [];
async function test(name, action) { try { await action(); outcomes.push({ name, pass: true }); console.log('PASS ' + name); } catch (error) { outcomes.push({ name, pass: false, error: error.message }); console.log('FAIL ' + name + ': ' + error.message); } }
const valid = () => ({ requestId: randomUUID(), name: '  Test learner  ', email: ' LEARNER@EXAMPLE.COM ', subject: ' Platform support ', message: 'First line.\r\nSecond line of the enquiry.', website: '' });
const fixture = () => ({ id: randomUUID(), sender_name: 'Test learner', sender_email: 'learner@example.com', subject: 'Support request', message: 'A saved message for an offline delivery test.', delivery_status: 'queued' });
// Models the atomic conditional update that claims a single delivery. It never
// contacts a network or changes real configuration.
function database(row, failure = '') {
    const log = [];
    return { row, log, from(table) {
        assert.equal(table, 'contact_requests'); let payload, projected = false; const filters = [];
        const query = { update(value) { payload = value; return this; }, eq(column, value) { filters.push([column, [value]]); return this; }, in(column, values) { filters.push([column, values]); return this; }, select(columns) { assert.equal(columns, CONTACT_COLUMNS); projected = true; return this; }, maybeSingle() { return this.execute(); }, then(resolve, reject) { return this.execute().then(resolve, reject); }, async execute() {
            log.push({ payload, filters }); const claiming = payload.delivery_status === 'sending';
            if (failure === 'claim' && claiming || failure === 'receipt' && !claiming) return { data: null, error: { message: 'Offline database failure' } };
            if (!row || !filters.every(([column, values]) => values.includes(row[column]))) return { data: null, error: null };
            Object.assign(row, payload); return { data: projected ? { ...row } : null, error: null };
        } }; return query;
    } };
}
const config = { key: 're_OFFLINE_TEST_KEY_ONLY', from: 'support@example.com' };
await test('Contact validation normalizes replies and message newlines without retaining arbitrary recipients', () => {
    const input = { ...valid(), to: 'other@example.com', delivery_status: 'sent' }, output = validateContact(input);
    assert.equal(output.sender_name, 'Test learner'); assert.equal(output.sender_email, 'learner@example.com'); assert.equal(output.subject, 'Platform support'); assert.equal(output.message, 'First line.\nSecond line of the enquiry.');
    assert.deepEqual(Object.keys(output).sort(), ['id', 'sender_name', 'sender_email', 'subject', 'message'].sort());
});
await test('Malformed payloads, honeypot submissions and non-UUID references are rejected', () => {
    for (const bad of [null, [], 'message', { ...valid(), website: 'spam' }, { ...valid(), requestId: 'not-a-uuid' }]) assert.throws(() => validateContact(bad));
});
await test('Contact email and subject reject newline header injection', () => {
    for (const bad of [{ ...valid(), email: 'person@example.com\r\nBcc: victim@example.com' }, { ...valid(), subject: 'Help\nBcc: victim@example.com' }, { ...valid(), email: '<person@example.com>' }]) assert.throws(() => validateContact(bad));
});
await test('Contact message size and empty-field validation is enforced', () => {
    for (const bad of [{ ...valid(), name: 'A' }, { ...valid(), subject: 'Hi' }, { ...valid(), message: 'short' }, { ...valid(), message: 'x'.repeat(8001) }, { ...valid(), message: 'valid length\u0000but invalid null' }]) assert.throws(() => validateContact(bad));
    assert.equal(validateContact({ ...valid(), message: 'x'.repeat(8000) }).message.length, 8000);
});
await test('Mailto links keep the fixed recipient and encode punctuation safely', () => {
    const link = contactMailto({ name: 'A & B', email: 'person@example.com', subject: 'Help & advice?', message: 'First\nSecond #line' });
    const parsed = new URL(link); assert.equal(parsed.pathname, CONTACT_RECIPIENT); assert.equal(parsed.searchParams.get('subject'), 'Help & advice?'); assert.match(parsed.searchParams.get('body'), /A & B/); assert.match(parsed.searchParams.get('body'), /Second #line/);
});
await test('Public contact column projection omits the private throttle key', () => { assert.equal(CONTACT_COLUMNS.split(',').includes('rate_key'), false); });
await test('OAuth settings publish only the supported strict-boolean provider flags', () => {
    assert.deepEqual(OAUTH_PROVIDERS, ['google', 'github', 'apple']);
    assert.deepEqual(publicProviderSettings({ external: { google: true, github: 'true', apple: false, custom: true }, secret: 'never publish', phone_enabled: true }), { providers: { google: true, github: false, apple: false }, phone: false });
});
await test('Unavailable providers are disabled and deferred SMS remains hidden even if enabled upstream', () => {
    assert.equal(PHONE_SIGN_IN_READY, false); assert.deepEqual(publicProviderSettings(null), { providers: { google: false, github: false, apple: false }, phone: false }); assert.equal(publicProviderSettings({ phone_enabled: true }).phone, false);
});
await test('International phone normalization preserves E.164 numbers and rejects invalid input', () => {
    assert.equal(normalizePhone('+998 (90) 123-45-67'), '+998901234567'); for (const value of ['901234567', '+012345678', '+998abc123456', '+123', '+1234567890123456']) assert.throws(() => normalizePhone(value));
});
await test('Auth return destinations preserve safe local routes with query and fragment', () => { assert.equal(safeAuthDestination('/university?tab=shortlist#saved'), '/university?tab=shortlist#saved'); });
await test('Auth return destinations reject external, scheme-relative and control-character redirects', () => { for (const value of ['https://example.com', '//example.com', '/\\example.com', '/safe\nroute', null]) assert.equal(safeAuthDestination(value), '/dashboard'); });
await test('Auth return destinations avoid login, register and callback loops', () => { for (const value of ['/login?next=/university', '/register', '/auth/callback#token']) assert.equal(safeAuthDestination(value), '/dashboard'); });
await test('Missing mail configuration leaves the saved message queued without querying or sending', async () => {
    let calls = 0; const db = database(fixture()); const result = await deliverContact(db, db.row.id, {}, async () => { calls++; });
    assert.equal(result.deliveryStatus, 'queued'); assert.equal(result.configured, false); assert.equal(calls, 0); assert.equal(db.log.length, 0);
});
await test('Partial mail configuration cannot start delivery', async () => { for (const partial of [{ key: config.key }, { from: config.from }]) { const db = database(fixture()); await deliverContact(db, db.row.id, partial, () => { throw new Error('Must not send'); }); assert.equal(db.log.length, 0); } });
await test('Accepted offline delivery records its receipt and uses only the fixed recipient', async () => {
    const db = database(fixture()); const result = await deliverContact(db, db.row.id, config, async (url, request) => {
        assert.equal(url, 'https://api.resend.com/emails'); const body = JSON.parse(request.body); assert.deepEqual(body.to, [CONTACT_RECIPIENT]); assert.equal(body.reply_to, db.row.sender_email); assert.equal(request.headers['Idempotency-Key'], 'focused-contact-' + db.row.id); assert.ok(request.signal); return { ok: true, json: async () => ({ id: 'offline-receipt' }) };
    }); assert.equal(result.deliveryStatus, 'sent'); assert.equal(db.row.provider_id, 'offline-receipt'); assert.ok(Number.isFinite(Date.parse(db.row.sent_at)));
});
await test('Concurrent delivery attempts claim once and emit one offline provider request', async () => {
    const db = database(fixture()); let calls = 0; const send = async () => { calls++; await new Promise(resolve => setTimeout(resolve, 10)); return { ok: true, json: async () => ({ id: 'offline-concurrent' }) }; };
    const results = await Promise.all([deliverContact(db, db.row.id, config, send), deliverContact(db, db.row.id, config, send)]); assert.equal(calls, 1); assert.deepEqual(results.map(value => value.deliveryStatus).sort(), ['sent', 'unchanged']);
});
await test('Sent and uncertain records cannot be implicitly delivered again', async () => {
    for (const status of ['sent', 'sending', 'uncertain']) { const db = database({ ...fixture(), delivery_status: status }); let calls = 0; const result = await deliverContact(db, db.row.id, config, async () => { calls++; }); assert.equal(result.deliveryStatus, 'unchanged'); assert.equal(calls, 0); }
});
await test('An explicit provider refusal is recorded as failed and can be retried', async () => {
    const db = database(fixture()); assert.equal((await deliverContact(db, db.row.id, config, async () => ({ ok: false, json: async () => ({ error: 'Offline refusal' }) }))).deliveryStatus, 'failed');
    assert.equal((await deliverContact(db, db.row.id, config, async () => ({ ok: true, json: async () => ({ id: 'offline-retry' }) }))).deliveryStatus, 'sent');
});
await test('Transport failure becomes uncertain rather than triggering a blind retry', async () => { const db = database(fixture()); const result = await deliverContact(db, db.row.id, config, async () => { throw new Error('Offline connection lost'); }); assert.equal(result.deliveryStatus, 'uncertain'); assert.equal(db.row.delivery_status, 'uncertain'); });
await test('A success response without a verifiable receipt is treated as uncertain', async () => {
    for (const body of [{}, { id: 123 }, { id: 'x'.repeat(201) }]) { const db = database(fixture()); assert.equal((await deliverContact(db, db.row.id, config, async () => ({ ok: true, json: async () => body }))).deliveryStatus, 'uncertain'); }
});
await test('Unreadable success receipts are treated as uncertain', async () => { const db = database(fixture()); assert.equal((await deliverContact(db, db.row.id, config, async () => ({ ok: true, json: async () => { throw new Error('Offline malformed receipt'); } }))).deliveryStatus, 'uncertain'); });
await test('Claim failure preserves the queued message and sends nothing', async () => { const db = database(fixture(), 'claim'); await assert.rejects(deliverContact(db, db.row.id, config, () => { throw new Error('Must not send'); }), /saved message remains/); assert.equal(db.row.delivery_status, 'queued'); });
await test('Receipt persistence failure reports uncertainty after a provider accepts', async () => { const db = database(fixture(), 'receipt'); assert.equal((await deliverContact(db, db.row.id, config, async () => ({ ok: true, json: async () => ({ id: 'offline-persist-failure' }) }))).deliveryStatus, 'uncertain'); });

const require = createRequire(import.meta.url), swc = require('next/dist/build/swc'); await swc.loadBindings();
const code = (await swc.transform(readFileSync('app/api/auth/providers/route.js', 'utf8'), { filename: 'app/api/auth/providers/route.js', jsc: { parser: { syntax: 'ecmascript' } }, module: { type: 'commonjs' } })).code;
function providersRoute(fetcher) { const module = { exports: {} }; vm.runInNewContext(code, { module, exports: module.exports, process: { env: { NEXT_PUBLIC_SUPABASE_URL: 'https://project.example', NEXT_PUBLIC_SUPABASE_ANON_KEY: 'offline-anon-key' } }, AbortSignal, fetch: fetcher, require: name => name.endsWith('/provider-auth.mjs') ? { publicProviderSettings } : require(name) }); return module.exports; }
await test('Actual provider endpoint publishes sanitized flags with no-store caching', async () => {
    const handler = providersRoute(async (url, options) => { assert.equal(url, 'https://project.example/auth/v1/settings'); assert.equal(options.cache, 'no-store'); return { ok: true, json: async () => ({ external: { google: true }, phone_enabled: true, private_field: 'do not expose' }) }; });
    const response = await handler.GET(), body = await response.json(); assert.equal(response.status, 200); assert.equal(response.headers.get('cache-control'), 'no-store'); assert.deepEqual(body, { success: true, providers: { google: true, github: false, apple: false }, phone: false });
});
await test('Actual provider endpoint reports discovery failures without claiming providers are available', async () => {
    for (const fetcher of [async () => ({ ok: false }), async () => { throw new Error('Offline discovery failure'); }]) { const response = await providersRoute(fetcher).GET(); assert.equal(response.status, 503); const body = await response.json(); assert.equal(body.success, false); assert.equal(body.providers, undefined); }
});
console.log(JSON.stringify({ passed: outcomes.filter(value => value.pass).length, total: outcomes.length, failures: outcomes.filter(value => !value.pass) }, null, 2));
if (outcomes.some(value => !value.pass)) process.exitCode = 1;
