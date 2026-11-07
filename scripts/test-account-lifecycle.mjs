import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import * as identifiers from '../app/lib/login-identifier.mjs';
import * as teacherSchool from '../app/lib/teacher-school.mjs';

// Exercise the actual helpers and HTTP routes with controlled service/Auth
// boundaries. These tests never create, modify, sign into or delete a real user.
const require = createRequire(import.meta.url);
const swc = require('next/dist/build/swc');
const { NextResponse } = require('next/server');
await swc.loadBindings();
const compiled = new Map();
async function load(filename, imports = {}) {
    if (!compiled.has(filename)) compiled.set(filename, (await swc.transform(readFileSync(filename, 'utf8'), { filename, jsc: { parser: { syntax: 'ecmascript' } }, module: { type: 'commonjs' } })).code);
    const module = { exports: {} };
    vm.runInNewContext(compiled.get(filename), {
        module, exports: module.exports, process: { env: { NEXT_PUBLIC_SUPABASE_URL: 'https://controlled.invalid', NEXT_PUBLIC_SUPABASE_ANON_KEY: 'controlled-test-key' } },
        require: id => {
            if (Object.hasOwn(imports, id)) return imports[id];
            if (id === 'node:crypto') return require(id);
            if (id === 'next/server') return { NextResponse };
            if (id.includes('serverAuth')) return authHelpers;
            if (id.includes('login-identifier')) return identifiers;
            if (id.includes('teacher-school')) return teacherSchool;
            if (id.includes('security')) return security;
            if (id.includes('rate-limit')) return { createLimiter: () => () => ({ ok: true }) };
            throw new Error('Unexpected test import: ' + id);
        },
        Date, Set, Map, console,
    });
    return module.exports;
}
class AuthError extends Error { constructor(message, status = 401) { super(message); this.status = status; } }
const authHelpers = {
    AuthError,
    authErrorResponse: error => NextResponse.json({ success: false, error: error instanceof AuthError ? error.message : 'Unexpected failure.' }, { status: error instanceof AuthError ? error.status : 500 }),
};
const security = await load('app/lib/security.js');
const registration = await load('app/lib/email-registration.js');
const deletion = await load('app/lib/account-deletion.js', { '@supabase/supabase-js': { createClient: () => { throw new Error('Real Auth access forbidden in test'); } } });
const plain = value => JSON.parse(JSON.stringify(value));
const account = { firstName: 'Test', surname: 'Learner', username: 'test_learner', email: 'student@example.test', password: 'ControlledTest42', role: 'student' };
let passed = 0;
async function test(name, run) { await run(); passed++; console.log('PASS ' + name); }
async function fails(action, status, pattern) {
    await assert.rejects(action, error => error instanceof AuthError && error.status === status && (!pattern || pattern.test(error.message)));
}
function registrationHarness(options = {}) {
    const calls = [];
    class Query {
        constructor(table) { this.table = table; }
        select() { return this; }
        ilike(field, pattern) { this.field = field; this.pattern = pattern; return this; }
        limit() { return this; }
        eq(field, value) { this.field = field; this.value = value; return this; }
        insert(payload) { this.operation = 'insert'; this.payload = plain(payload); return this; }
        delete() { this.operation = 'delete'; return this; }
        single() { return this.execute(); }
        async execute() {
            calls.push({ table: this.table, operation: this.operation || 'select', field: this.field, pattern: this.pattern, value: this.value, payload: this.payload });
            if (this.table === 'auth_account_links') return { error: this.operation === 'insert' ? options.linkError || null : null };
            if (this.field === 'auth_user_id') return { data: options.profile === undefined ? { id: 'new-profile', auth_user_id: 'new-native', email: account.email, role: account.role, disabled_at: null } : options.profile, error: options.profileError || null };
            return { data: options.duplicate === this.field ? [{ id: 'existing' }] : [], error: options.availabilityError || null };
        }
        then(resolve, reject) { return this.execute().then(resolve, reject); }
    }
    const admin = { from: table => new Query(table), auth: { admin: { createUser: async payload => {
        calls.push({ operation: 'createUser', payload: plain(payload) });
        return options.createResult || { data: { user: { id: 'new-native' } }, error: null };
    } } } };
    return { admin, calls };
}

