import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createHash, randomUUID } from 'node:crypto';
import vm from 'node:vm';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import * as contact from '../app/lib/contact.mjs';
import * as providers from '../app/lib/provider-auth.mjs';
import * as communityModel from '../app/lib/community-validation.mjs';

dotenv.config({ path: '.env.local', quiet: true });
const accounts = JSON.parse(readFileSync('.codex-temp/qa-accounts.json', 'utf8'));
const url = process.env.NEXT_PUBLIC_SUPABASE_URL; assert.equal(new URL(url).hostname, 'ibizdudgcrimzqmhzpui.supabase.co');
const originalFetch = globalThis.fetch; let mailAttempts = 0;
const guardedFetch = async (input, options) => {
    const destination = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    if (new URL(destination).hostname === 'api.resend.com') { mailAttempts++; throw new Error('Real email delivery is prohibited during verification.'); }
    return originalFetch(input, options);
};
globalThis.fetch = guardedFetch;
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const service = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY, options), anon = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, options);
const clients = {}, tokens = {}, originals = {}, results = [], contactIds = [], requestIds = [], factIds = [], postIds = [], groupIds = [], classIds = [];
const marker = 'QA contact followup ' + randomUUID(), reportPath = '.codex-temp/contact-workspace-followup-native-results.json';
const require = createRequire(import.meta.url), swc = require('next/dist/build/swc'); await swc.loadBindings();
const names = ['app/lib/serverAuth.js', 'app/lib/rate-limit.js', 'app/lib/community-server.js', 'app/api/contact/route.js', 'app/api/admin/support/route.js', 'app/api/auth/providers/route.js', 'app/api/community-review/route.js'];
const codes = await Promise.all(names.map(async filename => (await swc.transform(readFileSync(filename, 'utf8'), { filename, jsc: { parser: { syntax: 'ecmascript' } }, module: { type: 'commonjs' } })).code));
function load(code, modules = {}) {
    const module = { exports: {} };
    vm.runInNewContext(code, { module, exports: module.exports, process, Date, URL, JSON, Buffer, Request, Response, AbortSignal, setTimeout, clearTimeout, fetch: guardedFetch, require: name => {
        if (name.endsWith('/serverAuth')) return modules.auth;
        if (name.endsWith('/rate-limit')) return modules.rate;
        if (name.endsWith('/community-server')) return modules.community;
        if (name.endsWith('/contact.mjs')) return contact;
        if (name.endsWith('/provider-auth.mjs')) return providers;
        if (name.endsWith('/community-validation.mjs')) return communityModel;
        return require(name);
    } }); return module.exports;
}
const auth = load(codes[0]), rate = load(codes[1]), communityServer = load(codes[2], { auth });
const route = load(codes[3], { auth, rate }), support = load(codes[4], { auth }), providerRoute = load(codes[5]), review = load(codes[6], { auth, community: communityServer });
async function must(query, label = 'Guarded cloud operation') { const result = await query; if (result.error) throw new Error(`${label} failed (${result.error.code || 'storage'}).`); return result.data; }
async function test(name, action) { await action(); results.push({ name, pass: true }); writeFileSync(reportPath, JSON.stringify(results, null, 2)); console.log('PASS ' + name); }
const ip = `198.51.100.${20 + Math.floor(Math.random() * 200)}`;
const req = (role, method, body, path = '/api/contact', source = ip) => new Request('http://localhost' + path, { method, headers: { 'Content-Type': 'application/json', 'x-forwarded-for': source, ...(tokens[role] ? { Authorization: 'Bearer ' + tokens[role] } : {}) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
const form = (extra = {}) => ({ requestId: randomUUID(), name: 'Disposable QA sender', email: accounts.student.email, subject: marker, message: 'A disposable enquiry. No email should be delivered during this test.', website: '', ...extra });
async function submit(role, body, source = ip) { contactIds.push(body.requestId); return route.POST(req(role, 'POST', body, '/api/contact', source)); }
let adminChanged = false, studentChanged = false;
async function permissions(value) { adminChanged = true; await must(service.from('users').update({ admin_permissions: value }).eq('id', accounts.admin.profileId).eq('auth_user_id', accounts.admin.authUserId)); }
async function studentState(value) { studentChanged = true; await must(service.from('users').update({ disabled_at: value }).eq('id', accounts.student.profileId).eq('auth_user_id', accounts.student.authUserId)); }
let guarded = false;
try {
    for (const role of ['student', 'teacher', 'admin']) {
        const account = accounts[role]; assert.ok(account && account.profileId && account.authUserId); assert.match(account.email, new RegExp(`^focused\\.qa\\.${role}\\.[a-z0-9]+@example\\.com$`));
        const profile = await must(service.from('users').select('id,email,auth_user_id,role,disabled_at,admin_permissions').eq('id', account.profileId).single());
        const native = await service.auth.admin.getUserById(account.authUserId); assert.ok(!native.error && native.data.user); assert.equal(profile.auth_user_id, account.authUserId); assert.equal(profile.email, account.email); assert.equal(native.data.user.email, account.email); assert.equal(profile.role, role); assert.equal(profile.disabled_at, null); originals[role] = profile;
        const client = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, options), sign = await client.auth.signInWithPassword({ email: account.email, password: account.password }); if (sign.error) throw new Error('Tracked disposable native sign-in failed.'); clients[role] = client; tokens[role] = sign.data.session.access_token;
    }
    guarded = true;
    // Refuse to mutate QA state that another verifier is already using.
    assert.equal((await must(service.from('community_requests').select('id').eq('requester_id', accounts.student.profileId).eq('status', 'pending'))).length, 0, 'Disposable requester has pending review work; refusing overlap.');
    await test('Actual contact status confirms delivery is unconfigured before submissions', async () => { const response = await route.GET(); assert.equal(response.status, 200); const body = await response.json(); assert.equal(body.emailConfigured, false, 'Email is configured: verification must not submit messages.'); assert.equal(body.recipient, contact.CONTACT_RECIPIENT); });
    await test('Actual provider discovery sanitizes native configuration and keeps deferred phone sign-in hidden', async () => { const response = await providerRoute.GET(); assert.equal(response.status, 200); const body = await response.json(); assert.equal(body.phone, false); assert.deepEqual(Object.keys(body.providers).sort(), ['apple', 'github', 'google']); assert.ok(Object.values(body.providers).every(value => typeof value === 'boolean')); });
    let anonymous;
    await test('Concurrent actual anonymous submissions create one queued message and one replay', async () => {
        anonymous = form(); const responses = await Promise.all([submit('guest', anonymous), submit('guest', anonymous)]); assert.deepEqual(responses.map(response => response.status).sort(), [200, 201]);
        for (const response of responses) { const body = await response.json(); assert.equal(body.id, anonymous.requestId); assert.equal(body.recipient, contact.CONTACT_RECIPIENT); assert.equal(body.deliveryStatus, 'queued'); }
        const rows = await must(service.from('contact_requests').select('id,user_id,delivery_status,provider_id,sent_at').eq('id', anonymous.requestId)); assert.equal(rows.length, 1); assert.equal(rows[0].user_id, null); assert.equal(rows[0].provider_id, null); assert.equal(rows[0].sent_at, null);
    });
    await test('Identical submission replay remains idempotent and contains no internal throttle data', async () => { const response = await submit('guest', anonymous); assert.equal(response.status, 200); const body = await response.json(); assert.equal(body.id, anonymous.requestId); assert.equal(body.rate_key, undefined); });
    await test('A reused request reference cannot replace the saved message', async () => { const response = await submit('guest', { ...anonymous, message: 'An attempted replacement of the existing contact message.' }); assert.equal(response.status, 503); const saved = await must(service.from('contact_requests').select('message').eq('id', anonymous.requestId).single()); assert.equal(saved.message, anonymous.message); });
    await test('The database hourly contact limit counts unique messages, not idempotent replays', async () => {
        for (let index = 0; index < 4; index++) assert.equal((await submit('guest', form({ subject: marker + ' ' + index }))).status, 201);
        const blocked = form(); assert.equal((await submit('guest', blocked)).status, 429); assert.equal((await must(service.from('contact_requests').select('id').eq('id', blocked.requestId))).length, 0);
    });
    let owned;
    await test('Actual authenticated contact submissions bind the owner from native Auth rather than input', async () => { owned = form({ user_id: accounts.teacher.profileId, recipient: 'other@example.com' }); const response = await submit('student', owned, '203.0.113.80'); assert.equal(response.status, 201); const body = await response.json(); assert.equal(body.recipient, contact.CONTACT_RECIPIENT); const row = await must(service.from('contact_requests').select('user_id,delivery_status').eq('id', owned.requestId).single()); assert.equal(row.user_id, accounts.student.profileId); assert.equal(row.delivery_status, 'queued'); });
    await test('Contact RLS permits the owner and support admin but hides anonymous and unrelated records', async () => {
        assert.equal((await must(clients.student.from('contact_requests').select(contact.CONTACT_COLUMNS).in('id', [owned.requestId, anonymous.requestId]))).length, 1);
        assert.equal((await must(clients.teacher.from('contact_requests').select(contact.CONTACT_COLUMNS).eq('id', owned.requestId))).length, 0);
        assert.equal((await must(clients.admin.from('contact_requests').select(contact.CONTACT_COLUMNS).in('id', [owned.requestId, anonymous.requestId]))).length, 2);
        assert.equal((await anon.from('contact_requests').select('id').eq('id', owned.requestId)).error?.code, '42501');
    });
    await test('Browser roles cannot select private rate keys or call the submission RPC', async () => {
        for (const role of ['student', 'teacher', 'admin']) { assert.equal((await clients[role].from('contact_requests').select('rate_key').eq('id', owned.requestId)).error?.code, '42501'); const result = await clients[role].rpc('submit_contact_request', { request_data: contact.validateContact(form()), owner_id: accounts[role].profileId, throttle_key: createHash('sha256').update(marker + role).digest('hex') }); assert.equal(result.error?.code, '42501'); }
    });
    await test('Owners and administrators cannot bypass contact write handlers through the browser database', async () => {
        for (const role of ['student', 'admin']) { const change = await clients[role].from('contact_requests').update({ admin_status: 'resolved' }).eq('id', owned.requestId); assert.equal(change.error?.code, '42501'); }
    });
    await test('Actual support inbox rejects guests, students and teachers', async () => { assert.equal((await support.GET(req('guest', 'GET', undefined, '/api/admin/support'))).status, 401); for (const role of ['student', 'teacher']) assert.equal((await support.GET(req(role, 'GET', undefined, '/api/admin/support'))).status, 403); });
    await test('Actual support inbox exposes safe projections and validated pagination to administrators', async () => {
        const response = await support.GET(req('admin', 'GET', undefined, '/api/admin/support')), body = await response.json(); assert.equal(response.status, 200); assert.ok(body.rows.some(row => row.id === owned.requestId)); assert.ok(body.rows.every(row => !Object.hasOwn(row, 'rate_key'))); assert.equal(body.emailConfigured, false); assert.equal(body.recipient, contact.CONTACT_RECIPIENT); assert.equal(body.key, undefined);
        assert.equal((await support.GET(req('admin', 'GET', undefined, '/api/admin/support?page=0'))).status, 400);
    });
    await test('Actual support status changes persist and reject unknown actions', async () => {
        const response = await support.PATCH(req('admin', 'PATCH', { id: owned.requestId, action: 'status', status: 'in_progress' }, '/api/admin/support')); assert.equal(response.status, 200); assert.equal((await must(service.from('contact_requests').select('admin_status').eq('id', owned.requestId).single())).admin_status, 'in_progress'); assert.equal((await support.PATCH(req('admin', 'PATCH', { id: owned.requestId, action: 'status', status: 'invented' }, '/api/admin/support'))).status, 400);
    });
    await test('Explicit delivery while unconfigured keeps the message queued and does not send email', async () => { const response = await support.PATCH(req('admin', 'PATCH', { id: owned.requestId, action: 'deliver' }, '/api/admin/support')); assert.equal(response.status, 200); const body = await response.json(); assert.equal(body.deliveryStatus, 'queued'); assert.equal(body.configured, false); assert.equal(mailAttempts, 0); });
    await test('Settings-only admins can inspect integration status but cannot read or change contact messages', async () => {
        await permissions({ can_manage_settings: true }); const response = await support.GET(req('admin', 'GET', undefined, '/api/admin/support')), body = await response.json(); assert.equal(response.status, 200); assert.equal(body.canSupport, false); assert.equal(body.rows.length, 0); assert.equal(body.total, 0);
        assert.equal((await support.PATCH(req('admin', 'PATCH', { id: owned.requestId, action: 'status', status: 'resolved' }, '/api/admin/support'))).status, 403);
        assert.equal((await must(clients.admin.from('contact_requests').select(contact.CONTACT_COLUMNS).eq('id', owned.requestId))).length, 0);
    });
    await test('Support-only admins cannot configure email, and ungranted admins cannot access support', async () => {
        await permissions({ can_manage_support: true }); assert.equal((await support.POST(req('admin', 'POST', { from: 'offline@example.com' }, '/api/admin/support'))).status, 403);
        await permissions({}); assert.equal((await support.GET(req('admin', 'GET', undefined, '/api/admin/support'))).status, 403); await permissions(originals.admin.admin_permissions);
    });
    await test('Disabled native profiles cannot submit contact requests despite a still-valid JWT', async () => { await studentState(new Date().toISOString()); assert.equal((await submit('student', form(), '203.0.113.81')).status, 403); assert.equal((await must(clients.student.from('contact_requests').select(contact.CONTACT_COLUMNS).eq('id', owned.requestId))).length, 0); await studentState(originals.student.disabled_at); });
    let publicFact, hiddenFact;
    await test('Followup policy lets anonymous visitors read published university facts while hiding drafts', async () => {
        const university = (await must(service.from('universities').select('id').limit(1)))[0]; assert.ok(university);
        publicFact = 'qa_fact_' + randomUUID(); hiddenFact = 'qa_fact_' + randomUUID(); factIds.push(publicFact, hiddenFact);
        const values = { university_id: university.id, metric: 'ranking', value_text: marker, unit: '', period: 'Disposable test, not an actual ranking', provider: 'QA fixture', source_url: 'https://example.com/qa', verified_at: new Date().toISOString(), notes: 'Temporary verification only.' };
        await must(service.from('university_facts').insert([{ ...values, id: publicFact, published: true }, { ...values, id: hiddenFact, published: false }]));
        const rows = await must(anon.from('university_facts').select('id').in('id', [publicFact, hiddenFact])); assert.deepEqual(rows.map(row => row.id), [publicFact]);
        assert.equal((await must(clients.student.from('university_facts').select('id').eq('id', hiddenFact))).length, 0); assert.equal((await must(clients.admin.from('university_facts').select('id').eq('id', hiddenFact))).length, 1);
    });
    await test('Public facts remain protected from anonymous writes and unauthorized draft reads', async () => { const result = await anon.from('university_facts').update({ value_text: 'forged' }).eq('id', publicFact); assert.equal(result.error?.code, '42501'); await permissions({}); assert.equal((await must(clients.admin.from('university_facts').select('id').eq('id', hiddenFact))).length, 0); await permissions(originals.admin.admin_permissions); });
    await test('Followup approval rejects an inactive requester while allowing a stale request to be rejected', async () => {
        const id = 'qa_request_' + randomUUID(); requestIds.push(id); await must(service.from('community_requests').insert({ id, requester_id: accounts.student.profileId, kind: 'tag', payload: { label: 'QA stale request', reason: 'Temporary disabled-request verification.' } }));
        await studentState(new Date().toISOString()); const approve = await review.POST(req('admin', 'POST', { action: 'decide', requestId: id, approve: true }, '/api/community-review')); assert.notEqual(approve.status, 200); assert.equal((await must(service.from('community_requests').select('status').eq('id', id).single())).status, 'pending');
        const reject = await review.POST(req('admin', 'POST', { action: 'decide', requestId: id, approve: false, note: 'Account is inactive.' }, '/api/community-review')); assert.equal(reject.status, 200); assert.equal((await reject.json()).status, 'rejected'); assert.equal((await must(service.from('community_requests').select('status,reviewed_by').eq('id', id).single())).reviewed_by, accounts.admin.profileId); await studentState(originals.student.disabled_at);
    });
    await test('Legacy public-group creation cannot bypass administrator approvals', async () => {
        for (const role of ['student', 'teacher']) { const id = 'qa_bypass_' + randomUUID(); groupIds.push(id); const result = await clients[role].from('community_groups').insert({ id, owner_id: accounts[role].profileId, owner_name: 'QA member', name: marker, description: 'Denied public group.', is_private: false }); assert.equal(result.error?.code, '42501'); }
    });
    let privateGroup, classroom, privatePost;
    await test('Teachers can still create a private classroom stream and enroll their learner', async () => {
        privateGroup = 'qa_private_' + randomUUID(); classroom = 'qa_class_' + randomUUID(); privatePost = 'qa_post_' + randomUUID(); groupIds.push(privateGroup); classIds.push(classroom); postIds.push(privatePost);
        await must(clients.teacher.from('community_groups').insert({ id: privateGroup, owner_id: accounts.teacher.profileId, owner_name: 'QA teacher', name: marker, description: 'Private class stream', is_private: true, password: randomUUID() }));
        await must(clients.teacher.from('community_group_members').insert([{ group_id: privateGroup, user_id: accounts.teacher.profileId }, { group_id: privateGroup, user_id: accounts.student.profileId }]));
        await must(clients.teacher.from('classes').insert({ id: classroom, name: marker, subject: 'Physics', teacher_id: accounts.teacher.profileId, teacher_name: 'QA teacher', code: 'QA' + randomUUID().replaceAll('-', '').slice(0, 12), group_chat_id: privateGroup }));
        await must(clients.teacher.from('class_students').insert({ class_id: classroom, user_id: accounts.student.profileId, name: 'QA learner' }));
        await must(clients.teacher.from('uni_posts').insert({ id: privatePost, author_id: accounts.teacher.profileId, author_name: 'QA teacher', group_id: privateGroup, title: marker, content: 'Private classroom announcement fixture.' }));
        assert.equal((await must(clients.student.from('uni_posts').select('id,content').eq('id', privatePost))).length, 1);
    });
    await test('Private classroom streams remain hidden from guests and ungranted unrelated admins', async () => {
        const guest = await anon.from('uni_posts').select('id').eq('id', privatePost); assert.ok(guest.error || guest.data.length === 0); await permissions({}); assert.equal((await must(clients.admin.from('uni_posts').select('id').eq('id', privatePost))).length, 0); await permissions(originals.admin.admin_permissions);
        const change = await clients.teacher.from('community_groups').update({ is_private: false }).eq('id', privateGroup); assert.equal(change.error?.code, '42501'); assert.equal((await must(service.from('community_groups').select('is_private').eq('id', privateGroup).single())).is_private, true);
    });
    await test('The complete native verification emitted no automatic or manual email', async () => { assert.equal(mailAttempts, 0); assert.equal((await route.GET()).status, 200); assert.equal((await (await route.GET()).json()).emailConfigured, false); });
} catch (error) { results.push({ name: 'Native contact and followup verification completes', pass: false, error: error.message }); }
finally {
    const errors = [];
    if (guarded) {
        for (const [label, action] of [
            ['QA student state', () => studentChanged && studentState(originals.student.disabled_at)], ['QA admin grants', () => adminChanged && permissions(originals.admin.admin_permissions)],
            ['Exact contact fixtures', () => contactIds.length && must(service.from('contact_requests').delete().in('id', [...new Set(contactIds)]))],
            ['Exact review fixtures', () => requestIds.length && must(service.from('community_requests').delete().in('id', requestIds))],
            ['Exact public fact fixtures', () => factIds.length && must(service.from('university_facts').delete().in('id', factIds))],
            ['Exact private post fixtures', () => postIds.length && must(service.from('uni_posts').delete().in('id', postIds))],
            ['Exact classroom fixtures', () => classIds.length && must(service.from('classes').delete().in('id', classIds).eq('teacher_id', accounts.teacher.profileId))],
            ['Exact group fixtures', () => groupIds.length && must(service.from('community_groups').delete().in('id', groupIds))],
        ]) try { await action(); } catch (error) { errors.push(label + ': ' + error.message); }
        try {
            for (const [table, ids] of [['contact_requests', contactIds], ['community_requests', requestIds], ['university_facts', factIds], ['uni_posts', postIds], ['classes', classIds], ['community_groups', groupIds]]) if (ids.length) assert.equal((await must(service.from(table).select('id').in('id', [...new Set(ids)]))).length, 0, 'Fixture cleanup incomplete: ' + table);
            const finalAdmin = await must(service.from('users').select('admin_permissions').eq('id', accounts.admin.profileId).single()), finalStudent = await must(service.from('users').select('disabled_at').eq('id', accounts.student.profileId).single()); assert.deepEqual(finalAdmin.admin_permissions, originals.admin.admin_permissions); assert.equal(finalStudent.disabled_at, originals.student.disabled_at); assert.equal(mailAttempts, 0);
            if (errors.length) throw new Error(errors.join('; ')); results.push({ name: 'Exact contact, facts, requests and class fixtures removed; QA account state restored', pass: true });
        } catch (error) { results.push({ name: 'Native exact-fixture cleanup and account restoration', pass: false, error: error.message }); }
    }
    await Promise.all(Object.values(clients).map(client => client.auth.signOut({ scope: 'local' }))); globalThis.fetch = originalFetch;
    writeFileSync(reportPath, JSON.stringify(results, null, 2)); console.log(JSON.stringify({ passed: results.filter(value => value.pass).length, total: results.length, failures: results.filter(value => !value.pass) }, null, 2)); if (results.some(value => !value.pass)) process.exitCode = 1;
}
