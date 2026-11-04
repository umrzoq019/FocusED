import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { createScopedReadCache, dataReadDependencies } from '../app/lib/scoped-read-cache.mjs';
import { isSharedWorkspaceRoute } from '../app/lib/workspace-routes.mjs';
import * as classroomControls from '../app/lib/classroom-controls.mjs';

const require = createRequire(import.meta.url), swc = require('next/dist/build/swc');
await swc.loadBindings();
const { code } = await swc.transform(readFileSync('app/contexts/DataContext.js', 'utf8'), {
    filename: 'DataContext.js', jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } }, module: { type: 'commonjs' },
});
const flush = async () => { for (let i = 0; i < 12; i++) await new Promise(resolve => setTimeout(resolve, 0)); };
const deferred = () => { let resolve, reject; const promise = new Promise((yes, no) => { resolve = yes; reject = no; }); return { promise, resolve, reject }; };
const same = (a, b) => a && b && a.length === b.length && a.every((value, index) => Object.is(value, b[index]));

function provider({ path = '/messages', role = 'student', messageRows = [], tableRows = {} } = {}) {
    let pathname = path, actor = { id: 'performance-fixture', role }, cursor = 0, scheduled = false, disposed = false, value;
    const hooks = [], effects = [], reads = [], channels = [], timers = new Map(), intervals = new Map(), listeners = new Map();
    let timerId = 0, delayWrites = false;
    const pendingWrites = [], readFailures = new Map(), readGates = new Map();
    const tables = { classes: [{ id: 'read-only-class', teacher_id: 'fixture-teacher', name: 'Fixture class' }], messages: messageRows, ...tableRows };
    const schedule = () => { if (!scheduled && !disposed) { scheduled = true; queueMicrotask(() => { scheduled = false; render(); }); } };
    const react = {
        createContext() { return { Provider: 'provider' }; }, useContext() { throw Error('Not a consumer'); },
        useState(initial) { const index = cursor++; hooks[index] ??= { value: typeof initial === 'function' ? initial() : initial }; return [hooks[index].value, next => { const result = typeof next === 'function' ? next(hooks[index].value) : next; if (!Object.is(result, hooks[index].value)) { hooks[index].value = result; schedule(); } }]; },
        useRef(initial) { const index = cursor++; return hooks[index] ??= { current: initial }; },
        useMemo(fn, deps) { const index = cursor++; if (!hooks[index] || !same(hooks[index].deps, deps)) hooks[index] = { value: fn(), deps }; return hooks[index].value; },
        useCallback(fn, deps) { return this.useMemo(() => fn, deps); },
        useEffect(fn, deps) { const index = cursor++; if (!hooks[index] || !same(hooks[index].deps, deps)) { const old = hooks[index]; hooks[index] = { deps }; effects.push(() => { old?.cleanup?.(); hooks[index].cleanup = fn(); }); } },
    };
    // Hook exports are called unbound by compiled code.
    react.useCallback = (fn, deps) => react.useMemo(() => fn, deps);
    const on = (name, fn) => { if (!listeners.has(name)) listeners.set(name, new Set()); listeners.get(name).add(fn); };
    const off = (name, fn) => listeners.get(name)?.delete(fn);
    const supabase = {
        from(table) {
            const request = { table, actor: actor?.id, filters: [], operation: 'read' }; reads.push(request);
            const query = { select(columns) { request.columns = columns; return this; }, eq(...args) { request.filters.push(['eq', ...args]); return this; }, in(...args) { request.filters.push(['in', ...args]); return this; }, order() { return this; }, range(from, to) { request.range = [from, to]; return this; }, limit(count) { request.limit = count; return this; },
                insert(values) { request.operation = 'insert'; request.values = values; return this; }, update(values) { request.operation = 'update'; request.values = values; return this; }, delete() { request.operation = 'delete'; return this; },
                single() { request.single = true; return this; },
                then(resolve, reject) {
                    if (request.operation !== 'read' && delayWrites) { const gate = deferred(); pendingWrites.push({ request, resolve: gate.resolve }); return gate.promise.then(resolve, reject); }
                    let rows = (tables[table] || []).filter(row => request.filters.every(([operator, key, value]) => operator === 'in' ? value.includes(row[key]) : row[key] === value));
                    if (request.limit != null) rows = rows.slice(0, request.limit);
                    if (request.range) rows = rows.slice(request.range[0], request.range[1] + 1);
                    request.returnedRows = rows.length;
                    const failure = readFailures.get(table);
                    const result = failure ? { data: null, error: { message: failure.message, code: failure.code }, status: failure.status } : { data: rows, error: null };
                    return (readGates.get(table)?.promise || Promise.resolve()).then(() => result).then(resolve, reject);
                } };
            return query;
        },
        channel() { const channel = { handlers: [], on(event, filter, callback) { this.handlers.push({ event, filter, callback }); return this; }, subscribe() { return this; } }; channels.push(channel); return channel; },
        removeChannel(channel) { channel.removed = true; },
    };
    const module = { exports: {} };
    vm.runInNewContext(code, {
        module, exports: module.exports, URLSearchParams, crypto: globalThis.crypto,
        window: { addEventListener: on, removeEventListener: off }, document: { visibilityState: 'visible', addEventListener: on, removeEventListener: off },
        setTimeout(fn) { const id = ++timerId; timers.set(id, fn); return id; }, clearTimeout(id) { timers.delete(id); },
        setInterval(fn) { const id = ++timerId; intervals.set(id, fn); return id; }, clearInterval(id) { intervals.delete(id); },
        require: name => name === 'react' ? react : name === 'react/jsx-runtime' ? { jsx: (_type, props) => props, jsxs: (_type, props) => props } : name.endsWith('/AuthContext') || name === './AuthContext' ? { useAuth: () => ({ user: actor, loading: false }) } : name.endsWith('/supabase') ? { supabase } : name.endsWith('/security') ? { sanitize: text => text } : name === 'next/navigation' ? { usePathname: () => pathname } : name.endsWith('/api-client') ? { apiRequest: () => { throw Error('No business writes'); }, authFetch: async url => { reads.push({ table: 'classroom', url, actor: actor.id }); return { ok: true, json: async () => ({ summatives: [], studentPapers: [] }) }; } } : name.endsWith('/university-journey.mjs') ? { universityJourneyPayload: () => { throw Error('No business writes'); } } : name.endsWith('/workspace-routes.mjs') ? { isSharedWorkspaceRoute } : name.endsWith('/classroom-controls.mjs') ? classroomControls : name.endsWith('/scoped-read-cache.mjs') ? { createScopedReadCache, dataReadDependencies } : (() => { throw Error(name); })(),
    });
    function render() { if (disposed) return; cursor = 0; value = module.exports.DataProvider({ children: null }).value; for (const effect of effects.splice(0)) effect(); }
    render();
    return {
        reads, tables, get value() { return value; },
        failRead(table, message = 'Network unavailable', details = {}) { readFailures.set(table, { message, ...details }); },
        recoverRead(table) { readFailures.delete(table); },
        blockRead(table) { const gate = deferred(); readGates.set(table, gate); return () => { readGates.delete(table); gate.resolve(); }; },
        delayWrites() { delayWrites = true; }, pendingWrites,
        event(table) { for (const channel of channels.filter(channel => !channel.removed)) for (const handler of channel.handlers) if (handler.filter.table === table) handler.callback({ table }); },
        timers() { for (const [id, fn] of [...timers]) { timers.delete(id); fn(); } },
        poll() { for (const fn of intervals.values()) fn(); },
        update(next) { if ('path' in next) pathname = next.path; if ('actor' in next) actor = next.actor; render(); },
        destroy() { disposed = true; for (const hook of hooks) hook?.cleanup?.(); },
    };
}