await test('Registration normalizes email and refuses malformed identities or elevated roles', () => {
    const valid = registration.registrationValues({ ...account, email: ' Student@Example.Test ', firstName: '<Test>' });
    assert.equal(valid.email, account.email); assert.equal(valid.firstName, 'Test');
    for (const bad of [null, [], {}, { ...account, email: 'a@-bad.test' }, { ...account, email: 'a@bad-.test' }, { ...account, email: 'a@bad..test' }, { ...account, email: 'not an email' }, { ...account, email: 'a'.repeat(255) + '@example.test' }, { ...account, password: 'weak' }, { ...account, username: 'a%' }, { ...account, firstName: 42 }, { ...account, surname: '1234' }, { ...account, role: 'admin' }, { ...account, role: {} }]) assert.throws(() => registration.registrationValues(bad), error => error.status === 400);
});
await test('Teacher registration requires a real school name and preserves international names without a fixed directory', () => {
    for (const schoolName of [undefined, null, {}, '', '   ', 'A', '!!!', 'x'.repeat(161), '<School>', 'School\u0000Name']) {
        assert.throws(() => registration.registrationValues({ ...account, role: 'teacher', schoolName }), error => error.status === 400 && /school/i.test(error.message));
    }
    for (const schoolName of ["Toshkent shahridagi 12-maktab", 'Школа № 12', '서울고등학교', '北京中学', "King’s College School"]) {
        assert.equal(registration.registrationValues({ ...account, role: 'teacher', schoolName }).schoolName, schoolName);
    }
    assert.equal(registration.registrationValues({ ...account, role: 'teacher', schoolName: '  School  No.  12  ' }).schoolName, 'School No. 12');
    assert.equal(registration.registrationValues({ ...account, schoolName: 'Unrelated school' }).schoolName, undefined);
});
await test('A teacher school is persisted with native account creation and verified before success', async () => {
    const schoolName = 'Toshkent 12-maktab';
    const input = registration.registrationValues({ ...account, role: 'teacher', schoolName });
    const h = registrationHarness({ profile: { id: 'new-profile', auth_user_id: 'new-native', email: account.email, role: 'teacher' }, createResult: { data: { user: { id: 'new-native', user_metadata: { school_name: schoolName } } }, error: null } });
    assert.equal((await registration.createEmailAccount(h.admin, input)).success, true);
    const created = h.calls.find(call => call.operation === 'createUser').payload;
    assert.equal(created.user_metadata.school_name, schoolName);
    assert.equal(created.user_metadata.role, undefined);
    assert.equal(h.calls.find(call => call.table === 'auth_account_links' && call.operation === 'insert').payload.approved_role, 'teacher');
    const invalid = registrationHarness();
    await fails(() => registration.createEmailAccount(invalid.admin, { ...account, role: 'teacher' }), 400, /school/i);
    assert.equal(invalid.calls.length, 0);
    const lost = registrationHarness();
    await fails(() => registration.createEmailAccount(lost.admin, input), 503, /school details could not be verified/i);
    assert.equal(lost.calls.some(call => call.operation === 'delete'), false);
});
await test('User-supplied role claims and existing account IDs never reach native registration', async () => {
    const h = registrationHarness();
    const input = registration.registrationValues({ ...account, adminPermissions: null, admin_permissions: {}, auth_user_id: 'victim', profile_id: 'victim', email_confirm: false, user_metadata: { role: 'admin' } });
    const result = await registration.createEmailAccount(h.admin, input);
    assert.equal(result.confirmationRequired, false);
    const create = h.calls.find(call => call.operation === 'createUser').payload;
    assert.equal(create.email_confirm, true); assert.equal(create.email, account.email); assert.equal(create.password, account.password);
    assert.deepEqual(Object.keys(create.user_metadata).sort(), ['account_link_token', 'first_name', 'surname', 'username']);
    const handoff = h.calls.find(call => call.table === 'auth_account_links' && call.operation === 'insert').payload;
    assert.equal(handoff.approved_role, 'student'); assert.equal(handoff.profile_id, undefined); assert.equal(handoff.admin_permissions, undefined);
    assert.equal(handoff.token, create.user_metadata.account_link_token); assert.match(handoff.token, /^[a-f0-9-]{36}$/);
});
await test('Duplicate email or username and availability outages stop before any account mutation', async () => {
    for (const duplicate of ['email', 'username']) {
        const h = registrationHarness({ duplicate }); await fails(() => registration.createEmailAccount(h.admin, account), 409, /already|in use/);
        assert.equal(h.calls.some(call => ['insert', 'createUser', 'delete'].includes(call.operation)), false);
    }
    const h = registrationHarness({ availabilityError: { message: 'offline' } }); await fails(() => registration.createEmailAccount(h.admin, account), 503);
    assert.equal(h.calls.some(call => call.operation === 'createUser'), false);
});
await test('Literal username and email availability checks cannot expand SQL wildcard matches', async () => {
    const h = registrationHarness({ profile: { id: 'new-profile', auth_user_id: 'new-native', email: 'first_last@example.test', role: 'student' } }); await registration.createEmailAccount(h.admin, { ...account, username: 'first_last', email: 'first_last@example.test' });
    assert.equal(h.calls.find(call => call.field === 'username').pattern, 'first\\_last');
    assert.equal(h.calls.find(call => call.field === 'email').pattern, 'first\\_last@example.test');
});
await test('Native duplicate races remove only their own handoff token and preserve existing users', async () => {
    const h = registrationHarness({ createResult: { data: null, error: { code: 'email_exists' } } });
    await fails(() => registration.createEmailAccount(h.admin, account), 409);
    const removed = h.calls.filter(call => call.operation === 'delete'); assert.equal(removed.length, 1); assert.equal(removed[0].table, 'auth_account_links');
    assert.equal(removed[0].field, 'token'); assert.equal(removed[0].value, h.calls.find(call => call.operation === 'insert').payload.token);
});
await test('An unverified created profile is reported without deleting a possibly valid account', async () => {
    for (const profile of [null, { email: account.email, role: 'admin' }, { email: 'wrong@example.test', role: 'student' }, { email: account.email, role: 'student', disabled_at: '2026-01-01' }]) {
        const h = registrationHarness({ profile }); await fails(() => registration.createEmailAccount(h.admin, account), 503, /account was created/i);
        assert.equal(h.calls.some(call => call.operation === 'delete'), false);
    }
});

