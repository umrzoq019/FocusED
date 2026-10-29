// Original synthetic QA fixtures only. No real student documents or original account edits.
// Explicit native API QA. At most three grading requests; no saved exams,
// enrolments, original-account edits, provider changes or billing changes.
import assert from 'node:assert/strict';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import dotenv from 'dotenv';
import { CHECKER_QUESTIONS, CHECKER_SCHEME, CHECKER_TYPED_ANSWER, checkerImageFixtures } from './fixtures/checker-paper.mjs';
import { assertCheckerRequestsSettled, checkerReviewOutcome } from './lib/checker-qa-guard.mjs';
import { createClient } from '@supabase/supabase-js';

const args = process.argv.slice(2), mode = args[0];
if (!(mode === '--cleanup' && args.length === 1 || mode === '--run-app-ready' && args.length === 2)) {
    console.log('After app-ready, root only: node scripts/verify-exam-checker.mjs --run-app-ready http://127.0.0.1:3000');
    console.log('Live/staged requires FOCUSED_EXPECTED_DEPLOYMENT=dpl_ID; pass the exact reviewed origin.');
    console.log('This deliberately calls the configured AI provider via THREE grading requests maximum. Do not repeat on local, staged and live merely for coverage.');
    console.log('Interrupted exact-fixture cleanup: node scripts/verify-exam-checker.mjs --cleanup');
    process.exit(0);
}
dotenv.config({ path: process.env.FOCUSED_ENV_FILE || '.env.local', quiet: true });
if (mode !== '--cleanup') assert.equal(process.env.FOCUSED_RUN_CHECKER_AI_QA, 'yes', 'Root approval is required: set FOCUSED_RUN_CHECKER_AI_QA=yes after source/deployment review.');
const origin = args[1] || 'http://127.0.0.1:3000', target = new URL(origin);
const local = ['http://127.0.0.1:3000', 'http://localhost:3000'].includes(origin);
const live = origin === 'https://focused-edu.vercel.app';
const staged = target.protocol === 'https:' && /^edumark(?:-pro)?-[a-z0-9]+-focus-ed\.vercel\.app$/.test(target.hostname);
assert.ok(local || live || staged, 'Unexpected checker-verification origin.');
assert.equal(target.origin, origin, 'Pass an origin without a path, query, credentials or fragment.');
const deployment = !local ? process.env.FOCUSED_EXPECTED_DEPLOYMENT : null;
if (!local && mode !== '--cleanup') assert.match(deployment || '', /^dpl_[A-Za-z0-9]+$/, 'Provide the exact expected deployment before any fixture is created.');
const databaseURL = process.env.NEXT_PUBLIC_SUPABASE_URL;
assert.equal(new URL(databaseURL).hostname, 'ibizdudgcrimzqmhzpui.supabase.co', 'Unexpected native verification database.');
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(databaseURL, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY, options);
const publicDB = createClient(databaseURL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, options);
const ledgerPath = '.codex-temp/exam-checker-qa-ledger.json';
const prefix = `.codex-temp/exam-checker-${mode === '--cleanup' ? 'cleanup' : live ? 'production' : staged ? 'staged' : 'local'}`;
const report = { origin, deployment: deployment || null, checkedAt: new Date().toISOString(), checks: [], gradingRequests: 0, requestLimit: 3, originalProfilesPreserved: false, originalEnrollmentsPreserved: false, originalCreditsPreserved: false, originalUsagePreserved: false, fixtureCleaned: false, providerCalls: 'Not directly observed; each API request may extract text, mark and perform a bounded correction.' };
let fixture, accessToken, imageFixtures;
const canonical = value => Array.isArray(value) ? value.map(canonical) : value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])])) : value;
const digest = value => createHash('sha256').update(JSON.stringify(canonical(value))).digest('hex');
mkdirSync('.codex-temp', { recursive: true });
const save = () => writeFileSync(ledgerPath, JSON.stringify(fixture, null, 2), { mode: 0o600 });
async function checked(query, message = 'A guarded checker verification query failed.') { const result = await query; if (result.error) throw Error(message); return result.data; }
async function check(name, action) {
    try { await action(); report.checks.push({ name, passed: true }); console.log('PASS ' + name); }
    catch (error) { report.checks.push({ name, passed: false, error: error.message.split('\n')[0].slice(0, 300) }); throw error; }
}
const requestHeaders = () => ({
    // Existing development OIDC token, if available; never printed or persisted.
    ...(!local && process.env.VERCEL_OIDC_TOKEN ? { 'x-vercel-trusted-oidc-idp-token': process.env.VERCEL_OIDC_TOKEN } : {}),
});
async function appFetch(path, init = {}) {
    assert.ok(path.startsWith('/') && !path.startsWith('//'), 'Only same-origin application requests are allowed.');
    return fetch(origin + path, { ...init, headers: { ...requestHeaders(), ...(init.headers || {}) }, redirect: 'error', cache: 'no-store' });
}
async function verifyDeployment() {
    const response = await appFetch('/exam-creator', { signal: AbortSignal.timeout(30000) });
    assert.equal(response.status, 200, 'Application HTML is unavailable or protected. Authenticate normally; do not disable protection.');
    const html = await response.text();
    assert.ok(!/Authentication Required|Log in to Vercel/.test(html), 'A Vercel protection page was returned.');
    const observed = html.match(/data-dpl-id="([^"]+)"/)?.[1] || null;
    if (deployment) assert.equal(observed, deployment, 'The deployment does not match the reviewed source.');
    report.observedDeployment = observed;
}
async function all(table, order) {
    const rows = [];
    for (let offset = 0; offset < 20000; offset += 500) {
        let query = admin.from(table).select('*');
        for (const column of order) query = query.order(column);
        const page = await checked(query.range(offset, offset + 499), `Original ${table} snapshot could not be read.`);
        rows.push(...page); if (page.length < 500) return rows;
    }
    throw Error(`The ${table} snapshot exceeded its reviewed boundary.`);
}
async function originalsSnapshot() {
    const [profiles, enrollments, credits, usage] = await Promise.all([all('users', ['id']), all('user_courses', ['user_id', 'course_id']), all('user_credits', ['user_id']), all('assessment_usage', ['id'])]);
    return { profiles: profiles.map(row => ({ id: row.id, authUserId: row.auth_user_id, sha256: digest(row) })), enrollments: { count: enrollments.length, sha256: digest(enrollments) }, credits: credits.map(row => ({ id: row.user_id, sha256: digest(row) })), usage: usage.map(row => ({ id: row.id, sha256: digest(row) })) };
}
async function preserveOriginals() {
    const current = await originalsSnapshot();
    const profiles = new Map(current.profiles.map(row => [row.id, row]));
    for (const row of fixture.originals.profiles) assert.deepEqual(profiles.get(row.id), row, 'An original full user profile changed; manual review is required.');
    report.originalProfilesPreserved = true;
    assert.deepEqual(current.enrollments, fixture.originals.enrollments, 'Original enrolments changed; QA will not overwrite or reverse them.'); report.originalEnrollmentsPreserved = true;
    for (const [key, flag] of [['credits', 'originalCreditsPreserved'], ['usage', 'originalUsagePreserved']]) {
        const rows = new Map(current[key].map(row => [row.id, row]));
        for (const before of fixture.originals[key]) assert.deepEqual(rows.get(before.id), before, `An original ${key} record changed; no automatic rollback will be attempted.`);
        report[flag] = true;
    }
}
function validateLedger() {
    assert.equal(fixture?.kind, 'focused-exam-checker-native-qa'); assert.equal(fixture.project, 'ibizdudgcrimzqmhzpui');
    assert.match(fixture.suffix || '', /^[a-f0-9]{12}$/); assert.match(fixture.nonce || '', /^[a-f0-9-]{36}$/);
    assert.equal(fixture.email, `focused.qa.checker.${fixture.suffix}@example.com`); assert.equal(fixture.username, `qa_ck_${fixture.suffix}`);
    assert.ok(Number.isFinite(Date.parse(fixture.createdAt)) && Array.isArray(fixture.originals?.profiles));
    assert.equal(digest(fixture.originals), fixture.originalDigest, 'Original-record ledger proof changed.');
    assert.ok(Array.isArray(fixture.requests) && fixture.requests.length <= 3, 'The durable three-request bound is invalid.');
    if (fixture.authUserId) {
        assert.match(fixture.authUserId, /^[a-f0-9-]{36}$/); assert.equal(fixture.profileId, fixture.authUserId);
        assert.ok(!fixture.originals.profiles.some(row => row.id === fixture.profileId || row.authUserId === fixture.authUserId), 'Cleanup refused: fixture overlaps an original identity.');
    }
}
async function validateFixture() {
    validateLedger();
    if (!fixture.authUserId) {
        if (fixture.nativeCreateAttempted) throw Error('Auth creation was attempted without a recorded ID. Preserve this ledger for manual review.');
        return { profile: null, native: null };
    }
    const profile = await checked(admin.from('users').select('id,email,username,auth_user_id,role,is_premium,is_primary_admin').eq('id', fixture.profileId).maybeSingle());
    if (profile) assert.ok(profile.id === fixture.authUserId && profile.email === fixture.email && profile.username === fixture.username && profile.auth_user_id === fixture.authUserId && profile.role === 'student' && profile.is_premium !== true && profile.is_primary_admin !== true, 'Cleanup refused: fixture identity/access changed.');
    const result = await admin.auth.admin.getUserById(fixture.authUserId);
    if (result.error && result.error.status !== 404) throw Error('Native fixture ownership could not be verified.');
    const native = result.data?.user;
    if (native) assert.ok(native.email === fixture.email && native.user_metadata?.focused_qa_nonce === fixture.nonce, 'Cleanup refused: native fixture nonce changed.');
    return { profile, native };
}
async function prepareFixture() {
    assert.equal(existsSync(ledgerPath), false, 'A checker QA ledger remains. Run --cleanup before another run; do not resend grading requests.');
    const originals = await originalsSnapshot(), suffix = randomBytes(6).toString('hex');
    fixture = { kind: 'focused-exam-checker-native-qa', project: 'ibizdudgcrimzqmhzpui', suffix, nonce: randomUUID(), origin, deployment: deployment || null, email: `focused.qa.checker.${suffix}@example.com`, username: `qa_ck_${suffix}`, password: `FocusQA9!${randomBytes(24).toString('base64url')}`, createdAt: new Date().toISOString(), originals, originalDigest: digest(originals), requests: [] };
    save();
    await checked(admin.from('auth_account_links').insert({ token: fixture.nonce, email: fixture.email, approved_role: 'student' }), 'Exact disposable student handoff could not be created.');
    fixture.nativeCreateAttempted = true; save();
    const created = await admin.auth.admin.createUser({ email: fixture.email, password: fixture.password, email_confirm: true, user_metadata: { first_name: 'FocusED', surname: 'Checker QA', username: fixture.username, account_link_token: fixture.nonce, focused_qa_nonce: fixture.nonce } });
    assert.ok(!created.error && created.data?.user?.id, 'Disposable student native identity could not be created.');
    fixture.authUserId = created.data.user.id; fixture.profileId = fixture.authUserId; save();
    const owned = await validateFixture(); assert.ok(owned.profile && owned.native, 'Disposable native student profile was not linked.');
    const response = await appFetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identifier: fixture.username, password: fixture.password }), signal: AbortSignal.timeout(30000) });
    const body = await response.json();
    assert.ok(response.ok && typeof body.session?.access_token === 'string', 'Disposable student username sign-in failed.');
    accessToken = body.session.access_token;
    const user = await publicDB.auth.getUser(accessToken); assert.equal(user.data?.user?.id, fixture.authUserId, 'The API session belongs to another actor.');
    report.originalProfileCount = originals.profiles.length;
}
async function probeAllowance() {
    const config = await checked(admin.from('premium_plan_config').select('settings').eq('id', true).single());
    assert.ok(Number(config.settings.free_checker) >= 3, 'The configured free checker allowance is below the reviewed three-request test; no settings will be changed.');
    imageFixtures = await checkerImageFixtures();
    report.fixtureKind = 'Original deterministic pen-stroke PNG; synthetic handwriting, not a real photo or a real student document.';
}
async function actorAllowance() {
    const [credit, usage] = await Promise.all([
        checked(admin.from('user_credits').select('*').eq('user_id', fixture.profileId).maybeSingle()),
        checked(admin.from('assessment_usage').select('*').eq('user_id', fixture.profileId).order('id')),
    ]);
    return { credit, usage };
}
function creditBalance(row) { return row ? Number(row.credits) : 30; }
async function settledAllowance() {
    const started = Date.now();
    while (true) {
        const value = await actorAllowance();
        if (!value.usage.some(row => row.status === 'reserved') || Date.now() - started >= 25000) return value;
        await new Promise(resolve => setTimeout(resolve, 1000));
    }
}
async function grading(label, paperFiles, expectReview) {
    await verifyDeployment(); await validateFixture();
    assert.ok(fixture.requests.length < 3, 'The three-grading-request safety bound was reached.');
    const before = await actorAllowance();
    assert.equal(before.usage.filter(row => row.status === 'reserved').length, 0, 'An earlier request is still reserved; do not start another provider request.');
    const request = { curriculum: 'Original FocusED QA', subject: 'Algebra', questions: CHECKER_QUESTIONS, markScheme: CHECKER_SCHEME, totalMarks: 2,
        studentAnswers: label === 'typed' ? { 1: CHECKER_TYPED_ANSWER } : {}, paperFiles, schemeFiles: [] };
    const attempt = { label, expectReview, startedAt: new Date().toISOString(), requestFingerprint: digest(request) };
    fixture.requests.push(attempt); save(); report.gradingRequests++;
    let response, body, transportFailed = false;
    try {
        response = await appFetch('/api/grade-paper', { method: 'POST', headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' }, body: JSON.stringify(request), signal: AbortSignal.timeout(140000) });
        body = await response.json(); attempt.status = response.status;
    } catch { transportFailed = true; attempt.transportFailed = true; }
    attempt.finishedAt = new Date().toISOString(); save();
    const after = await settledAllowance(), previousIds = new Set(before.usage.map(row => row.id)), added = after.usage.filter(row => !previousIds.has(row.id));
    assert.ok(added.length <= 1 && added.every(row => row.feature === 'checker' && row.saved_exam_id == null), 'The request created unexpected assessment records.');
    if (transportFailed) throw Error('Grading transport failed; this request was not retried. Preserve its ledger until the reservation settles.');
    writeFileSync(`${prefix}-${label}-response.json`, JSON.stringify(body, null, 2), { mode: 0o600 });
    if (checkerReviewOutcome(label, response.status, body, expectReview)) {
        assert.equal(Object.hasOwn(body, 'totalAwarded'), false, 'Uncertain extraction must not invent a score.');
        assert.ok(!body.results?.length, 'Uncertain extraction must not invent per-question marks.');
        if (response.status === 200) {
            assert.equal(body.requiresTranscriptionReview, true);
            assert.equal(body.totalAvailable, 2);
            assert.ok(Array.isArray(body.transcriptions) && body.transcriptions.length > 0);
            assert.ok(Array.isArray(body.reviewIssues) && body.reviewIssues.length > 0);
        } else {
            assert.equal(response.status, 422, 'Unreadable work must return transcription review or an explicit readable-evidence refusal, not a transport/provider error.');
            assert.match(String(body.error || ''), /read|blank|evidence|transcri|insufficient/i);
        }
        assert.ok(!added.some(row => ['success', 'reserved'].includes(row.status)), 'No-score work retained a successful/reserved allowance.');
        assert.equal(creditBalance(after.credit), creditBalance(before.credit), 'No-score extraction charged credits.');
        report[label] = { status: response.status, outcome: 'review-required', requiresTranscriptionReview: body.requiresTranscriptionReview === true, refusedUnreadableEvidence: response.status === 422, creditsDebited: 0, successfulQuotaRows: 0 };
        if (label === 'synthetic-handwriting') report.automaticHandwritingGradingVerified = false;
    } else {
        assert.equal(response.status, 200, String(body?.error || 'Grading failed without retry.').slice(0, 300));
        assert.notEqual(body.requiresTranscriptionReview, true);
        assert.equal(body.totalAvailable, 2); assert.equal(body.totalAwarded, 2, 'Clear original work did not receive the known two provisional marks.');
        assert.equal(body.gradingMethod, 'ai'); assert.equal(body.reviewRequired, true);
        assert.equal(body.results.length, 1); assert.equal(body.results[0].criteriaResults.length, 2);
        assert.ok(body.results[0].criteriaResults.every(row => row.marksAwarded === 1 && row.marksAvailable === 1 && row.evidence.trim()));
        if (paperFiles.length) {
            assert.ok(Array.isArray(body.transcriptions) && body.transcriptions.length > 0, 'Attachment grading must return inspectable transcription.');
            assert.equal(body.evidenceSource, 'provisional-transcription');
        }
        assert.equal(added.length, 1); assert.equal(added[0].status, 'success');
        assert.equal(creditBalance(after.credit), creditBalance(before.credit) - 2, 'Successful AI checking must debit exactly two credits once.');
        report[label] = { status: response.status, totalAvailable: body.totalAvailable, totalAwarded: body.totalAwarded, creditsDebited: 2, successfulQuotaRows: 1 };
        if (label === 'synthetic-handwriting') report.automaticHandwritingGradingVerified = true;
    }
    report.checks.push({ name: label + ': exact grading/review response and accounting', passed: true });
}
async function guardNoOtherOwnedData() {
    const id = fixture.profileId;
    const scopes = [['user_courses','user_id'],['exams','user_id'],['class_students','user_id'],['class_teachers','user_id'],['student_papers','student_id'],['classes','teacher_id'],['courses','teacher_id'],['tutor_conversations','user_id'],['premium_memberships','user_id'],['premium_orders','user_id'],['premium_redemptions','user_id'],['user_notes','user_id'],['uni_journeys','user_id'],['mistake_logs','user_id'],['study_sessions','user_id'],['prep_flashcards','user_id'],['flashcard_progress','user_id'],['conversation_preferences','user_id'],['applicant_workspaces','user_id'],['contact_requests','user_id'],['community_requests','requester_id'],['community_memberships','user_id'],['community_group_members','user_id'],['community_publishers','user_id'],['community_profiles','user_id'],['uni_posts','author_id'],['post_comments','author_id'],['community_messages','author_id'],['community_notices','author_id'],['community_spaces','creator_id'],['community_groups','owner_id'],['bin','owner_id']];
    for (const [table, column] of scopes) { const result = await admin.from(table).select('*', { count: 'exact', head: true }).eq(column, id); assert.ok(!result.error && result.count === 0, `Cleanup refused: unexpected ${table} fixture ownership.`); }
    for (const [table, columns] of [['messages', ['from_id', 'to_id']], ['parent_student_links', ['parent_id', 'student_id']]]) { const result = await admin.from(table).select('*', { count: 'exact', head: true }).or(columns.map(column => `${column}.eq.${id}`).join(',')); assert.ok(!result.error && result.count === 0, `Cleanup refused: unexpected ${table} fixture relationship.`); }
    const current = await actorAllowance();
    assert.ok(current.usage.length <= fixture.requests.length && current.usage.every(row => row.feature === 'checker' && row.saved_exam_id == null && Date.parse(row.created_at) >= Date.parse(fixture.createdAt) - 5000), 'Cleanup refused: unexpected fixture assessment records.');
    if (current.credit) assert.ok(Number.isInteger(Number(current.credit.credits)) && Number(current.credit.credits) >= 0 && Number(current.credit.credits) <= 30, 'Cleanup refused: unexpected fixture credit balance.');
    return current;
}
async function cleanupFixture() {
    const { profile, native } = await validateFixture();
    assertCheckerRequestsSettled(fixture.requests);
    if (profile) {
        const owned = await guardNoOtherOwnedData();
        for (const row of owned.usage.filter(row => row.status === 'reserved')) {
            assert.ok(Date.now() - Date.parse(row.created_at) >= 180000, 'An API request may still be running. Wait three minutes from its start, then use --cleanup; never resend it.');
            const cancelled = await checked(admin.rpc('focused_finish_assessment', { profile_id: fixture.profileId, receipt_id: row.id, succeeded: false })); assert.equal(cancelled.success, true);
        }
        await checked(admin.from('users').update({ disabled_at: new Date().toISOString() }).eq('id', fixture.profileId).eq('email', fixture.email).eq('auth_user_id', fixture.authUserId));
        const authClient = createClient(databaseURL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, options);
        const session = await authClient.auth.signInWithPassword({ email: fixture.email, password: fixture.password });
        const token = session.data?.session?.access_token || accessToken;
        if (native && !token) throw Error('Fixture sessions could not be obtained for global revocation.');
        if (token) { const revoked = await admin.auth.admin.signOut(token, 'global'); assert.ok(!revoked.error || revoked.error.status === 404, 'Fixture sessions could not be globally revoked.'); }
        await checked(admin.from('assessment_usage').delete().eq('user_id', fixture.profileId).eq('feature', 'checker').is('saved_exam_id', null));
        await checked(admin.from('user_credits').delete().eq('user_id', fixture.profileId));
        await checked(admin.from('users').delete().eq('id', fixture.profileId).eq('email', fixture.email).eq('username', fixture.username).eq('auth_user_id', fixture.authUserId).eq('role', 'student'));
    }
    if (native) { const removed = await admin.auth.admin.deleteUser(fixture.authUserId); assert.ok(!removed.error || removed.error.status === 404, 'Exact native fixture deletion failed.'); }
    await checked(admin.from('auth_account_links').delete().eq('token', fixture.nonce).eq('email', fixture.email));
    if (fixture.profileId) {
        for (const [table, column] of [['users','id'],['user_credits','user_id'],['assessment_usage','user_id'],['exams','user_id'],['user_courses','user_id']]) assert.deepEqual(await checked(admin.from(table).select(column).eq(column, fixture.profileId)), [], `Residual ${table} fixture data.`);
        const nativeAfter = await admin.auth.admin.getUserById(fixture.authUserId); assert.ok(!nativeAfter.data?.user && nativeAfter.error?.status === 404, 'Native fixture deletion could not be confirmed.');
    }
    assert.deepEqual(await checked(admin.from('auth_account_links').select('token').eq('token', fixture.nonce).eq('email', fixture.email)), []);
    await preserveOriginals(); unlinkSync(ledgerPath); report.fixtureCleaned = true;
}
let failure;
try {
    if (mode === '--cleanup') { fixture = JSON.parse(readFileSync(ledgerPath, 'utf8')); await cleanupFixture(); }
    else {
        await check('Exact reviewed deployment is available before fixture creation', verifyDeployment);
        await check('Existing checker allowance and original synthetic fixtures are ready', probeAllowance);
        await prepareFixture();
        await grading('typed', [], false);
        await grading('synthetic-handwriting', [imageFixtures.handwriting], false);
        await grading('unreadable', [imageFixtures.unreadable], true);
    }
} catch (error) { failure = error; process.exitCode = 1; }
finally {
    if (fixture && !report.fixtureCleaned) try { await cleanupFixture(); } catch (error) { report.cleanupError = error.message.split('\n')[0].slice(0, 1000); process.exitCode = 1; }
    if (failure) report.failure = failure.message.split('\n')[0].slice(0, 1000);
    report.ledgerRemains = existsSync(ledgerPath);
    writeFileSync(prefix + '-results.json', JSON.stringify(report, null, 2), { mode: 0o600 });
    console.log(JSON.stringify({ passed: report.checks.filter(row => row.passed).length, total: report.checks.length, gradingRequests: report.gradingRequests, automaticHandwritingGradingVerified: report.automaticHandwritingGradingVerified ?? null, originalProfilesPreserved: report.originalProfilesPreserved, originalEnrollmentsPreserved: report.originalEnrollmentsPreserved, originalCreditsPreserved: report.originalCreditsPreserved, originalUsagePreserved: report.originalUsagePreserved, fixtureCleaned: report.fixtureCleaned, ledgerRemains: report.ledgerRemains, report: prefix + '-results.json', ...(report.failure ? { failure: report.failure } : {}), ...(report.cleanupError ? { cleanupError: report.cleanupError } : {}) }, null, 2));
}

