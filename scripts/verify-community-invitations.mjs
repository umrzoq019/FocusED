// Native RLS + deployed API verification using one nonce-owned disposable
// identity/group. No original account, message or administrator setting changes.
import assert from 'node:assert/strict';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { existsSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

const [mode, base = 'http://127.0.0.1:3000', expectedDeployment] = process.argv.slice(2);
if (!['--run', '--cleanup'].includes(mode)) {
    console.log('node scripts/verify-community-invitations.mjs --run http://127.0.0.1:3000 [dpl_ID] | --cleanup'); process.exit(0);
}
assert.ok(['http://127.0.0.1:3000', 'https://focused-edu.vercel.app'].includes(base));
if (mode === '--run' && base.startsWith('https:')) assert.match(expectedDeployment || '', /^dpl_[A-Za-z0-9]+$/);
dotenv.config({ path: '.env.local', quiet: true });
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
assert.equal(new URL(url).hostname, 'ibizdudgcrimzqmhzpui.supabase.co');
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const service = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY, options);
const client = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, options), anon = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, options);
const ledger = '.codex-temp/community-invitations-ledger.json';
const reportFile = '.codex-temp/community-invitations-' + (base.startsWith('https:') ? 'production' : 'local') + '-results.json';
const report = { base, expectedDeployment, checks: [], fixtureCleaned: false, originalsPreserved: false, providerCalls: 0 };
let fixture, token, failure;
const canonical = value => Array.isArray(value) ? value.map(canonical) : value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])])) : value;
const digest = value => createHash('sha256').update(JSON.stringify(canonical(value))).digest('hex');
const save = () => writeFileSync(ledger, JSON.stringify(fixture, null, 2), { mode: 0o600 });
async function checked(query) { const r = await query; assert.ok(!r.error, 'Guarded database operation failed (' + (r.error?.code || 'unknown') + ').'); return r.data; }
async function check(name, fn) { await fn(); report.checks.push({ name, passed: true }); console.log('PASS ' + name); }
const tracked = ['users', 'user_courses', 'community_spaces', 'community_memberships', 'community_messages', 'community_requests', 'community_groups', 'community_group_members'];
const keyOf = (table, row) => table === 'user_courses' ? row.user_id + ':' + row.course_id : ['community_memberships','community_group_members'].includes(table) ? row.group_id + ':' + row.user_id : row.id;
async function rows(table) {
    const r = await service.from(table).select('*', { count: 'exact' }).limit(10000);
    assert.ok(!r.error && r.count === r.data.length, 'Incomplete original snapshot: ' + table); return r.data;
}
async function snapshot() {
    const out = {};
    for (const table of tracked) out[table] = Object.fromEntries((await rows(table)).map(row => [keyOf(table, row), digest(row)]));
    return out;
}
async function preserve() {
    const now = await snapshot();
    for (const table of tracked) for (const [key, hash] of Object.entries(fixture.originals[table])) assert.equal(now[table][key], hash, 'An original ' + table + ' row changed.');
    report.originalsPreserved = true;
}
async function identity() {
    assert.equal(fixture.kind, 'focused-community-invitations-qa'); assert.match(fixture.suffix, /^[a-f0-9]{12}$/); assert.match(fixture.nonce, /^[a-f0-9-]{36}$/);
    assert.equal(fixture.email, `focused.qa.invite.${fixture.suffix}@example.com`); assert.equal(fixture.username, `qa_invite_${fixture.suffix}`);
    assert.equal(fixture.groupId, `qa_invite_${fixture.suffix}`); assert.equal(fixture.messageId, `qa_invite_message_${fixture.suffix}`);
    if (!fixture.profileId) { assert.equal(fixture.createAttempted, false, 'Unrecorded Auth creation requires review.'); return {}; }
    assert.match(fixture.profileId, /^[a-f0-9-]{36}$/); assert.ok(!fixture.originals.users[fixture.profileId]);
    const profile = await checked(service.from('users').select('id,email,username,auth_user_id,role').eq('id', fixture.profileId).maybeSingle());
    if (profile) assert.ok(profile.email === fixture.email && profile.username === fixture.username && profile.auth_user_id === fixture.profileId && profile.role === 'student', 'Fixture profile identity changed.');
    const native = await service.auth.admin.getUserById(fixture.profileId);
    assert.ok(!native.error || native.error.status === 404);
    if (native.data?.user) assert.ok(native.data.user.email === fixture.email && native.data.user.user_metadata.focused_qa_nonce === fixture.nonce, 'Fixture Auth nonce changed.');
    return { profile, native: native.data?.user };
}
async function api(path, { method = 'GET', body, authenticated = true } = {}) {
    const response = await fetch(base + path, { method, cache: 'no-store', headers: { ...(authenticated ? { Authorization: 'Bearer ' + token } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
    return { status: response.status, body: await response.json() };
}
async function cleanup() {
    const { profile, native } = await identity();
    const group = await checked(service.from('community_spaces').select('*').eq('id', fixture.groupId).maybeSingle());
    if (group) {
        assert.equal(group.creator_id, fixture.profileId); assert.equal(group.name, `QA invite ${fixture.nonce}`); assert.equal(group.is_public, false);
        assert.ok((await checked(service.from('community_memberships').select('*').eq('group_id', fixture.groupId))).every(row => row.user_id === fixture.profileId));
        assert.ok((await checked(service.from('community_messages').select('*').eq('group_id', fixture.groupId))).every(row => row.id === fixture.messageId && row.author_id === fixture.profileId && row.body === `Invitation QA ${fixture.nonce}`));
        assert.deepEqual(await checked(service.from('community_requests').select('id').eq('group_id', fixture.groupId)), []);
    }
    if (profile) {
        for (const [table, column] of [['classes','teacher_id'],['courses','teacher_id'],['class_students','user_id'],['class_teachers','user_id'],['student_papers','student_id'],['community_groups','owner_id'],['community_notices','author_id'],['uni_posts','author_id'],['post_comments','author_id'],['exams','user_id'],['user_courses','user_id'],['prep_flashcards','user_id'],['contact_requests','user_id'],['premium_memberships','user_id'],['community_requests','requester_id']]) assert.deepEqual(await checked(service.from(table).select(column).eq(column, fixture.profileId)), [], 'Unexpected fixture ownership: ' + table);
        for (const [table, columns] of [['messages',['from_id','to_id']],['parent_student_links',['parent_id','student_id']]]) assert.deepEqual(await checked(service.from(table).select(columns[0]).or(columns.map(column => column + '.eq.' + fixture.profileId).join(','))), [], 'Unexpected shared fixture relationship.');
        assert.ok((await checked(service.from('community_spaces').select('id').eq('creator_id', fixture.profileId))).every(row => row.id === fixture.groupId));
        assert.ok((await checked(service.from('community_messages').select('id').eq('author_id', fixture.profileId))).every(row => row.id === fixture.messageId));
        assert.ok((await checked(service.from('community_memberships').select('group_id').eq('user_id', fixture.profileId))).every(row => row.group_id === fixture.groupId || row.group_id === fixture.publicId));
        const signed = await client.auth.signInWithPassword({ email: fixture.email, password: fixture.password });
        if (native) assert.ok(!signed.error && signed.data.session);
        if (signed.data.session) assert.ok(!(await service.auth.admin.signOut(signed.data.session.access_token, 'global')).error);
        await checked(service.from('users').update({ disabled_at: new Date().toISOString() }).eq('id', fixture.profileId).eq('email', fixture.email));
    }
    if (group) await checked(service.from('community_spaces').delete().eq('id', fixture.groupId).eq('creator_id', fixture.profileId).eq('is_public', false));
    if (profile) {
        if (fixture.publicId) await checked(service.from('community_memberships').delete().eq('group_id', fixture.publicId).eq('user_id', fixture.profileId));
        for (const table of ['study_sessions','user_credits']) await checked(service.from(table).delete().eq('user_id', fixture.profileId));
        await checked(service.from('users').delete().eq('id', fixture.profileId).eq('email', fixture.email).eq('auth_user_id', fixture.profileId));
    }
    if (native) assert.ok(!(await service.auth.admin.deleteUser(fixture.profileId)).error);
    await checked(service.from('auth_account_links').delete().eq('token', fixture.nonce).eq('email', fixture.email));
    if (fixture.profileId) assert.deepEqual(await checked(service.from('users').select('id').eq('id', fixture.profileId)), []);
    assert.deepEqual(await checked(service.from('community_spaces').select('id').eq('id', fixture.groupId)), []);
    await preserve(); report.fixtureCleaned = true; unlinkSync(ledger);
}
async function run() {
    assert.equal(existsSync(ledger), false, 'Clean the previous invitation fixture first.');
    const home = await fetch(base, { cache: 'no-store' }); assert.equal(home.status, 200);
    if (expectedDeployment) assert.equal((await home.text()).match(/data-dpl-id="([^"]+)"/)?.[1], expectedDeployment);
    const suffix = randomBytes(6).toString('hex');
    fixture = { kind: 'focused-community-invitations-qa', suffix, nonce: randomUUID(), email: `focused.qa.invite.${suffix}@example.com`, username: `qa_invite_${suffix}`, password: 'InviteQA9!' + randomBytes(24).toString('base64url'), groupId: `qa_invite_${suffix}`, messageId: `qa_invite_message_${suffix}`, createAttempted: false, originals: await snapshot() }; save();
    await checked(service.from('auth_account_links').insert({ token: fixture.nonce, email: fixture.email, approved_role: 'student' }));
    fixture.createAttempted = true; save();
    const created = await service.auth.admin.createUser({ email: fixture.email, password: fixture.password, email_confirm: true, user_metadata: { username: fixture.username, first_name: 'FocusED', surname: 'Invitation QA', focused_qa_nonce: fixture.nonce, account_link_token: fixture.nonce } });
    assert.ok(!created.error && created.data.user?.id); fixture.profileId = created.data.user.id; save(); await identity();
    const signed = await client.auth.signInWithPassword({ email: fixture.email, password: fixture.password }); assert.ok(!signed.error && signed.data.session); token = signed.data.session.access_token;
    const publicRows = await checked(anon.from('community_spaces').select('id,is_public')); assert.equal(publicRows.length, 1); assert.equal(publicRows[0].is_public, true); fixture.publicId = publicRows[0].id; save();
    await checked(service.from('community_spaces').insert({ id: fixture.groupId, name: `QA invite ${fixture.nonce}`, description: 'Disposable invitation verification.', creator_id: fixture.profileId }));
    const privateGroup = await checked(service.from('community_spaces').select('join_code,is_public').eq('id', fixture.groupId).single());
    await checked(service.from('community_messages').insert({ id: fixture.messageId, group_id: fixture.groupId, author_id: fixture.profileId, body: `Invitation QA ${fixture.nonce}` }));
    await check('Exactly one anonymous public community; private groups and messages are absent from native discovery', async () => {
        assert.equal(privateGroup.is_public, false); assert.deepEqual(await checked(anon.from('community_spaces').select('id').eq('id', fixture.groupId)), []); assert.deepEqual(await checked(anon.from('community_messages').select('id').eq('group_id', fixture.groupId)), []);
        assert.equal((await anon.from('community_spaces').select('join_code').limit(1)).error?.code, '42501');
    });
    await check('Signed-in nonmembers cannot read or enumerate a private group through RLS or API', async () => {
        assert.deepEqual(await checked(client.from('community_spaces').select('id').eq('id', fixture.groupId)), []); assert.deepEqual(await checked(client.from('community_messages').select('id').eq('group_id', fixture.groupId)), []);
        const list = await api('/api/community?view=groups'); assert.equal(list.status, 200); assert.ok(!list.body.groups.some(row => row.id === fixture.groupId));
        const direct = await api('/api/community?view=messages&groupId=' + fixture.groupId); assert.equal(direct.status, 404); assert.ok(!('messages' in direct.body));
    });
    await check('Service-only code join cannot be called by a browser role or forged with a group ID', async () => {
        assert.equal((await client.rpc('join_approved_community', { actor_id: fixture.profileId, invitation_code: privateGroup.join_code })).error?.code, '42501');
        assert.equal((await api('/api/community', { method: 'POST', body: { action: 'join_code', code: fixture.groupId } })).status, 400);
    });
    await check('A correct code grants membership and native/API reads without disclosing the code to ordinary members', async () => {
        const joined = await api('/api/community', { method: 'POST', body: { action: 'join_code', code: privateGroup.join_code } }); assert.equal(joined.status, 200); assert.equal(joined.body.groupId, fixture.groupId);
        assert.equal((await checked(client.from('community_messages').select('id').eq('group_id', fixture.groupId))).length, 1);
        const messages = await api('/api/community?view=messages&groupId=' + fixture.groupId); assert.equal(messages.status, 200); assert.equal(messages.body.invitationCode, null); assert.equal(messages.body.messages[0].id, fixture.messageId);
    });
    await checked(service.from('community_memberships').update({ role: 'owner' }).eq('group_id', fixture.groupId).eq('user_id', fixture.profileId));
    let replacement;
    await check('Managers can replace invitations; old codes fail while existing message history stays intact', async () => {
        const managerView = await api('/api/community?view=messages&groupId=' + fixture.groupId); assert.equal(managerView.body.invitationCode, privateGroup.join_code);
        const rotated = await api('/api/community', { method: 'POST', body: { action: 'rotate_invite', groupId: fixture.groupId } }); assert.equal(rotated.status, 200); replacement = rotated.body.invitationCode; assert.notEqual(replacement, privateGroup.join_code);
        assert.equal((await api('/api/community', { method: 'PATCH', body: { action: 'leave', groupId: fixture.groupId } })).status, 200);
        assert.equal((await api('/api/community', { method: 'POST', body: { action: 'join_code', code: privateGroup.join_code } })).status, 404);
        assert.deepEqual(await checked(client.from('community_messages').select('id').eq('group_id', fixture.groupId)), []);
        assert.equal((await api('/api/community', { method: 'POST', body: { action: 'join_code', code: replacement } })).status, 200);
        assert.equal((await checked(client.from('community_messages').select('id').eq('group_id', fixture.groupId))).length, 1);
    });
    await check('The public community is readable by guests and can be joined immediately by an active account', async () => {
        const joined = await api('/api/community', { method: 'POST', body: { action: 'join_public' } }); assert.equal(joined.status, 200); assert.equal(joined.body.groupId, fixture.publicId);
        assert.equal((await api('/api/community?view=messages&groupId=' + fixture.publicId, { authenticated: false })).status, 200);
    });
    if (expectedDeployment) { const final = await fetch(base, { cache: 'no-store' }); assert.equal((await final.text()).match(/data-dpl-id="([^"]+)"/)?.[1], expectedDeployment); }
}
try {
    if (mode === '--cleanup') { fixture = JSON.parse(readFileSync(ledger, 'utf8')); await cleanup(); }
    else { try { await run(); } catch (error) { failure = error; } finally { if (fixture && existsSync(ledger)) try { await cleanup(); } catch (error) { failure ||= error; report.cleanupError = error.message; } } }
} catch (error) { failure ||= error; }
if (failure) { report.failure = failure.message; process.exitCode = 1; }
report.ledgerRemains = existsSync(ledger); writeFileSync(reportFile, JSON.stringify(report, null, 2), { mode: 0o600 });
console.log(JSON.stringify({ checks: report.checks.length, fixtureCleaned: report.fixtureCleaned, originalsPreserved: report.originalsPreserved, ledgerRemains: report.ledgerRemains, report: reportFile, ...(report.failure ? { failure: report.failure } : {}), ...(report.cleanupError ? { cleanupError: report.cleanupError } : {}) }));