test('Parallel consumers share a pending read; expiry and explicit invalidation still fetch fresh rows', async () => {
    let time = 0, calls = 0;
    const cache = createScopedReadCache({ now: () => time }), result = deferred();
    const loader = () => { calls++; return result.promise; };
    const first = cache.read('actor:messages', ['messages'], loader), second = cache.read('actor:messages', ['messages'], loader);
    assert.equal(first, second); await flush(); assert.equal(calls, 1);
    result.resolve(['old']); await first;
    assert.deepEqual(await cache.read('actor:messages', ['messages'], () => { throw Error('Unexpected duplicate'); }), ['old']);
    time = 45_001;
    assert.deepEqual(await cache.read('actor:messages', ['messages'], () => ['expired-refresh']), ['expired-refresh']);
    cache.invalidate(['messages']);
    assert.deepEqual(await cache.read('actor:messages', ['messages'], () => ['event-refresh']), ['event-refresh']);
});

test('Invalidated or former-account pending reads never refill the cache or replace a newer response', async () => {
    const cache = createScopedReadCache(), old = deferred(), next = deferred();
    const first = cache.read('actor-a:messages', ['messages'], () => old.promise);
    cache.invalidate(['messages']);
    const second = cache.read('actor-a:messages', ['messages'], () => next.promise);
    next.resolve(['fresh']); await second; old.resolve(['obsolete']); await first;
    assert.deepEqual(cache.peek('actor-a:messages'), ['fresh']);
    const former = deferred(), request = cache.read('actor-a:private', ['private'], () => former.promise);
    cache.clear(); former.resolve(['private former account']); await request;
    assert.equal(cache.peek('actor-a:private'), undefined);
    assert.deepEqual(await cache.read('actor-b:private', ['private'], () => ['current account']), ['current account']);
});

