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

function provider({ path = '/messages', role = 'student', messageRows = [] } = {}) {
    let pathname = path, actor = { id: 'performance-fixture', role }, cursor = 0, scheduled = false, disposed = false, value;
    const hooks = [], effects = [], reads = [], channels = [], timers = new Map(), intervals = new Map(), listeners = new Map();
    let timerId = 0, delayWrites = false;
    const pendingWrites = [];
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
            const query = { select(columns) { request.columns = columns; return this; }, eq(...args) { request.filters.push(['eq', ...args]); return this; }, in(...args) { request.filters.push(['in', ...args]); return this; }, order() { return this; }, range() { return this; }, limit() { return this; },
                insert(values) { request.operation = 'insert'; request.values = values; return this; }, update(values) { request.operation = 'update'; request.values = values; return this; }, delete() { request.operation = 'delete'; return this; },
                single() { request.single = true; return this; },
                then(resolve, reject) {
                    if (request.operation !== 'read' && delayWrites) { const gate = deferred(); pendingWrites.push({ request, resolve: gate.resolve }); return gate.promise.then(resolve, reject); }
                    return Promise.resolve({ data: table === 'classes' ? [{ id: 'read-only-class', teacher_id: 'fixture-teacher', name: 'Fixture class' }] : table === 'messages' ? messageRows : [], error: null }).then(resolve, reject);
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
        reads, channels, get value() { return value; },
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

test('Actual messaging provider rereads one changed message table, retaining classroom and catalog caches', async () => {
    const h = provider();
    try { await flush(); const initial = h.reads.length; assert.ok(h.reads.some(read => read.table === 'messages')); assert.equal(h.value.dataReady, true);
        h.event('messages'); h.timers(); await flush();
        assert.deepEqual(h.reads.slice(initial).map(row => row.table), ['messages']);
        console.log(`Measured provider reads for one message: ${initial} before broad refresh; ${h.reads.length - initial} after scoped refresh.`);
    } finally { h.destroy(); }
});

test('Debounced changes refresh consumed collections without downloading an unrelated catalog; classroom results remain scoped', async () => {
    const h = provider();
    try { await flush(); let count = h.reads.length;
        h.event('messages'); h.event('courses'); h.timers(); await flush();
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
        assert.ok(h.reads.slice(count + 1).some(read => read.table === 'classes')); assert.ok(h.reads.slice(count + 1).every(row => row.actor === 'second-fixture'));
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

test('University browsing and dashboard do not download the full directory; the administrator catalog remains available', async () => {
    for (const path of ['/university', '/dashboard', '/admin']) {
        const h = provider({ path, role: path === '/admin' ? 'admin' : 'student' });
        try { await flush(); assert.equal(h.reads.some(row => row.table === 'universities'), path === '/admin'); }
        finally { h.destroy(); }
    }
});

test('Cold workspaces read only their consumed data instead of unrelated catalogs and classroom records', async () => {
    const account = ['role_permissions', 'user_courses', 'user_credits'];
    const expected = {
        '/notes': account,
        '/assistant': account,
        '/university': [...account, 'uni_journeys'],
        '/courses': [...account, 'courses', 'prep_subjects', 'prep_units', 'course_subtopics', 'course_lectures', 'course_prep_subjects', 'prep_materials'],
        '/exam-prep/sat': [...account, 'prep_subjects', 'prep_units', 'prep_materials', 'course_prep_subjects'],
        '/classes': [...account, 'classes', 'class_students', 'classroom'],
    };
    for (const [path, tables] of Object.entries(expected)) {
        const h = provider({ path });
        try {
            await flush();
            assert.deepEqual(h.reads.map(read => read.table).sort(), [...tables].sort(), path);
            assert.equal(h.value.dataReady, true);
            assert.equal(h.value.loading, false);
            for (const table of ['user_courses', 'user_credits']) assert.ok(h.reads.find(read => read.table === table).filters.some(filter => filter[0] === 'eq' && filter[1] === 'user_id' && filter[2] === 'performance-fixture'));
        } finally { h.destroy(); }
    }
});

test('History pages load the relevant history without fetching other answer banks or private assignment records', async () => {
    const history = ['study_sessions', 'mistake_logs', 'exams'];
    for (const [path, expected] of [
        ['/dashboard', ['study_sessions']], ['/study-room', ['study_sessions']], ['/study-archive', ['study_sessions']],
        ['/metrics', ['study_sessions', 'mistake_logs']], ['/mistake-log', ['mistake_logs']], ['/exam-creator', ['exams']],
        ['/study-plans', []], ['/profile', []],
    ]) {
        const h = provider({ path });
        try {
            await flush();
            assert.deepEqual(h.reads.filter(read => history.includes(read.table)).map(read => read.table).sort(), [...expected].sort(), path);
            if (['/study-room', '/study-archive', '/metrics', '/mistake-log'].includes(path)) assert.equal(h.reads.some(read => ['classes', 'class_students', 'classroom'].includes(read.table)), false, path);
            assert.equal(h.reads.some(read => ['prep_questions', 'prep_materials'].includes(read.table)), false, path);
        } finally { h.destroy(); }
    }
});

test('A membership event on an unrelated route invalidates cached classroom access before returning to class', async () => {
    const h = provider({ path: '/classes' });
    try {
        await flush(); h.update({ path: '/notes' }); await flush(); const count = h.reads.length;
        h.event('class_students'); h.timers(); await flush();
        assert.equal(h.reads.length, count, 'Notes should not retrieve a classroom just because its roster changed.');
        h.update({ path: '/classroom/read-only-class' }); await flush();
        assert.deepEqual(h.reads.slice(count).map(read => read.table).sort(), ['classes', 'class_students', 'classroom'].sort());
        assert.match(h.reads.at(-1).url, /classId=read-only-class/);
        assert.equal(h.value.dataReady, true);
    } finally { h.destroy(); }
});

test('Navigating into a new course scope fetches its full required catalog while retaining account caches', async () => {
    const h = provider({ path: '/notes' });
    try {
        await flush(); const count = h.reads.length;
        h.update({ path: '/courses' }); await flush();
        assert.deepEqual(h.reads.slice(count).map(read => read.table).sort(), ['courses', 'prep_subjects', 'prep_units', 'course_subtopics', 'course_lectures', 'course_prep_subjects', 'prep_materials'].sort());
        const metadata = h.reads.find(read => read.table === 'course_lectures');
        assert.ok(metadata.columns.includes('title')); assert.equal(metadata.columns.includes('content'), false);
        assert.equal(h.value.dataReady, true);
        h.update({ actor: { id: 'replacement-profile', role: 'student' } }); await flush();
        assert.ok(h.reads.slice(count + 7).every(read => read.actor === 'replacement-profile'));
        assert.ok(h.reads.slice(count + 6).some(read => read.table === 'user_courses' && read.filters.some(filter => filter[1] === 'user_id' && filter[2] === 'replacement-profile')));
    } finally { h.destroy(); }
});

test('Retired community feeds do not load on university and classroom routes; private chats remain available', async () => {
    for (const path of ['/university', '/classes', '/classroom/example', '/community/archive', '/university/community']) {
        const h = provider({ path });
        try {
            await flush();
            for (const table of ['uni_posts', 'post_comments', 'community_groups', 'community_group_members', 'messages']) {
                assert.equal(h.reads.some(read => read.table === table), false, path + ' must not load ' + table);
                assert.equal(h.channels.some(channel => channel.handlers.some(handler => handler.filter.table === table)), false, path + ' must not subscribe to ' + table);
            }
        } finally { h.destroy(); }
    }
    const h = provider({ path: '/messages' });
    try {
        await flush();
        assert.ok(h.reads.some(read => read.table === 'messages'));
        assert.ok(h.reads.some(read => read.table === 'community_groups'));
        assert.equal(h.reads.some(read => ['uni_posts', 'post_comments'].includes(read.table)), false);
    } finally { h.destroy(); }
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
