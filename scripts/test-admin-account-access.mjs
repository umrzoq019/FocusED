import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import * as primaryAdmin from '../app/lib/primary-admin.mjs';

// Execute the actual route with controlled Auth/database boundaries. No cloud
// account, password, session or status is changed by this verification.
const require = createRequire(import.meta.url);
const swc = require('next/dist/build/swc');
await swc.loadBindings();
const compile = async filename => (await swc.transform(readFileSync(filename, 'utf8'), {
    filename, jsc: { parser: { syntax: 'ecmascript' } }, module: { type: 'commonjs' },
})).code;
const securityModule = { exports: {} };
vm.runInNewContext(await compile('app/lib/security.js'), { module: securityModule, exports: securityModule.exports });
const routeCode = await compile('app/api/admin/users/route.js');
const { NextResponse } = require('next/server');
class AuthError extends Error { constructor(message, status = 401) { super(message); this.status = status; } }
const superAdmin = { id: 'actor', role: 'admin', is_primary_admin: true, admin_permissions: null };
const restricted = { id: 'actor', role: 'admin', admin_permissions: { can_manage_users: true } };
const targetStudent = { id: 'member', username: 'member', auth_user_id: 'native-member', role: 'student', disabled_at: '2026-10-08T08:00:00Z' };
function harness({ actor = superAdmin, target = targetStudent, lookupError, databaseError, nativeErrors = [], pendingDeletion = null } = {}) {
    let row = target ? { ...target } : null;
    const calls = [];
    class Query {
        constructor(table) { this.table = table; this.payload = null; }
        select() { return this; }
        eq(column, value) { this.column = column; this.value = value; return this; }
        neq() { return this; }
        update(payload) { this.payload = payload; return this; }
        upsert(payload) { this.payload = payload; return this; }
        async execute() {
            if (this.payload) {
                calls.push({ kind: 'database', table: this.table, payload: { ...this.payload } });
                if (databaseError) return { error: databaseError, data: null };
                if (!row || this.table === 'users' && row.id !== this.value) return { data: null, error: { code: 'PGRST116' } };
                if (this.table === 'users') row = { ...row, ...this.payload };
                return { data: row, error: null };
            }
            calls.push({ kind: 'lookup', table: this.table, value: this.value });
            if (this.table === 'admin_account_deletions') return { data: pendingDeletion, error: null };
            return { data: row?.id === this.value ? { ...row } : null, error: lookupError || null };
        }
        maybeSingle() { return this.execute(); }
        single() { return this.execute(); }
        then(done, fail) { return this.execute().then(done, fail); }
    }
    const admin = {
        from: table => new Query(table),
        auth: { admin: { updateUserById: async (id, payload) => {
            calls.push({ kind: 'native', id, payload: { ...payload } });
            return { data: { user: { id } }, error: nativeErrors.shift() || null };
        } } },
    };
    const authHelpers = {
        AuthError,
        authErrorResponse: error => NextResponse.json({ success: false, error: error instanceof AuthError ? error.message : 'Unexpected failure.' }, { status: error instanceof AuthError ? error.status : 500 }),
        requireAuth: async (req, options) => {
            calls.push({ kind: 'authorization', permission: options.permission });
            if (!req.headers.get('authorization')) throw new AuthError('Please sign in.');
            if (actor.disabled_at || actor.role !== 'admin' || !actor.is_primary_admin && actor.admin_permissions != null && actor.admin_permissions.can_manage_users !== true) throw new AuthError('Permission denied.', 403);
            return { profile: actor, admin };
        },
    };
    const routeModule = { exports: {} };
    vm.runInNewContext(routeCode, {
        module: routeModule, exports: routeModule.exports,
        require: id => id === 'next/server' ? { NextResponse } : id === 'node:crypto' ? require(id) : id.includes('serverAuth') ? authHelpers : id.includes('security') ? securityModule.exports : id.includes('primary-admin') ? primaryAdmin : id.includes('admin-account-deletion') ? { permanentlyDeleteAccount: async (auth, target, confirmation, username) => {
            if (target.role === 'admin' && !primaryAdmin.isPrimaryAdmin(auth.profile)) throw new AuthError('Only the primary administrator can permanently delete administrator accounts.',403);
            if (confirmation !== 'DELETE' || username !== target.username) throw new AuthError('Confirm permanent deletion.',400);
            if (target.id === auth.profile.id) throw new AuthError('Cannot delete yourself.',400);
            throw new Error('Deletion lifecycle is tested separately.');
        } } : (() => { throw new Error('Unexpected import: ' + id); })(),
        Date,
    });
    const invoke = async (method, body, { token = true, malformed = false } = {}) => {
        const req = new Request('http://localhost/api/admin/users', { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer controlled-native-token' } : {}) }, body: malformed ? '{' : JSON.stringify(body) });
        const response = await routeModule.exports[method](req);
        return { status: response.status, ...await response.json() };
    };
    return { invoke, calls, row: () => row, patch: updates => invoke('PATCH', { targetId: 'member', updates }) };
}
let passed = 0;
async function test(name, action) { await action(); passed++; console.log('PASS ' + name); }
const writes = value => value.calls.filter(call => ['native', 'database'].includes(call.kind));

await test('All account access mutations require the verified users permission', async () => {
    const h = harness(); assert.equal((await h.patch({ accountStatus: 'active' })).status, 200);
    assert.equal(h.calls[0].permission, 'can_manage_users');
    const unsigned = harness(); assert.equal((await unsigned.invoke('DELETE', { targetId: 'member' }, { token: false })).status, 401); assert.equal(writes(unsigned).length, 0);
});
await test('Students, teachers and disabled or unpermitted admins cannot change account access', async () => {
    for (const actor of [{ id: 'actor', role: 'student' }, { id: 'actor', role: 'teacher' }, { ...superAdmin, disabled_at: '2026-01-01' }, { ...restricted, admin_permissions: {} }]) {
        const h = harness({ actor }); assert.equal((await h.patch({ accountStatus: 'active' })).status, 403); assert.equal(writes(h).length, 0);
    }
});
await test('Malformed bodies and invalid target IDs return a validation error without writes', async () => {
    for (const body of [null, [], {}, { targetId: null }, { targetId: ' ', updates: {} }, { targetId: 'x'.repeat(201), updates: { accountStatus: 'active' } }]) {
        const h = harness(); assert.equal((await h.invoke('PATCH', body)).status, 400); assert.equal(writes(h).length, 0);
    }
    const h = harness(); assert.equal((await h.invoke('DELETE', {}, { malformed: true })).status, 400); assert.equal(writes(h).length, 0);
});
await test('A missing account returns 404 and a lookup outage returns 503', async () => {
    const missing = harness({ target: null }); assert.equal((await missing.patch({ accountStatus: 'active' })).status, 404); assert.equal(writes(missing).length, 0);
    const outage = harness({ lookupError: { message: 'offline' } }); assert.equal((await outage.patch({ accountStatus: 'active' })).status, 503); assert.equal(writes(outage).length, 0);
});
await test('Client-supplied disabled timestamps or native ban flags are rejected', async () => {
    for (const updates of [{ disabledAt: null }, { disabled_at: null }, { ban_duration: 'none' }, { isSuperAdmin: true }, {}]) {
        const h = harness(); assert.equal((await h.patch(updates)).status, 400); assert.equal(writes(h).length, 0);
    }
});
await test('Invalid roles and account statuses do not mutate either service', async () => {
    for (const updates of [{ role: 'owner' }, { role: {} }, { accountStatus: false }, { accountStatus: null }, { accountStatus: 'enabled' }]) {
        const h = harness(); assert.equal((await h.patch(updates)).status, 400); assert.equal(writes(h).length, 0);
    }
});
await test('Account status must be changed separately from password or profile edits', async () => {
    const h = harness(); assert.equal((await h.patch({ accountStatus: 'active', newPassword: 'ControlledNew42' })).status, 400); assert.equal(writes(h).length, 0);
});
await test('A permitted restricted admin can restore a student account', async () => {
    const h = harness({ actor: restricted }); assert.equal((await h.patch({ accountStatus: 'active' })).status, 200); assert.equal(h.row().disabled_at, null);
});
await test('Restricted admins cannot restore or disable administrator accounts', async () => {
    for (const status of ['active', 'disabled']) {
        const h = harness({ actor: restricted, target: { ...targetStudent, role: 'admin' } }); assert.equal((await h.patch({ accountStatus: status })).status, 403); assert.equal(writes(h).length, 0);
    }
    const h = harness({ actor: restricted, target: { ...targetStudent, role: 'admin' } }); assert.equal((await h.invoke('DELETE', { targetId: 'member' })).status, 403); assert.equal(writes(h).length, 0);
});
await test('Restricted admins cannot promote a member or assign administrator permissions', async () => {
    for (const updates of [{ role: 'admin' }, { adminPermissions: null }, { adminPermissions: { can_manage_users: true } }]) {
        const h = harness({ actor: restricted }); assert.equal((await h.patch(updates)).status, 403); assert.equal(writes(h).length, 0);
    }
});
await test('The primary administrator can restore another administrator', async () => {
    const h = harness({ target: { ...targetStudent, role: 'admin' } }); assert.equal((await h.patch({ accountStatus: 'active' })).status, 200);
});
await test('Administrators cannot disable, demote or restrict their own account', async () => {
    const target = { ...targetStudent, id: 'actor', role: 'admin', disabled_at: null };
    for (const updates of [{ accountStatus: 'disabled' }, { role: 'student' }, { adminPermissions: null }, { adminPermissions: {} }]) {
        const h = harness({ target }); assert.equal((await h.invoke('PATCH', { targetId: 'actor', updates })).status, 400); assert.equal(writes(h).length, 0);
    }
    const h = harness({ target }); assert.equal((await h.invoke('DELETE', { targetId: 'actor' })).status, 400); assert.equal(writes(h).length, 0);
});
await test('Restore removes the native ban before clearing the database restriction', async () => {
    const h = harness(); const result = await h.patch({ accountStatus: 'active' }); assert.equal(result.status, 200); assert.equal(result.disabledAt, null);
    assert.deepEqual(writes(h).map(call => call.kind), ['native', 'database']); assert.equal(writes(h)[0].payload.ban_duration, 'none'); assert.equal(h.row().disabled_at, null);
});
await test('Disable preserves learning records and saves the database guard before banning sign-in', async () => {
    const h = harness({ target: { ...targetStudent, disabled_at: null, study_plans: { preserved: true } } }); const result = await h.patch({ accountStatus: 'disabled' });
    assert.equal(result.status, 200); assert.equal(result.accountStatus, 'disabled'); assert.ok(result.disabledAt);
    assert.deepEqual(writes(h).map(call => call.kind), ['database', 'native']); assert.equal(writes(h)[1].payload.ban_duration, '876000h'); assert.deepEqual(h.row().study_plans, { preserved: true });
});
await test('A failed database disable never bans the native account', async () => {
    const h = harness({ databaseError: { message: 'offline' }, target: { ...targetStudent, disabled_at: null } }); assert.equal((await h.patch({ accountStatus: 'disabled' })).status, 503);
    assert.equal(h.calls.filter(call => call.kind === 'native').length, 0); assert.equal(h.row().disabled_at, null);
});
await test('A failed native ban retains the database restriction and reports the partial failure', async () => {
    const h = harness({ nativeErrors: [{ message: 'offline' }], target: { ...targetStudent, disabled_at: null } }); const result = await h.patch({ accountStatus: 'disabled' });
    assert.equal(result.status, 503); assert.match(result.error, /access is disabled.*ban could not be confirmed/i); assert.ok(h.row().disabled_at);
});
await test('A failed unban cannot clear disabled account access', async () => {
    const h = harness({ nativeErrors: [{ message: 'offline' }] }); assert.equal((await h.patch({ accountStatus: 'active' })).status, 503);
    assert.equal(h.calls.filter(call => call.kind === 'database').length, 0); assert.equal(h.row().disabled_at, targetStudent.disabled_at);
});
await test('A failed restore database save compensates with a native ban and keeps the account disabled', async () => {
    const h = harness({ databaseError: { message: 'offline' } }); const result = await h.patch({ accountStatus: 'active' }); assert.equal(result.status, 503);
    assert.deepEqual(writes(h).map(call => call.kind), ['native', 'database', 'native']); assert.equal(writes(h)[2].payload.ban_duration, '876000h'); assert.equal(h.row().disabled_at, targetStudent.disabled_at);
});
await test('A failed compensating ban is reported while the database restriction remains', async () => {
    const h = harness({ databaseError: { message: 'offline' }, nativeErrors: [null, { message: 'offline' }] }); const result = await h.patch({ accountStatus: 'active' });
    assert.equal(result.status, 503); assert.match(result.error, /access remains disabled.*ban could not be confirmed/i); assert.equal(h.row().disabled_at, targetStudent.disabled_at);
});
await test('An active account restore does not risk a redundant failed database write', async () => {
    const h = harness({ databaseError: { message: 'offline' }, target: { ...targetStudent, disabled_at: null } }); assert.equal((await h.patch({ accountStatus: 'active' })).status, 200);
    assert.equal(writes(h).length, 1); assert.equal(writes(h)[0].payload.ban_duration, 'none'); assert.equal(h.row().disabled_at, null);
});
await test('An account missing its native link can be disabled but cannot be restored', async () => {
    const target = { ...targetStudent, auth_user_id: null };
    const restore = harness({ target }); assert.equal((await restore.patch({ accountStatus: 'active' })).status, 409); assert.equal(writes(restore).length, 0);
    const disable = harness({ target }); assert.equal((await disable.patch({ accountStatus: 'disabled' })).status, 200); assert.equal(disable.calls.filter(call => call.kind === 'native').length, 0);
});
await test('New passwords are validated and stored exclusively in native Auth', async () => {
    for (const newPassword of ['weak', 42, 'A'.repeat(129)]) {
        const h = harness(); assert.equal((await h.patch({ newPassword })).status, 400); assert.equal(writes(h).length, 0);
    }
    const h = harness(); assert.equal((await h.patch({ newPassword: 'ControlledNew42' })).status, 200);
    assert.equal(writes(h).length, 1); assert.equal(writes(h)[0].id, 'native-member'); assert.equal(writes(h)[0].payload.password, 'ControlledNew42');
    const blank = harness(); assert.equal((await blank.patch({ newPassword: '' })).status, 200); assert.equal(writes(blank).length, 0);
});
await test('Missing native links prevent password or email changes', async () => {
    for (const updates of [{ newPassword: 'ControlledNew42' }, { email: 'new@example.test' }]) {
        const h = harness({ target: { ...targetStudent, auth_user_id: null } }); assert.equal((await h.patch(updates)).status, 409); assert.equal(writes(h).length, 0);
    }
});
await test('Native details saved before a failed profile write are reported truthfully', async () => {
    const h = harness({ databaseError: { message: 'offline' } }); const result = await h.patch({ newPassword: 'ControlledNew42', firstName: 'Updated' });
    assert.equal(result.status, 503); assert.match(result.error, /Sign-in details were saved/); assert.equal(writes(h)[0].kind, 'native');
});
await test('Invalid account creation roles and restricted administrator creation are rejected', async () => {
    const bad = harness(); assert.equal((await bad.invoke('POST', { role: 'owner' })).status, 400); assert.equal(writes(bad).length, 0);
    const limited = harness({ actor: restricted }); assert.equal((await limited.invoke('POST', { role: 'admin' })).status, 403); assert.equal(writes(limited).length, 0);
});
await test('Even unrestricted secondary administrators cannot edit another administrator', async () => {
    const actor = { ...superAdmin, is_primary_admin: false };
    for (const updates of [{ firstName:'Changed' },{ email:'new@example.test' },{ newPassword:'ControlledNew42' },{ accountStatus:'active' },{ role:'student' }]) {
        const h = harness({ actor, target:{ ...targetStudent,role:'admin' } }); assert.equal((await h.patch(updates)).status,403); assert.equal(writes(h).length,0);
    }
});
await test('The primary administrator cannot be disabled, demoted or edited by another admin', async () => {
    for (const updates of [{ firstName:'Changed' },{ email:'new@example.test' },{ accountStatus:'disabled' },{ role:'student' }]) {
        const h = harness({ actor:restricted,target:{ ...targetStudent,role:'admin',is_primary_admin:true,disabled_at:null } }); assert.equal((await h.patch(updates)).status,403); assert.equal(writes(h).length,0);
    }
});
await test('A deletion in progress cannot be edited or restored', async () => {
    const h=harness({pendingDeletion:{id:'reserved'}}); assert.equal((await h.patch({accountStatus:'active'})).status,409); assert.equal(writes(h).length,0);
});
console.log(`\n${passed} account access checks passed. No live accounts were changed.`);