test('Rejected reads are retriable and never replace a retained stale fallback with failure', async () => {
    const cache = createScopedReadCache();
    await cache.read('actor:data', ['data'], () => ['saved']); cache.invalidate(['data']);
    await assert.rejects(cache.read('actor:data', ['data'], () => { throw Error('Network unavailable'); }), /Network/);
    assert.deepEqual(cache.peek('actor:data'), ['saved']);
    assert.deepEqual(await cache.read('actor:data', ['data'], () => ['recovered']), ['recovered']);
});

test('Actual messaging provider skips unrelated discussions and rereads only changed messages', async () => {
    const h = provider();
    try { await flush(); const initial = h.reads.length; assert.equal(initial, 13); assert.equal(h.value.dataReady, true);
        assert.equal(h.reads.some(row => ['uni_posts', 'post_comments'].includes(row.table)), false);
        h.event('messages'); h.timers(); await flush();
        assert.deepEqual(h.reads.slice(initial).map(row => row.table), ['messages']);
        console.log(`Measured messaging initial reads: 15 previously; ${initial} now. Message event reads: ${h.reads.length - initial}.`);
    } finally { h.destroy(); }
});

test('Debounced changes skip inactive discussions and classroom results refresh only their protected API', async () => {
    const h = provider();
    try { await flush(); let count = h.reads.length;
        h.event('messages'); h.event('uni_posts'); h.timers(); await flush();
        assert.deepEqual(h.reads.slice(count).map(row => row.table), ['messages']);
        count = h.reads.length; h.event('student_papers'); h.timers(); await flush();
        assert.deepEqual(h.reads.slice(count).map(row => row.table), ['classroom']);
        assert.match(h.reads.at(-1).url, /summary=1/);
    } finally { h.destroy(); }
});

test('Classroom summary and selected-class responses use distinct native authorization scopes', async () => {
    const h = provider({ path: '/classes' });
    try { await flush(); const count = h.reads.length; h.update({ path: '/classroom/read-only-class' }); await flush();
        assert.deepEqual(h.reads.slice(count).map(row => row.table), ['classroom']);
        assert.match(h.reads.at(-1).url, /classId=read-only-class/); assert.doesNotMatch(h.reads.at(-1).url, /summary/);
        h.update({ path: '/classes' }); await flush(); assert.equal(h.reads.length, count + 1);
        h.update({ actor: { id: 'second-fixture', role: 'student' } }); await flush();
        assert.equal(h.reads.slice(count + 1).length, count); assert.ok(h.reads.slice(count + 1).every(row => row.actor === 'second-fixture'));
    } finally { h.destroy(); }
});

