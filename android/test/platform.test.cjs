const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '../..');
const workerSource = fs.readFileSync(path.join(root, 'public/sw.js'), 'utf8');

function worker({ offline, fetchFailure = false, keys = [] } = {}) {
    const handlers = new Map();
    const calls = { opened: [], added: [], deleted: [], matched: [], fetched: [] };
    const response = new Response('live account response', { headers: { 'Cache-Control': 'no-store' } });
    const context = {
        Request, Response, URL,
        self: { location: { origin: 'https://focused-edu.vercel.app' }, addEventListener: (name, callback) => handlers.set(name, callback) },
        caches: {
            open: async name => { calls.opened.push(name); return { add: async request => calls.added.push(request.url) }; },
            keys: async () => keys,
            delete: async name => { calls.deleted.push(name); return true; },
            match: async (name, options) => { calls.matched.push({ name, options }); return offline; },
        },
        fetch: async request => { calls.fetched.push(request); if (fetchFailure) throw new Error('offline'); return response; },
    };
    // Service-worker Request permits same-origin relative URLs; Node's Request requires a base.
    context.Request = class extends Request { constructor(url, options) { super(new URL(url, context.self.location.origin), options); } };
    vm.runInNewContext(workerSource, context);
    return { handlers, calls, response };
}

async function request(app, overrides = {}) {
    let result;
    const event = { request: { url: 'https://focused-edu.vercel.app/dashboard', method: 'GET', mode: 'navigate', ...overrides }, respondWith: promise => { result = promise; } };
    app.handlers.get('fetch')(event);
    return result;
}

test('offline installation saves only the public reconnect page', async () => {
    const app = worker();
    let done;
    app.handlers.get('install')({ waitUntil: promise => { done = promise; } });
    await done;
    assert.deepEqual(app.calls.added, ['https://focused-edu.vercel.app/offline.html']);
    assert.equal(app.calls.opened.length, 1);
});

test('private navigations remain network-only and the server response is returned unchanged', async () => {
    const app = worker();
    const result = await request(app);
    assert.equal(result, app.response);
    assert.equal(result.headers.get('Cache-Control'), 'no-store');
    assert.equal(app.calls.fetched.length, 1);
    assert.equal(app.calls.opened.length, 0);
    assert.equal(app.calls.matched.length, 0);
});

test('offline navigation returns the public reconnect screen without saving the request', async () => {
    const fallback = new Response('Reconnect to FocusED');
    const app = worker({ offline: fallback, fetchFailure: true });
    assert.equal(await request(app), fallback);
    assert.equal(app.calls.matched[0].name, '/offline.html');
    assert.equal(app.calls.opened.length, 0);
});

test('API calls, assets, writes and other origins are outside the worker response path', async () => {
    const app = worker({ fetchFailure: true });
    for (const value of [{ url: 'https://focused-edu.vercel.app/api/profile' }, { mode: 'cors' }, { method: 'POST' }, { url: 'https://outside.example/lesson' }]) assert.equal(await request(app, value), undefined);
    assert.equal(app.calls.fetched.length, 0);
    assert.equal(app.calls.opened.length, 0);
});

test('missing offline cache returns a readable 503 rather than an invented account page', async () => {
    const app = worker({ fetchFailure: true });
    const result = await request(app);
    assert.equal(result.status, 503);
    assert.equal(result.headers.get('Cache-Control'), 'no-store');
    assert.match(await result.text(), /internet connection/);
});

test('worker activation deletes only obsolete FocusED offline caches', async () => {
    const app = worker({ keys: ['focused-offline-v0', 'focused-offline-v1', 'unrelated-site-cache'] });
    let done;
    app.handlers.get('activate')({ waitUntil: promise => { done = promise; } });
    await done;
    assert.deepEqual(app.calls.deleted, ['focused-offline-v0']);
});

test('manifest icons have the actual required PNG dimensions', () => {
    for (const [name, size] of [['icon-192.png', 192], ['icon-512.png', 512], ['maskable-512.png', 512], ['apple-touch-icon.png', 180]]) {
        const bytes = fs.readFileSync(path.join(root, 'public/icons', name));
        assert.equal(bytes.toString('hex', 0, 8), '89504e470d0a1a0a');
        assert.equal(bytes.readUInt32BE(16), size);
        assert.equal(bytes.readUInt32BE(20), size);
    }
});

test('public Android association matches the exact release identity', () => {
    const identity = JSON.parse(fs.readFileSync(path.join(root, 'android/signing-identity.json'), 'utf8'));
    const [association] = JSON.parse(fs.readFileSync(path.join(root, 'public/.well-known/assetlinks.json'), 'utf8'));
    assert.equal(identity.packageName, 'education.focused.android');
    assert.equal(association.target.package_name, identity.packageName);
    assert.deepEqual(association.target.sha256_cert_fingerprints, [identity.certificateSha256]);
    assert.match(identity.certificateSha256, /^(?:[A-F0-9]{2}:){31}[A-F0-9]{2}$/);
    assert.equal(identity.platformOrigin, 'https://focused-edu.vercel.app');
});
