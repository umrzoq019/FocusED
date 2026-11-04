// Explicit native API QA. At most two generation requests; no saved exams,
// enrolments, original-account edits, provider changes or billing changes.
import assert from 'node:assert/strict';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { COURSE_PREP_LINKS } from '../app/lib/prep-course-links.mjs';
import { boundedChapterSources, validateExamBlueprint } from '../app/lib/exam-blueprint.mjs';
import { normalizeExam } from '../app/lib/exam-validation.mjs';
import { gradeObjectiveAnswers } from '../app/lib/objective-grading.mjs';

const args = process.argv.slice(2), mode = args[0];
if (!(mode === '--cleanup' && args.length === 1 || mode === '--run-app-ready' && args.length === 2)) {
    console.log('After app-ready, root only: node scripts/verify-exam-creator.mjs --run-app-ready http://127.0.0.1:3000');
    console.log('Live/staged requires FOCUSED_EXPECTED_DEPLOYMENT=dpl_ID; pass the exact reviewed origin.');
    console.log('This deliberately calls the configured AI provider via TWO generation requests maximum. Do not repeat on local, staged and live merely for coverage.');
    console.log('Interrupted exact-fixture cleanup: node scripts/verify-exam-creator.mjs --cleanup');
    process.exit(0);
}
dotenv.config({ path: '.env.local', quiet: true });
const origin = args[1] || 'http://127.0.0.1:3000', target = new URL(origin);
const local = ['http://127.0.0.1:3000', 'http://localhost:3000'].includes(origin);
const live = origin === 'https://focused-edu.vercel.app';
const staged = target.protocol === 'https:' && /^edumark(?:-pro)?-[a-z0-9]+-focus-ed\.vercel\.app$/.test(target.hostname);
assert.ok(local || live || staged, 'Unexpected creator-verification origin.');
assert.equal(target.origin, origin, 'Pass an origin without a path, query, credentials or fragment.');
const deployment = !local ? process.env.FOCUSED_EXPECTED_DEPLOYMENT : null;
if (!local && mode !== '--cleanup') assert.match(deployment || '', /^dpl_[A-Za-z0-9]+$/, 'Provide the exact expected deployment before any fixture is created.');
const databaseURL = process.env.NEXT_PUBLIC_SUPABASE_URL;
assert.equal(new URL(databaseURL).hostname, 'ibizdudgcrimzqmhzpui.supabase.co', 'Unexpected native verification database.');
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(databaseURL, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY, options);
const publicDB = createClient(databaseURL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, options);
const ledgerPath = '.codex-temp/exam-creator-qa-ledger.json';
const prefix = `.codex-temp/exam-creator-${mode === '--cleanup' ? 'cleanup' : live ? 'production' : staged ? 'staged' : 'local'}`;
const report = { origin, deployment: deployment || null, checkedAt: new Date().toISOString(), checks: [], generationRequests: 0, requestLimit: 2, originalProfilesPreserved: false, originalEnrollmentsPreserved: false, originalCreditsPreserved: false, originalUsagePreserved: false, fixtureCleaned: false, providerCalls: 'Not directly observed; each API request may generate, review and perform one bounded correction.' };
let fixture, accessToken, nativeScope;
const canonical = value => Array.isArray(value) ? value.map(canonical) : value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])])) : value;
const digest = value => createHash('sha256').update(JSON.stringify(canonical(value))).digest('hex');
mkdirSync('.codex-temp', { recursive: true });
const save = () => writeFileSync(ledgerPath, JSON.stringify(fixture, null, 2), { mode: 0o600 });
async function checked(query, message = 'A guarded creator verification query failed.') { const result = await query; if (result.error) throw Error(message); return result.data; }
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
    assert.equal(fixture?.kind, 'focused-exam-creator-native-qa'); assert.equal(fixture.project, 'ibizdudgcrimzqmhzpui');
    assert.match(fixture.suffix || '', /^[a-f0-9]{12}$/); assert.match(fixture.nonce || '', /^[a-f0-9-]{36}$/);
    assert.equal(fixture.email, `focused.qa.creator.${fixture.suffix}@example.com`); assert.equal(fixture.username, `qa_ec_${fixture.suffix}`);
    assert.ok(Number.isFinite(Date.parse(fixture.createdAt)) && Array.isArray(fixture.originals?.profiles));
    assert.equal(digest(fixture.originals), fixture.originalDigest, 'Original-record ledger proof changed.');
    assert.ok(Array.isArray(fixture.requests) && fixture.requests.length <= 2, 'The durable two-request bound is invalid.');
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
    assert.equal(existsSync(ledgerPath), false, 'A creator QA ledger remains. Run --cleanup before another run; do not resend generation requests.');
    const originals = await originalsSnapshot(), suffix = randomBytes(6).toString('hex');
    fixture = { kind: 'focused-exam-creator-native-qa', project: 'ibizdudgcrimzqmhzpui', suffix, nonce: randomUUID(), origin, deployment: deployment || null, email: `focused.qa.creator.${suffix}@example.com`, username: `qa_ec_${suffix}`, password: `FocusQA9!${randomBytes(24).toString('base64url')}`, createdAt: new Date().toISOString(), originals, originalDigest: digest(originals), requests: [] };
    save();
    await checked(admin.from('auth_account_links').insert({ token: fixture.nonce, email: fixture.email, approved_role: 'student' }), 'Exact disposable student handoff could not be created.');
    fixture.nativeCreateAttempted = true; save();
    const created = await admin.auth.admin.createUser({ email: fixture.email, password: fixture.password, email_confirm: true, user_metadata: { first_name: 'FocusED', surname: 'Creator QA', username: fixture.username, account_link_token: fixture.nonce, focused_qa_nonce: fixture.nonce } });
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
async function probeScope() {
    const [courseId] = Object.entries(COURSE_PREP_LINKS).find(([, row]) => row.type === 'a-level' && row.subjectId.includes('cambridge-9618-')) || [];
    assert.ok(courseId, 'The reviewed Cambridge 9618 course mapping is absent.');
    const [course, chapters] = await Promise.all([
        checked(admin.from('courses').select('id,name').eq('id', courseId).single()),
        checked(admin.from('course_subtopics').select('id,course_id,title,ord').eq('course_id', courseId).order('ord').order('id').limit(100)),
    ]);
    assert.match(course.name, /computer science/i); assert.ok(chapters.length >= 3, 'Three native chapters are required.');
    const firstThree = chapters.slice(0, 3), selectedIds = firstThree.map(row => row.id);
    const lessons = await checked(admin.from('course_lectures').select('id,subtopic_id,title,content,ord').in('subtopic_id', selectedIds).order('ord').limit(121));
    nativeScope = boundedChapterSources(course, firstThree, lessons, selectedIds);
    report.scope = { courseId, courseName: course.name, chapters: nativeScope.chapters, authoredLessonCount: nativeScope.lessons.length };
    const config = await checked(admin.from('premium_plan_config').select('settings').eq('id', true).single());
    assert.ok(Number(config.settings.free_creator) >= 2, 'The configured free creator allowance is below the reviewed two-request test; no settings will be changed.');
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
function validatePaper(body, scoped) {
    const exam = normalizeExam(body, { expectedCount: 3, questionType: 'structured', requireCriteria: true });
    validateExamBlueprint(exam, body, { totalMarks: 75 }, scoped ? nativeScope : null);
    assert.equal(exam.totalMarks, 75);
    for (const question of exam.questions) {
        assert.ok(question.parts?.length && question.parts.reduce((sum, part) => sum + part.marks, 0) === question.marks, 'Every structured question needs parts that add to its marks.');
        const scheme = exam.markScheme.find(row => row.questionId === question.id);
        assert.ok(scheme.answers.trim() && scheme.markAllocation.trim(), 'Every question needs an answer and detailed marking instructions.');
        if (question.type === 'mcq') assert.ok(gradeObjectiveAnswers({ questions: [question], markScheme: [scheme], studentAnswers: {} }));
    }
    assert.equal(body.metadata?.automatedReview, 'passed'); assert.equal(body.metadata?.teacherReviewRequired, true);
    assert.equal(body.metadata?.requestedTotalMarks, 75); assert.match(body.metadata?.aiModel || '', /\S/);
    assert.ok([0, 1].includes(body.metadata?.automaticCorrections));
    if (scoped) {
        assert.equal(body.metadata.courseId, nativeScope.courseId);
        assert.deepEqual(body.metadata.selectedChapters.map(row => row.id).sort(), nativeScope.chapters.map(row => row.id).sort());
    } else assert.equal(body.metadata.courseId, null);
    return exam;
}
async function generation(label, scoped) {
    await verifyDeployment(); await validateFixture();
    assert.ok(fixture.requests.length < 2, 'The two-generation-request safety bound was reached.');
    const before = await actorAllowance();
    assert.equal(before.usage.filter(row => row.status === 'reserved').length, 0, 'An earlier request is still reserved; do not start another provider request.');
    const request = { curriculum: 'A-level', subject: 'Cambridge International AS & A Level Computer Science (9618)', numQuestions: 3, totalMarks: 75, difficulty: 'medium', language: 'en', questionType: 'structured', files: [],
        context: scoped ? 'Create an original 75-mark practice paper strictly inside the selected course chapters. Use self-contained data and explicit structured subparts. Include fully worked answers and point-by-point criteria. Do not require later chapters.' : `Create an original 75-mark practice paper on these named topics ONLY: ${nativeScope.chapters.map(row => row.title).join('; ')}. Use self-contained scenarios and all necessary stimulus data. Do not introduce other Computer Science topics. Provide three structured questions with complete worked answers and explicit criteria whose marks add to exactly 75.`,
        ...(scoped ? { courseId: nativeScope.courseId, chapterIds: nativeScope.chapters.map(row => row.id) } : {}),
    };
    // Persist before the network request. An interrupted response is never resent.
    const attempt = { label, scoped, startedAt: new Date().toISOString(), requestFingerprint: digest(request) };
    fixture.requests.push(attempt); save(); report.generationRequests++;
    let response, body, transportFailed = false;
    try {
        response = await appFetch('/api/generate-exam', { method: 'POST', headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' }, body: JSON.stringify(request), signal: AbortSignal.timeout(140000) });
        body = await response.json(); attempt.status = response.status;
    } catch { transportFailed = true; attempt.transportFailed = true; }
    attempt.finishedAt = new Date().toISOString(); save();
    const after = await settledAllowance(), previousIds = new Set(before.usage.map(row => row.id)), added = after.usage.filter(row => !previousIds.has(row.id));
    assert.ok(added.length <= 1 && added.every(row => row.feature === 'creator' && row.saved_exam_id == null), 'The request created unexpected assessment records.');
    let paperError;
    if (!transportFailed && response.ok) {
        assert.equal(added.length, 1); assert.equal(added[0].status, 'success'); assert.equal(added[0].id, body.metadata?.quotaReceipt);
        assert.equal(creditBalance(after.credit), creditBalance(before.credit) - 3, 'A successful medium paper must debit exactly three AI credits, once.');
        try { validatePaper(body, scoped); } catch (error) { paperError = error; }
        const file = `${prefix}-${label}-paper.json`;
        writeFileSync(file, JSON.stringify(body, null, 2), { mode: 0o600 });
        report[label] = { status: response.status, savedExam: false, paperFile: file, totalMarks: body.totalMarks, requestedTotalMarks: body.metadata?.requestedTotalMarks, model: body.metadata?.aiModel, automaticCorrections: body.metadata?.automaticCorrections, creditsDebited: 3, successfulQuotaRows: 1, structuralChecksPassed: !paperError };
    } else {
        assert.ok(!added.some(row => ['success', 'reserved'].includes(row.status)), 'A failed or uncertain request retained a successful/reserved quota slot. Preserve the ledger until it settles.');
        assert.deepEqual(after.credit, before.credit, 'A failed request charged or changed the fixture AI-credit balance.');
        const error = transportFailed ? 'Generation transport failed; the request was not retried.' : String(body?.error || 'Generation failed.').slice(0, 1000);
        report[label] = { status: response?.status || null, error, creditsDebited: 0, successfulQuotaRows: 0 };
        paperError = Error(error);
    }
    report.checks.push({ name: `${label}: quota and credit accounting after the actual request`, passed: true });
    if (paperError) { report.checks.push({ name: `${label}: native three-question 75-mark assessment`, passed: false, error: paperError.message.slice(0, 1000) }); process.exitCode = 1; }
    else report.checks.push({ name: `${label}: native three-question 75-mark assessment`, passed: true });
}
async function guardNoOtherOwnedData() {
    const id = fixture.profileId;
    const scopes = [['user_courses','user_id'],['exams','user_id'],['class_students','user_id'],['class_teachers','user_id'],['student_papers','student_id'],['classes','teacher_id'],['courses','teacher_id'],['tutor_conversations','user_id'],['premium_memberships','user_id'],['premium_orders','user_id'],['premium_redemptions','user_id'],['user_notes','user_id'],['uni_journeys','user_id'],['mistake_logs','user_id'],['study_sessions','user_id'],['prep_flashcards','user_id'],['flashcard_progress','user_id'],['conversation_preferences','user_id'],['applicant_workspaces','user_id'],['contact_requests','user_id'],['community_requests','requester_id'],['community_memberships','user_id'],['community_group_members','user_id'],['community_publishers','user_id'],['community_profiles','user_id'],['uni_posts','author_id'],['post_comments','author_id'],['community_messages','author_id'],['community_notices','author_id'],['community_spaces','creator_id'],['community_groups','owner_id'],['bin','owner_id']];
    for (const [table, column] of scopes) { const result = await admin.from(table).select('*', { count: 'exact', head: true }).eq(column, id); assert.ok(!result.error && result.count === 0, `Cleanup refused: unexpected ${table} fixture ownership.`); }
    for (const [table, columns] of [['messages', ['from_id', 'to_id']], ['parent_student_links', ['parent_id', 'student_id']]]) { const result = await admin.from(table).select('*', { count: 'exact', head: true }).or(columns.map(column => `${column}.eq.${id}`).join(',')); assert.ok(!result.error && result.count === 0, `Cleanup refused: unexpected ${table} fixture relationship.`); }
    const current = await actorAllowance();
    assert.ok(current.usage.length <= fixture.requests.length && current.usage.every(row => row.feature === 'creator' && row.saved_exam_id == null && Date.parse(row.created_at) >= Date.parse(fixture.createdAt) - 5000), 'Cleanup refused: unexpected fixture assessment records.');
    if (current.credit) assert.ok(Number.isInteger(Number(current.credit.credits)) && Number(current.credit.credits) >= 0 && Number(current.credit.credits) <= 30, 'Cleanup refused: unexpected fixture credit balance.');
    return current;
}
async function cleanupFixture() {
    const { profile, native } = await validateFixture();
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
        await checked(admin.from('assessment_usage').delete().eq('user_id', fixture.profileId).eq('feature', 'creator').is('saved_exam_id', null));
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
        await check('Native Cambridge 9618 course contains three authored chapters', probeScope);
        await prepareFixture();
        await generation('scoped', true);
        await generation('manual', false);
    }
} catch (error) { failure = error; process.exitCode = 1; }
finally {
    if (fixture && !report.fixtureCleaned) try { await cleanupFixture(); } catch (error) { report.cleanupError = error.message.split('\n')[0].slice(0, 1000); process.exitCode = 1; }
    if (failure) report.failure = failure.message.split('\n')[0].slice(0, 1000);
    report.ledgerRemains = existsSync(ledgerPath);
    writeFileSync(prefix + '-results.json', JSON.stringify(report, null, 2), { mode: 0o600 });
    console.log(JSON.stringify({ passed: report.checks.filter(row => row.passed).length, total: report.checks.length, generationRequests: report.generationRequests, originalProfilesPreserved: report.originalProfilesPreserved, originalEnrollmentsPreserved: report.originalEnrollmentsPreserved, originalCreditsPreserved: report.originalCreditsPreserved, originalUsagePreserved: report.originalUsagePreserved, fixtureCleaned: report.fixtureCleaned, ledgerRemains: report.ledgerRemains, report: prefix + '-results.json', ...(report.failure ? { failure: report.failure } : {}), ...(report.cleanupError ? { cleanupError: report.cleanupError } : {}) }, null, 2));
}