test('Membership access changes invalidate message, group and classroom-dependent rows before they can be reused', async () => {
    const h = provider();
    try { await flush(); const count = h.reads.length; h.event('class_students'); h.timers(); await flush();
        assert.deepEqual(h.reads.slice(count).map(row => row.table).sort(),
            ['class_students', 'classes', 'classroom', 'community_group_members', 'community_groups', 'messages'].sort());
    } finally { h.destroy(); }
});

test('Paper creation and flashcards do not download unused global questions and material bodies; admin bank remains available', async () => {
    for (const path of ['/exam-creator', '/flashcards', '/admin']) {
        const h = provider({ path, role: path === '/admin' ? 'admin' : 'student' });
        try { await flush(); const tables = h.reads.map(row => row.table);
            assert.equal(tables.includes('prep_questions'), path === '/admin');
            assert.equal(tables.includes('prep_materials'), path === '/admin');
            assert.equal(tables.includes('prep_flashcards'), path !== '/exam-creator');
            assert.equal(h.value.dataReady, true);
        } finally { h.destroy(); }
    }
});

test('Explicit Retry and polling still refresh every loaded scope, even when cached', async () => {
    const h = provider();
    try { await flush(); const initial = h.reads.length;
        await h.value.refreshAll(); await flush(); assert.equal(h.reads.length, initial * 2);
        h.poll(); await flush(); assert.equal(h.reads.length, initial * 3);
    } finally { h.destroy(); }
});

test('Direct-message send, edit and delete update the screen immediately without waiting for a workspace reload', async () => {
    const h = provider({ messageRows: [{ id: 'owned-message', from_id: 'performance-fixture', to_id: 'recipient', text: 'Original', timestamp: '2026-10-16T00:00:00Z', is_group: false }] });
    try {
        await flush(); h.delayWrites(); const before = h.reads.length;
        const file = { bucket: 'attachments', path: 'performance-fixture/messages/file.pdf', name: 'Working.pdf', size: 15, type: 'application/pdf' };
        const send = h.value.sendMessage('recipient', 'New message', [file]); await flush();
        assert.equal(h.value.messages.find(message => message.text === 'New message').pending, true);
        assert.equal(h.pendingWrites[0].request.values.attachments[0].path, file.path);
        h.pendingWrites[0].resolve({ data: null, error: null }); await send; await flush();
        assert.equal(h.value.messages.find(message => message.text === 'New message').pending, false);
        const edit = h.value.editMessage('owned-message', 'Edited'); await flush();
        assert.equal(h.value.messages.find(message => message.id === 'owned-message').text, 'Edited');
        h.pendingWrites[1].resolve({ data: { id: 'owned-message' }, error: null }); await edit; await flush();
        const remove = h.value.deleteMessage('owned-message'); await flush();
        assert.equal(h.value.messages.some(message => message.id === 'owned-message'), false);
        h.pendingWrites[2].resolve({ data: { id: 'owned-message' }, error: null }); await remove; await flush();
        assert.deepEqual(h.reads.slice(before).map(request => request.operation), ['insert', 'update', 'delete']);
    } finally { h.destroy(); }
});

test('Failed direct-message mutations restore only the affected message and preserve retry data', async () => {
    const h = provider({ messageRows: [{ id: 'owned-message', from_id: 'performance-fixture', to_id: 'recipient', text: 'Original', timestamp: '2026-10-16T00:00:00Z', is_group: false }] });
    try {
        await flush(); h.delayWrites();
        const edit = h.value.editMessage('owned-message', 'Unconfirmed edit'); const failedEdit = assert.rejects(edit, /Network unavailable/); await flush();
        h.pendingWrites[0].resolve({ error: { message: 'Network unavailable' } }); await failedEdit; await flush();
        assert.equal(h.value.messages.find(message => message.id === 'owned-message').text, 'Original');
        const remove = h.value.deleteMessage('owned-message'); const failedDelete = assert.rejects(remove, /Network unavailable/); await flush();
        h.pendingWrites[1].resolve({ error: { message: 'Network unavailable' } }); await failedDelete; await flush();
        assert.equal(h.value.messages.some(message => message.id === 'owned-message'), true);
        const send = h.value.sendMessage('recipient', 'Retry me'); const failedSend = assert.rejects(send, /Network unavailable/); await flush();
        h.pendingWrites[2].resolve({ error: { message: 'Network unavailable' } }); await failedSend; await flush();
        assert.equal(h.value.messages.some(message => message.text === 'Retry me'), false);
        await assert.rejects(h.value.sendMessage('recipient', 'Spoofed', [{ bucket: 'attachments', path: 'another-user/messages/secret.pdf', name: 'Secret.pdf', size: 10 }]), /belong/);
    } finally { h.destroy(); }
});