function deletionHarness(options = {}) {
    const calls = [];
    const admin = {
        storage: { from: bucket => ({
            list: async (folder, paging) => { calls.push({ operation: 'list', bucket, folder, paging: plain(paging) }); return options.list?.(bucket, folder, paging) || { data: [], error: null }; },
            remove: async paths => { calls.push({ operation: 'removeFiles', bucket, paths: plain(paths) }); return { error: options.storageRemoveError || null }; },
        }) },
        rpc: async (name, payload) => {
            calls.push({ operation: name, payload: plain(payload) });
            return { data: name === 'begin_account_deletion' ? { requestId: 'deletion-request' } : null, error: options.rpcErrors?.[name] || null };
        },
        from: table => ({ update: payload => {
            const query = { eq: () => query, select: () => query, single: async () => { calls.push({ operation: 'markAuthRemoved', table, payload: plain(payload) }); return { data: { id: 'deletion-request' }, error: options.markError || null }; } };
            return query;
        } }),
        auth: { admin: {
            signOut: async (token, scope) => { calls.push({ operation: 'revokeTemporary', token, scope }); return { error: null }; },
            deleteUser: async (id, soft) => { calls.push({ operation: 'deleteNative', id, soft }); return { error: options.nativeError || null }; },
            getUserById: async id => { calls.push({ operation: 'getNativeState', id }); return options.nativeState || { data: { user: { id, deleted_at: null } }, error: null }; },
        } },
    };
    const auth = { profile: { id: 'profile-owner', email: account.email }, user: { id: 'auth-owner' }, admin };
    const client = () => ({ auth: { signInWithPassword: async input => {
        calls.push({ operation: 'reauthenticate', input: plain(input) });
        return options.reauth || { data: { user: { id: 'auth-owner' }, session: { access_token: 'temporary-only-token' } }, error: null };
    } } });
    return { auth, admin, client, calls, run: (password = account.password, confirmation = 'DELETE') => deletion.deleteOwnAccount(auth, password, confirmation, client) };
}
await test('Deletion requires an exact confirmation and current-password proof for the signed-in owner', async () => {
    for (const [password, confirmation] of [['', 'DELETE'], [account.password, 'delete'], [42, 'DELETE'], ['x'.repeat(129), 'DELETE']]) {
        const h = deletionHarness(); await fails(() => h.run(password, confirmation), 400); assert.equal(h.calls.length, 0);
    }
    for (const reauth of [{ data: {}, error: { code: 'invalid_credentials' } }, { data: { user: { id: 'another-native-user' } }, error: null }]) {
        const h = deletionHarness({ reauth }); await fails(() => h.run(), 403); assert.deepEqual(h.calls.map(call => call.operation), ['reauthenticate']);
    }
});
await test('Deletion revokes only temporary proof and completes native removal before final private cleanup', async () => {
    const h = deletionHarness(); const result = await h.run(); assert.equal(result.emailReusable, true);
    const calls = h.calls.filter(call => call.operation !== 'list');
    assert.deepEqual(calls.map(call => call.operation), ['reauthenticate', 'revokeTemporary', 'begin_account_deletion', 'deleteNative', 'markAuthRemoved', 'finish_account_deletion']);
    assert.equal(calls[1].scope, 'local'); assert.equal(calls[1].token, 'temporary-only-token');
    assert.deepEqual(calls[2].payload, { p_profile_id: 'profile-owner', p_auth_user_id: 'auth-owner' });
    assert.equal(calls[3].soft, true); assert.equal(calls[3].id, 'auth-owner');
});
await test('Last-administrator or reservation refusal cannot delete files or native identity', async () => {
    const h = deletionHarness({ rpcErrors: { begin_account_deletion: { message: 'Create another unrestricted administrator before deleting this administrator account' } } });
    await fails(() => h.run(), 409, /another unrestricted administrator/);
    assert.equal(h.calls.some(call => ['list', 'deleteNative', 'finish_account_deletion'].includes(call.operation)), false);
});
await test('Private storage deletion recursively stays inside the two verified owner folders', async () => {
    const h = deletionHarness({ list: (bucket, folder) => bucket !== 'applicant_records' ? { data: [], error: null } : { data: folder === 'profile-owner' ? [{ name: 'documents', id: null }] : folder === 'profile-owner/documents' ? [{ name: 'evidence.pdf', id: 'storage-object' }] : [], error: null } });
    await h.run(); const removals = h.calls.filter(call => call.operation === 'removeFiles');
    assert.deepEqual(removals, [{ operation: 'removeFiles', bucket: 'applicant_records', paths: ['profile-owner/documents/evidence.pdf'] }]);
    assert.equal(h.calls.filter(call => call.operation === 'list').every(call => /^(profile-owner|auth-owner)(\/|$)/.test(call.folder)), true);
});
await test('Large personal folders are fully paginated and removed in bounded batches', async () => {
    const h = deletionHarness({ list: (bucket, folder, paging) => ({ data: bucket === 'applicant_records' && folder === 'profile-owner' ? paging.offset === 0 ? Array.from({ length: 1000 }, (_, index) => ({ name: `document-${index}.pdf`, id: `file-${index}` })) : paging.offset === 1000 ? [{ name: 'last.pdf', id: 'last-file' }] : [] : [], error: null }) });
    await h.run();
    const pages = h.calls.filter(call => call.operation === 'list' && call.bucket === 'applicant_records' && call.folder === 'profile-owner');
    assert.deepEqual(pages.map(call => call.paging.offset), [0, 1000]);
    const batches = h.calls.filter(call => call.operation === 'removeFiles');
    assert.equal(batches.length, 11); assert.equal(batches.every(call => call.paths.length <= 100), true);
    assert.equal(new Set(batches.flatMap(call => call.paths)).size, 1001);
});
await test('Unsafe storage paths stop deletion and restore the profile without native deletion', async () => {
    for (const name of ['../victim', 'nested/file', 'nested\\file', '..', '.']) {
        const h = deletionHarness({ list: () => ({ data: [{ name, id: 'malformed-file' }], error: null }) });
        await fails(() => h.run(), 503, /Sign-in remains available/);
        assert.equal(h.calls.some(call => ['removeFiles', 'deleteNative'].includes(call.operation)), false);
        assert.equal(h.calls.some(call => call.operation === 'cancel_account_deletion'), true);
    }
    const h = deletionHarness(); await fails(() => deletion.removeAccountStorage(h.admin, ['../victim']), 503); assert.equal(h.calls.length, 0);
});
await test('File removal and native removal failures compensate without pretending account deletion succeeded', async () => {
    const files = deletionHarness({ list: () => ({ data: [{ id: 'file', name: 'file.pdf' }], error: null }), storageRemoveError: { message: 'offline' } });
    await fails(() => files.run(), 503, /some private files may have been removed/i); assert.equal(files.calls.some(call => call.operation === 'deleteNative'), false);
    const native = deletionHarness({ nativeError: { message: 'offline' } }); await fails(() => native.run(), 503, /Sign-in remains available/);
    assert.deepEqual(native.calls.filter(call => ['getNativeState', 'cancel_account_deletion', 'finish_account_deletion'].includes(call.operation)).map(call => call.operation), ['getNativeState', 'cancel_account_deletion']);
});
await test('A lost Auth deletion response completes cleanup only after irreversible deletion is verified', async () => {
    for (const nativeState of [{ data: { user: { id: 'auth-owner', deleted_at: '2026-10-15' } }, error: null }, { data: { user: null }, error: { status: 404 } }]) {
        const h = deletionHarness({ nativeError: { message: 'response lost' }, nativeState }); assert.equal((await h.run()).success, true);
        assert.equal(h.calls.some(call => call.operation === 'cancel_account_deletion'), false);
        assert.equal(h.calls.some(call => call.operation === 'finish_account_deletion'), true);
    }
    const unknown = deletionHarness({ nativeError: { message: 'response lost' }, nativeState: { data: {}, error: { status: 503 } } });
    await fails(() => unknown.run(), 503, /status could not be confirmed/); assert.equal(unknown.calls.some(call => ['cancel_account_deletion', 'finish_account_deletion'].includes(call.operation)), false);
});
await test('Final cleanup errors remain explicit and retain the recovery intent after Auth is gone', async () => {
    for (const options of [{ markError: { message: 'offline' } }, { rpcErrors: { finish_account_deletion: { message: 'offline' } } }]) {
        const h = deletionHarness(options); await fails(() => h.run(), 503, /Sign-in was removed.*administrator attention/);
        assert.equal(h.calls.some(call => call.operation === 'cancel_account_deletion'), false);
    }
});

