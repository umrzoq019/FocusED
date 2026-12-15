import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import * as primaryAdmin from '../app/lib/primary-admin.mjs';
import * as teacherSchool from '../app/lib/teacher-school.mjs';

// Run the actual provider and access component with controlled service boundaries.
// These checks never connect to Auth, send email or change a member account.
const require = createRequire(import.meta.url);
const swc = require('next/dist/build/swc');
await swc.loadBindings();
const compile = async filename => (await swc.transform(readFileSync(filename, 'utf8'), {
    filename, jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } }, module: { type: 'commonjs' },
})).code;
const [providerCode, accessCode] = await Promise.all([compile('app/contexts/AuthContext.js'), compile('app/admin/AccountAccess.js')]);
const flush = async () => { for (let i = 0; i < 8; i++) await new Promise(done => setTimeout(done, 0)); };
const same = (a, b) => a && b && a.length === b.length && a.every((value, index) => Object.is(value, b[index]));
const deferred = () => { let resolve; const promise = new Promise(done => { resolve = done; }); return { promise, resolve }; };
function renderer() {
    const hooks = [], effects = [];
    let index = 0, scheduled = false, dead = false, component, props, output;
    const render = () => { if (dead) return; index = 0; output = component(props); while (effects.length) effects.shift()(); };
    const schedule = () => { if (dead || scheduled) return; scheduled = true; queueMicrotask(() => { scheduled = false; render(); }); };
    const react = {
        createContext: () => ({ Provider: 'provider' }), useContext: () => output?.props.value,
        useState: initial => { const at = index++; hooks[at] ??= { value: initial }; return [hooks[at].value, next => { const value = typeof next === 'function' ? next(hooks[at].value) : next; if (!Object.is(value, hooks[at].value)) { hooks[at].value = value; schedule(); } }]; },
        useRef: initial => { const at = index++; return hooks[at] ??= { current: initial }; },
        useCallback: (fn, deps) => { const at = index++; if (!hooks[at] || !same(hooks[at].deps, deps)) hooks[at] = { fn, deps }; return hooks[at].fn; },
        useEffect: (fn, deps) => { const at = index++; if (!hooks[at] || !same(hooks[at].deps, deps)) { const old = hooks[at]; hooks[at] = { deps }; effects.push(() => { old?.cleanup?.(); hooks[at].cleanup = fn(); }); } },
    };
    return { react, jsx: { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }), Fragment: 'fragment' }, mount(fn, initialProps) { component = fn; props = initialProps; render(); }, setProps(next) { props = next; render(); }, get output() { return output; }, destroy() { dead = true; hooks.forEach(hook => hook?.cleanup?.()); } };
}
const actor = { id: 'admin-profile', auth_user_id: 'native-admin', first_name: 'Administrator', role: 'admin', admin_permissions: null, disabled_at: null };
const member = { id: 'member-profile', auth_user_id: 'native-member', first_name: 'Member', role: 'student', disabled_at: '2026-10-09T10:00:00Z' };
function providerHarness(profile = actor, metadata = {}) {
    const r = renderer(), calls = [], listeners = new Map();
    let directoryError = false, nextProfileError = false, apiResponse = { ok: true, data: { success: true, accountStatus: 'disabled' } };
    const session = { access_token: 'controlled-token', user: { id: profile.auth_user_id, user_metadata: metadata } };
    class Query {
        constructor(table) { this.table = table; this.filters = {}; }
        select(columns) { this.columns = columns; return this; } order() { return this; }
        eq(column, value) { this.filters[column] = value; return this; }
        is(column, value) { this.filters[column] = value; return this; }
        async execute() {
            if (this.filters.auth_user_id) {
                calls.push({ kind: 'profile' });
                if (nextProfileError) { nextProfileError = false; return { data: null, error: { message: 'Profile offline' } }; }
                return { data: { ...profile }, error: null };
            }
            calls.push({ kind: this.table, filters: { ...this.filters } });
            if (this.table === 'user_credits') return { data: [{ user_id: member.id, credits: 19 }], error: null };
            return { data: [{ ...profile }, { ...member }], error: directoryError ? { message: 'Directory offline' } : null };
        }
        single() { return this.execute(); } then(done, fail) { return this.execute().then(done, fail); }
    }
    const supabase = {
        auth: { getSession: async () => ({ data: { session }, error: null }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
        from: table => new Query(table),
        rpc: async name => { calls.push({ kind: 'rpc', name }); return { data: [{ id: 'active-directory-member', first_name: 'Active', role: 'student' }], error: directoryError ? { message: 'Offline' } : null }; },
        channel: () => ({ on() { return this; }, subscribe() { return this; } }), removeChannel() {}, realtime: { setAuth: async () => {} },
    };
    const module = { exports: {} };
    vm.runInNewContext(providerCode, {
        module, exports: module.exports, setTimeout, clearTimeout, queueMicrotask,
        localStorage: { removeItem() {} }, window: { addEventListener: (name, fn) => listeners.set(name, fn), removeEventListener: name => listeners.delete(name) }, document: { visibilityState: 'visible', addEventListener() {}, removeEventListener() {} },
        fetch: async (url, options) => { calls.push({ kind: 'api', url, method: options.method, body: JSON.parse(options.body) }); return { ok: apiResponse.ok, json: async () => apiResponse.data }; },
        require: name => name === 'react' ? r.react : name === 'react/jsx-runtime' ? r.jsx : name.endsWith('/supabase') ? { supabase, authVerification: { auth: { getUser: async () => ({ data: { user: session.user }, error: null }) } } } : name.includes('teacher-school') ? teacherSchool : name.endsWith('/security') ? { sanitize: value => value, validatePassword: () => true, validateEmail: () => true, validateUsername: () => true } : require(name),
    });
    r.mount(module.exports.AuthProvider, { children: null });
    return { get value() { return r.output.props.value; }, calls, failDirectory() { directoryError = true; }, failNextProfile() { nextProfileError = true; }, response(next) { apiResponse = next; }, destroy: () => r.destroy() };
}
function accessHarness(overrides = {}) {
    const r = renderer(), updates = [], saved = [];
    const props = { target: { id: member.id, firstName: 'Member', role: 'student', disabledAt: member.disabled_at }, currentUser: { id: actor.id, role: 'admin', adminPermissions: null }, onUpdate: async (id, changes) => { updates.push({ id, changes }); return { success: true, message: 'Access saved.' }; }, onSaved: result => saved.push(result), ...overrides };
    const module = { exports: {} };
    vm.runInNewContext(accessCode, { module, exports: module.exports, require: name => name === 'react' ? r.react : name === 'react/jsx-runtime' ? r.jsx : name.includes('primary-admin') ? primaryAdmin : name.includes('ui-locale') ? { uiLocale: () => 'en-GB' } : name.endsWith('.css') ? {} : require(name), Date });
    r.mount(module.exports.default, props);
    const nodes = node => !node || typeof node !== 'object' ? [] : [node, ...[].concat(node.props?.children ?? []).flat(Infinity).flatMap(nodes)];
    const text = node => typeof node === 'string' || typeof node === 'number' ? String(node) : !node || typeof node !== 'object' ? '' : [].concat(node.props?.children ?? []).flat(Infinity).map(text).join(' ');
    return { updates, saved, get text() { return text(r.output); }, buttons: () => nodes(r.output).filter(node => node.type === 'button'), click(label) { const button = nodes(r.output).find(node => node.type === 'button' && text(node) === label); assert.ok(button, `Missing button: ${label}`); assert.equal(button.props.disabled, false); return button.props.onClick(); }, setTarget(target) { r.setProps({ ...props, target }); }, destroy: () => r.destroy() };
}
let passed = 0;
async function test(name, fn) { await fn(); passed++; console.log('PASS ' + name); }
await test('Unrestricted admin directory retains disabled accounts with normalized status and balances', async () => {
    const h = providerHarness(); try { await flush(); const disabled = h.value.users.find(row => row.id === member.id); assert.equal(disabled.disabledAt, member.disabled_at); assert.equal(disabled.credits, 19); assert.equal(h.calls.find(call => call.kind === 'users').filters.disabled_at, undefined); } finally { h.destroy(); }
});
await test('A permitted restricted admin can view disabled accounts for restoration', async () => {
    const h = providerHarness({ ...actor, admin_permissions: { can_manage_users: true } }); try { await flush(); assert.ok(h.value.users.find(row => row.id === member.id)?.disabledAt); } finally { h.destroy(); }
});
await test('Unpermitted admins and learners retain their own profile without downloading a member directory', async () => {
    for (const profile of [{ ...actor, admin_permissions: {} }, { ...actor, role: 'student', admin_permissions: null }]) {
        const h = providerHarness(profile); try { await flush(); assert.equal(h.calls.some(call => call.kind === 'rpc' && call.name === 'user_directory'), false); assert.equal(h.calls.some(call => call.kind === 'users'), false); assert.equal(h.value.users.length, 1); assert.equal(h.value.users[0].id, profile.id); assert.equal(h.value.users.some(row => row.id === member.id), false); } finally { h.destroy(); }
    }
});
await test('Verified teacher school metadata is retained on profile load without granting a role or affiliation', async () => {
    const teacher = providerHarness({ ...member, role: 'teacher', disabled_at: null }, { school_name: '  School  №  12  ', role: 'admin' });
    try { await flush(); assert.equal(teacher.value.user.schoolName, 'School № 12'); assert.equal(teacher.value.user.role, 'teacher'); }
    finally { teacher.destroy(); }
    const student = providerHarness({ ...member, disabled_at: null }, { school_name: 'Another school', role: 'teacher' });
    try { await flush(); assert.equal(student.value.user.schoolName, ''); assert.equal(student.value.user.role, 'student'); }
    finally { student.destroy(); }
});
await test('A disabled signed-in profile cannot populate the authenticated workspace', async () => {
    const h = providerHarness({ ...actor, disabled_at: member.disabled_at }); try { await flush(); assert.equal(h.value.user, null); assert.equal(h.value.users.length, 0); assert.match(h.value.authError, /profile is unavailable/i); } finally { h.destroy(); }
});
await test('A saved access update retains success when the directory refresh fails', async () => {
    const h = providerHarness(); try { await flush(); h.failDirectory(); const result = await h.value.adminUpdateUser(member.id, { accountStatus: 'disabled' }); assert.equal(result.success, true); assert.match(result.warning, /saved.*directory.*refreshed/i); } finally { h.destroy(); }
});
await test('A saved permanent deletion retains success when the directory refresh fails', async () => {
    const h = providerHarness(); try { await flush(); h.failDirectory(); const result = await h.value.adminDeleteUser(member.id,'DELETE','member'); assert.equal(result.success, true); assert.match(result.warning, /deleted.*directory.*refreshed/i); assert.equal(h.calls.at(-2).method, 'DELETE'); assert.deepEqual(h.calls.at(-2).body,{targetId:member.id,confirmation:'DELETE',confirmedUsername:'member'}); } finally { h.destroy(); }
});
await test('A saved self profile update reports a checked profile refresh failure', async () => {
    const h = providerHarness(); try { await flush(); h.failNextProfile(); const result = await h.value.adminUpdateUser(actor.id, { firstName: 'Changed' }); assert.equal(result.success, true); assert.match(result.warning, /saved.*profile.*refreshed/i); } finally { h.destroy(); }
});
await test('An API partial failure retains its error for the access control', async () => {
    const h = providerHarness(); try { await flush(); h.response({ ok: false, data: { success: false, error: 'Account access is disabled, but its sign-in ban could not be confirmed.' } }); const result = await h.value.adminUpdateUser(member.id, { accountStatus: 'disabled' }); assert.equal(result.success, false); assert.match(result.error, /access is disabled/); assert.equal(result.warning, undefined); } finally { h.destroy(); }
});
await test('The access control restores a disabled account through the checked update contract', async () => {
    const h = accessHarness(); try { await h.click('Restore access'); await flush(); assert.equal(h.updates[0].id, member.id); assert.equal(h.updates[0].changes.accountStatus, 'active'); assert.equal(h.saved.length, 1); assert.match(h.text, /Access saved/); } finally { h.destroy(); }
});
await test('Disable requires confirmation before invoking the account mutation', async () => {
    const h = accessHarness({ target: { id: member.id, firstName: 'Member', role: 'student', disabledAt: null } }); try { h.click('Disable access'); await flush(); assert.equal(h.updates.length, 0); await h.click('Confirm disable access'); await flush(); assert.equal(h.updates[0].changes.accountStatus, 'disabled'); } finally { h.destroy(); }
});
await test('Self accounts and restricted administrator targets have no access mutation controls', async () => {
    for (const override of [{ target: { id: actor.id, role: 'admin' } }, { target: { id: member.id, role: 'admin' }, currentUser: { id: actor.id, role: 'admin', adminPermissions: { can_manage_users: true } } }, { currentUser: { id: actor.id, role: 'admin', adminPermissions: {} } }]) {
        const h = accessHarness(override); try { assert.equal(h.buttons().length, 0); assert.equal(h.updates.length, 0); } finally { h.destroy(); }
    }
});
await test('A failed refresh after a saved operation displays the success and reload warning', async () => {
    for (const onRefresh of [async () => ({ success: false }), async () => { throw new Error('Offline'); }]) {
        const h = accessHarness({ onRefresh }); try { await h.click('Restore access'); await flush(); assert.equal(h.saved.length, 1); assert.equal(h.saved[0].success, true); assert.match(h.text, /Access saved.*directory could not be refreshed/); } finally { h.destroy(); }
    }
});
await test('A partially failed disable refreshes its factual status and preserves the server error', async () => {
    let refreshes = 0;
    const h = accessHarness({ onUpdate: async () => ({ success: false, error: 'Account access is disabled, but its sign-in ban could not be confirmed.' }), onRefresh: async () => { refreshes++; return { success: true }; } });
    try { await h.click('Restore access'); await flush(); assert.equal(refreshes, 1); assert.equal(h.saved.length, 0); assert.match(h.text, /access is disabled.*ban could not be confirmed/); } finally { h.destroy(); }
});
await test('Switching the selected member ignores an old pending access response', async () => {
    const gate = deferred();
    const h = accessHarness({ onUpdate: () => gate.promise });
    try { const pending = h.click('Restore access'); h.setTarget({ id: 'another-member', firstName: 'Another', role: 'student' }); gate.resolve({ success: true, message: 'Old access saved.' }); await pending; await flush(); assert.equal(h.saved.length, 0); assert.doesNotMatch(h.text, /Old access saved/); } finally { h.destroy(); }
});
console.log(`\n${passed} account control checks passed. No live accounts were changed.`);