test('A late failed mutation cannot restore private messages into a different account', async () => {
    const h = provider({ messageRows: [{ id: 'owned-message', from_id: 'performance-fixture', to_id: 'recipient', text: 'Original', timestamp: '2026-10-16T00:00:00Z', is_group: false }] });
    try {
        await flush(); h.delayWrites(); const edit = h.value.editMessage('owned-message', 'Late'); const failure = assert.rejects(edit, /Network unavailable/); await flush();
        h.update({ actor: { id: 'next-account', role: 'student' } }); await flush();
        h.value.setMessages([]); await flush();
        h.pendingWrites[0].resolve({ error: { message: 'Network unavailable' } }); await failure; await flush();
        assert.equal(h.value.messages.length, 0);
    } finally { h.destroy(); }
});

test('Classrooms and university discovery omit community reads while their own data remains ready', async () => {
    for (const [path, expectedReads] of [['/classes', 10], ['/classroom/read-only-class', 10], ['/university', 12]]) {
        const h = provider({ path });
        try {
            await flush();
            assert.equal(h.reads.length, expectedReads, path);
            assert.equal(h.reads.some(row => ['messages', 'uni_posts', 'post_comments', 'community_groups', 'community_group_members'].includes(row.table)), false, path);
            assert.equal(h.value.dataReady, true);
            assert.equal(h.value.classes[0].id, 'read-only-class');
        } finally { h.destroy(); }
    }
});

test('The community feed paginates comments only for its 100 displayed posts and omits direct messages', async () => {
    const posts = Array.from({ length: 120 }, (_, i) => ({ id: `post-${i}`, title: `Post ${i}` }));
    const comments = Array.from({ length: 1_200 }, (_, i) => ({ id: `comment-${i}`, post_id: `post-${Math.floor(i / 10)}`, text: 'Fixture comment' }));
    const h = provider({ path: '/university/community', tableRows: { uni_posts: posts, post_comments: comments } });
    try {
        await flush();
        assert.equal(h.value.uniPosts.length, 100);
        assert.equal(h.value.uniPosts.flatMap(post => post.comments).length, 1_000);
        const queries = h.reads.filter(row => row.table === 'post_comments');
        assert.equal(queries.length, 3); // Two full pages and the terminating empty page.
        assert.equal(queries.reduce((count, query) => count + query.returnedRows, 0), 1_000);
        assert.ok(queries.every(query => query.filters[0][0] === 'in' && query.filters[0][1] === 'post_id' && query.filters[0][2].length === 100));
        assert.equal(h.reads.some(row => row.table === 'messages'), false);
        const before = h.reads.length;
        h.event('post_comments'); h.timers(); await flush();
        assert.ok(h.reads.slice(before).every(row => row.table === 'post_comments'));
        assert.equal(h.value.dataReady, true);
    } finally { h.destroy(); }
});