async function loginHarness(options = {}) {
    const calls = [], profile = options.profile === undefined ? { id: 'profile-owner', auth_user_id: 'auth-owner', email: account.email, disabled_at: null } : options.profile;
    const signins = options.signins ? [...options.signins] : [{ data: { user: { id: 'auth-owner' }, session: { access_token: 'access', refresh_token: 'refresh' } }, error: null }];
    const admin = {
        from: () => { const query = { select: () => query, ilike: (column, pattern) => { calls.push({ operation: 'lookup', column, pattern }); return query; }, maybeSingle: async () => ({ data: profile, error: options.lookupError || null }) }; return query; },
        rpc: async () => { calls.push({ operation: 'recordLogin' }); return { error: null }; },
        auth: { admin: {
            getUserById: async id => { calls.push({ operation: 'getNative', id }); return options.native || { data: { user: { id, email: account.email, deleted_at: null } }, error: null }; },
            updateUserById: async (id, updates) => { calls.push({ operation: 'activatePending', id, updates: plain(updates) }); return { error: options.confirmError || null }; },
        } },
    };
    const route = await load('app/api/auth/login/route.js', {
        '../../../lib/serverAuth': { ...authHelpers, getAdminClient: () => admin },
        '@supabase/supabase-js': { createClient: () => ({ auth: { signInWithPassword: async input => { calls.push({ operation: 'passwordProof', email: input.email }); return signins.shift(); } } }) },
    });
    return { calls, run: async (body = { identifier: account.username, password: account.password }) => {
        const response = await route.POST(new Request('http://localhost/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }));
        return { status: response.status, body: await response.json() };
    } };
}
await test('Pending signup activates only after native password proof and a matching linked email', async () => {
    const pending = { data: { user: null, session: null }, error: { code: 'email_not_confirmed', status: 400 } };
    const valid = { data: { user: { id: 'auth-owner' }, session: { access_token: 'access', refresh_token: 'refresh' } }, error: null };
    const h = await loginHarness({ signins: [pending, valid] }); assert.equal((await h.run()).status, 200);
    assert.deepEqual(h.calls.map(call => call.operation), ['lookup', 'passwordProof', 'getNative', 'activatePending', 'passwordProof', 'recordLogin']);
    assert.deepEqual(h.calls.find(call => call.operation === 'activatePending').updates, { email_confirm: true });
    for (const native of [{ data: { user: { email: 'different@example.test' } }, error: null }, { data: { user: { email: account.email, deleted_at: '2026-10-15' } }, error: null }]) {
        const mismatch = await loginHarness({ signins: [pending], native }); assert.equal((await mismatch.run()).status, 401);
        assert.equal(mismatch.calls.some(call => call.operation === 'activatePending'), false);
    }
});
await test('Incorrect passwords and disabled or missing profile mappings never activate pending identities', async () => {
    const wrong = await loginHarness({ signins: [{ data: { user: null, session: null }, error: { code: 'invalid_credentials', status: 400 } }] }); assert.equal((await wrong.run()).status, 401);
    assert.equal(wrong.calls.some(call => call.operation === 'getNative' || call.operation === 'activatePending'), false);
    for (const profile of [null, { email: account.email, auth_user_id: null }, { email: account.email, auth_user_id: 'auth-owner', disabled_at: '2026-10-15' }]) {
        const h = await loginHarness({ profile }); assert.equal((await h.run()).status, 401); assert.equal(h.calls.some(call => call.operation === 'passwordProof'), false);
    }
});
await test('Authentication outages report availability errors instead of incorrect passwords', async () => {
    const db = await loginHarness({ lookupError: { message: 'offline' } }); assert.equal((await db.run()).status, 503); assert.equal(db.calls.some(call => call.operation === 'passwordProof'), false);
    for (const error of [{ status: 503 }, { name: 'AuthRetryableFetchError' }, { status: 429 }]) {
        const h = await loginHarness({ signins: [{ data: {}, error }] }); assert.equal((await h.run()).status, error.status === 429 ? 429 : 503);
        assert.equal(h.calls.some(call => call.operation === 'activatePending'), false);
    }
});

await test('The public registration route creates immediate accounts and rejects malformed or privileged requests', async () => {
    const h = registrationHarness();
    const route = await load('app/api/auth/register/route.js', {
        '../../../lib/serverAuth': { ...authHelpers, getAdminClient: () => h.admin },
        '../../../lib/email-registration': registration,
    });
    const request = body => new Request('http://localhost/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
    for (const body of ['{', 'null', JSON.stringify({ ...account, role: 'admin' })]) assert.equal((await route.POST(request(body))).status, 400);
    assert.equal(h.calls.length, 0);
    const response = await route.POST(request(JSON.stringify(account)));
    assert.equal(response.status, 201); assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal((await response.json()).confirmationRequired, false);
});
await test('The account route requires authentication and ignores client-supplied deletion targets', async () => {
    const calls = [], ownerAuth = { profile: { id: 'signed-in-owner' }, user: { id: 'native-owner' } };
    const route = await load('app/api/auth/account/route.js', {
        '../../../lib/serverAuth': { ...authHelpers, requireAuth: async req => { if (!req.headers.get('authorization')) throw new AuthError('Please sign in.'); return ownerAuth; } },
        '../../../lib/account-deletion': { deleteOwnAccount: async (auth, password, confirmation) => { calls.push({ auth, password, confirmation }); return { success: true, emailReusable: true }; } },
    });
    const request = (body, token = true) => new Request('http://localhost/api/auth/account', { method: 'DELETE', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer controlled-token' } : {}) }, body });
    assert.equal((await route.DELETE(request(JSON.stringify({ password: account.password, confirmation: 'DELETE' }), false))).status, 401);
    assert.equal((await route.DELETE(request('{'))).status, 400); assert.equal(calls.length, 0);
    const response = await route.DELETE(request(JSON.stringify({ password: account.password, confirmation: 'DELETE', targetId: 'victim', auth_user_id: 'victim-native' })));
    assert.equal(response.status, 200); assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(calls.length, 1); assert.equal(calls[0].auth, ownerAuth); assert.equal(calls[0].password, account.password); assert.equal(calls[0].confirmation, 'DELETE');
});

await test('School profile updates validate the authenticated teacher and never accept client role claims', async () => {
    const calls = [];
    const teacher = { profile: { id: 'teacher-owner', role: 'teacher' }, user: { id: 'teacher-native' }, supabase: { auth: { updateUser: async value => { calls.push(plain(value)); return { error: null }; } } } };
    const routeFor = auth => load('app/api/auth/profile/route.js', { '../../../lib/serverAuth': { ...authHelpers, requireAuth: async () => auth } });
    const route = await routeFor(teacher);
    const request = value => new Request('http://localhost/api/auth/profile', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(value) });
    for (const schoolName of ['', {}, 'x'.repeat(161)]) assert.equal((await route.PATCH(request({ schoolName }))).status, 400);
    assert.equal(calls.length, 0);
    assert.equal((await route.PATCH(request({ schoolName: '  School  №  12  ', targetId: 'someone-else' }))).status, 200);
    assert.deepEqual(calls, [{ data: { school_name: 'School № 12' } }]);
    const student = await routeFor({ ...teacher, profile: { id: 'student-owner', role: 'student' } });
    assert.equal((await student.PATCH(request({ schoolName: 'Some school', role: 'teacher' }))).status, 400);
    const failed = await routeFor({ ...teacher, supabase: { auth: { updateUser: async () => ({ error: { message: 'offline' } }) } } });
    const response = await failed.PATCH(request({ schoolName: 'Some school' }));
    assert.equal(response.status, 503); assert.match((await response.json()).error, /school name could not be saved/i);
});

console.log(`\n${passed} account lifecycle checks passed. No live accounts, files or sessions were changed.`);