test('An empty feed does not read comments; newly visible posts select a new comment scope', async () => {
    const h = provider({ path: '/university/community' });
    try {
        await flush(); assert.equal(h.reads.some(row => row.table === 'post_comments'), false);
        h.tables.uni_posts = [{ id: 'new-post' }];
        h.tables.post_comments = [{ id: 'comment', post_id: 'new-post', text: 'Visible' }, { id: 'old', post_id: 'hidden-post', text: 'Hidden' }];
        h.event('uni_posts'); h.timers(); await flush();
        assert.equal(h.value.uniPosts[0].comments.length, 1);
        assert.equal(h.value.uniPosts[0].comments[0].text, 'Visible');
        h.tables.uni_posts = [{ id: 'another-post' }];
        h.tables.post_comments.push({ id: 'another-comment', post_id: 'another-post', text: 'New scope' });
        h.event('uni_posts'); h.timers(); await flush();
        assert.equal(h.value.uniPosts[0].comments[0].text, 'New scope');
    } finally { h.destroy(); }
});

test('Messages render while the independent community group read is still pending', async () => {
    const h = provider();
    const release = h.blockRead('community_groups');
    h.tables.messages = [{ id: 'fast-message', from_id: 'sender', to_id: 'performance-fixture', text: 'Ready now' }];
    try {
        await flush();
        assert.equal(h.value.messages[0].text, 'Ready now');
        assert.equal(h.value.dataReady, false);
        release(); await flush(); assert.equal(h.value.dataReady, true);
    } finally { release(); h.destroy(); }
});

test('Ordinary read errors retain stale messages, but a membership change discards them before retry', async () => {
    const h = provider({ messageRows: [{ id: 'private-message', text: 'Previously visible' }] });
    try {
        await flush(); h.failRead('messages');
        h.event('messages'); h.timers(); await flush();
        assert.equal(h.value.messages[0].text, 'Previously visible');
        assert.equal(h.value.connectionStatus, 'error');
        h.event('class_students'); h.timers(); await flush();
        assert.equal(h.value.messages.length, 0);
        assert.equal(h.value.dataErrors.find(row => row.table === 'messages').message, 'Network unavailable');
        h.tables.messages = [{ id: 'allowed-message', text: 'Current access' }]; h.recoverRead('messages');
        await h.value.refreshAll(); await flush();
        assert.equal(h.value.messages[0].text, 'Current access');
        assert.equal(h.value.connectionStatus, 'connected');
    } finally { h.destroy(); }
});

test('Leaving the administrator scope clears retained answer banks and permissions before public navigation', async () => {
    const h = provider({ path: '/admin', role: 'admin', tableRows: { prep_questions: [{ id: 'restricted-answer', answer: 'Restricted' }], course_lectures: [{ id: 'restricted-lecture' }] } });
    try {
        await flush(); assert.equal(h.value.prepQuestions.length, 1); assert.equal(h.value.courseLectures.length, 1);
        h.update({ actor: { id: 'performance-fixture', role: 'student' }, path: '/messages' }); await flush();
        assert.equal(h.value.prepQuestions.length, 0); assert.equal(h.value.courseLectures.length, 0);
        h.update({ actor: null, path: '/learn' }); await flush();
        assert.equal(h.value.classes.length, 0); assert.equal(h.value.messages.length, 0); assert.equal(h.value.rolePermissions.length, 0);
    } finally { h.destroy(); }
});

test('Explicit authorization failures never fall back to previously cached private rows', async () => {
    for (const details of [{ status: 401 }, { status: 403 }, { code: '42501' }]) {
        const h = provider({ messageRows: [{ id: 'private-message', text: 'Previously visible' }] });
        try {
            await flush(); h.failRead('messages', 'Access denied', details);
            h.event('messages'); h.timers(); await flush();
            assert.equal(h.value.messages.length, 0);
            assert.equal(h.value.connectionStatus, 'error');
            assert.equal(h.value.dataErrors.find(row => row.table === 'messages').message, 'Access denied');
        } finally { h.destroy(); }
    }
});

test('Guest public lessons make no provider reads; signed-in lessons load only navigation permissions', async () => {
    for (const path of ['/learn', '/learn/sat-linear-equations']) {
        const h = provider({ path });
        try {
            await flush(); assert.deepEqual(h.reads.map(row => row.table), ['role_permissions']);
            h.update({ actor: null }); await flush();
            assert.equal(h.reads.length, 1); assert.equal(h.value.loading, false);
        } finally { h.destroy(); }
    }
});
