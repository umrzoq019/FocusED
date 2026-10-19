// Guarded native QA. Execution creates one disposable teacher; never uses an existing account.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { randomBytes, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { normalizeExam } from '../app/lib/exam-validation.mjs';
import { boundedChapterSources, validateExamBlueprint } from '../app/lib/exam-blueprint.mjs';

const args = process.argv.slice(2), mode = args[0], ai = args.includes('--ai');
const positional = args.slice(1).filter(value => value !== '--ai');
if (!(mode === '--cleanup' && args.length === 1 || mode === '--run' && positional.length >= 1 && positional.length <= 2 && args.filter(value => value === '--ai').length <= 1 && !positional.some(value => value.startsWith('--')))) {
    console.log('After app-ready and an exclusive browser slot: node scripts/verify-assessment-quality-ui.mjs --run http://127.0.0.1:3000 [dpl_ID] [--ai]');
    console.log('Production (manual/objective only): node scripts/verify-assessment-quality-ui.mjs --run https://focused-edu.vercel.app dpl_ID');
    console.log('Interrupted fixture cleanup: node scripts/verify-assessment-quality-ui.mjs --cleanup');
    process.exit(0);
}
let origin = positional[0] || 'http://127.0.0.1:3000';
const deployment = positional[1] || null;
assert.ok(['http://127.0.0.1:3000', 'http://localhost:3000', 'https://focused-edu.vercel.app'].includes(origin), 'Unexpected verification origin.');
const production = origin.startsWith('https:');
if (production) { assert.match(deployment || '', /^dpl_[A-Za-z0-9]+$/, 'Production requires the exact promoted deployment.'); assert.equal(ai, false, '--ai is restricted to localhost.'); }
if (deployment) assert.match(deployment, /^dpl_[A-Za-z0-9]+$/);
dotenv.config({ path: '.env.local', quiet: true });
const databaseURL = process.env.NEXT_PUBLIC_SUPABASE_URL;
assert.equal(new URL(databaseURL).hostname, 'ibizdudgcrimzqmhzpui.supabase.co', 'Unexpected verification database.');
const clientOptions = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(databaseURL, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY, clientOptions);
const ledgerPath = '.codex-temp/assessment-quality-qa-ledger.json';
const prefix = `.codex-temp/assessment-quality-${production ? 'production' : 'local'}${ai ? '-ai' : ''}`;
// These six identity/access fields must remain byte-for-byte equal for every original member.
const profileColumns = 'id,auth_user_id,email,username,role,admin_permissions';
const report = { origin, deployment, ai, checkedAt: new Date().toISOString(), checks: [], screenshots: [], deploymentChecks: [], runtimeErrors: [], serverErrors: [], blockedWrites: [], apiRequests: { generation: 0, objective: 0, aiGrading: 0 }, originalProfilesPreserved: false, fixtureCleaned: false };
let fixture, browser, context, page, accessToken, gradeStage = null;
mkdirSync('.codex-temp', { recursive: true });
const saveLedger = () => writeFileSync(ledgerPath, JSON.stringify(fixture, null, 2), { mode: 0o600 });
const compact = value => String(value || '').replace(/\s+/g, ' ').trim();
async function checked(query, message = 'A guarded assessment QA query failed.') {
    const result = await query;
    if (result.error) throw new Error(message);
    return result.data;
}
async function check(name, action) {
    await action(); report.checks.push({ name, passed: true }); console.log('PASS ' + name);
}
async function until(name, predicate, timeout = 20000) {
    const start = Date.now();
    while (Date.now() - start < timeout) { if (await predicate()) return; await new Promise(resolve => setTimeout(resolve, 150)); }
    throw new Error(name + ' did not settle.');
}
async function verifyDeployment(stage) {
    const response = await fetch(origin + '/exam-creator', { cache: 'no-store' });
    assert.equal(response.status, 200, 'Raw assessment HTML is unavailable.');
    const observed = (await response.text()).match(/data-dpl-id="([^"]+)"/)?.[1] || null;
    if (deployment) assert.equal(observed, deployment, 'Raw HTML belongs to a different deployment.');
    report.deploymentChecks.push({ stage, observed });
}
async function validateIdentity() {
    assert.ok(fixture && fixture.kind === 'focused-assessment-quality-qa' && /^[a-f0-9]{12}$/.test(fixture.suffix), 'Cleanup refused: invalid fixture ledger.');
    assert.equal(fixture.email, `focused.qa.assessment.${fixture.suffix}@example.com`);
    assert.equal(fixture.username, `qa_as_${fixture.suffix}`);
    assert.match(fixture.nonce, /^[a-f0-9-]{36}$/);
    assert.ok(Array.isArray(fixture.originalProfiles) && Array.isArray(fixture.examIds) && Array.isArray(fixture.allowedExamTitles));
    assert.ok(fixture.allowedExamTitles.every(title => title.startsWith(`Assessment QA ${fixture.suffix} ${fixture.nonce.slice(0, 8)} `)));
    if (!fixture.authUserId) {
        if (fixture.nativeCreateAttempted) throw new Error('Cleanup needs review: native creation was attempted without a recorded Auth ID. Ledger retained.');
        return { profile: null, native: null };
    }
    assert.match(fixture.authUserId, /^[a-f0-9-]{36}$/); assert.equal(fixture.profileId, fixture.authUserId);
    assert.ok(!fixture.originalProfiles.some(row => row.id === fixture.profileId || row.auth_user_id === fixture.authUserId), 'Cleanup refused: fixture overlaps an original member.');
    const profile = await checked(admin.from('users').select('id,auth_user_id,email,username,role').eq('id', fixture.profileId).maybeSingle());
    if (profile) assert.ok(profile.email === fixture.email && profile.username === fixture.username && profile.auth_user_id === fixture.authUserId && profile.role === 'teacher', 'Cleanup refused: fixture profile identity changed.');
    const result = await admin.auth.admin.getUserById(fixture.authUserId);
    if (result.error && result.error.status !== 404) throw new Error('The fixture native identity could not be checked.');
    const native = result.data?.user;
    if (native) assert.ok(native.email === fixture.email && native.user_metadata?.focused_qa_nonce === fixture.nonce, 'Cleanup refused: fixture native identity/nonce changed.');
    return { profile, native };
}
async function preserveOriginalProfiles() {
    for (let offset = 0; offset < fixture.originalProfiles.length; offset += 100) {
        const before = fixture.originalProfiles.slice(offset, offset + 100);
        const after = await checked(admin.from('users').select(profileColumns).in('id', before.map(row => row.id)));
        const byId = new Map(after.map(row => [row.id, row]));
        for (const row of before) assert.deepEqual(byId.get(row.id), row, 'An original member identity/access record changed.');
    }
    report.originalProfilesPreserved = true;
}
async function prepareFixture() {
    assert.equal(existsSync(ledgerPath), false, 'An assessment QA ledger remains. Run --cleanup before another run.');
    const snapshot = await admin.from('users').select(profileColumns, { count: 'exact' }).limit(2000);
    assert.ok(!snapshot.error && snapshot.count === snapshot.data?.length, 'Original member snapshot was incomplete.');
    report.originalProfileCount = snapshot.count;
    const suffix = randomBytes(6).toString('hex'), nonce = randomUUID(), titlePrefix = `Assessment QA ${suffix} ${nonce.slice(0, 8)} `;
    fixture = { kind: 'focused-assessment-quality-qa', suffix, nonce, origin, email: `focused.qa.assessment.${suffix}@example.com`, username: `qa_as_${suffix}`, password: `FocusQA9!${randomBytes(24).toString('base64url')}`, createdAt: new Date().toISOString(), originalProfiles: snapshot.data, examIds: [], allowedExamTitles: [titlePrefix + 'manual', titlePrefix + 'copy', titlePrefix + 'AI'] };
    saveLedger(); // Persist the identity and original snapshot before any Auth creation.
    await checked(admin.from('auth_account_links').insert({ token: nonce, email: fixture.email, approved_role: 'teacher' }), 'The approved-role teacher handoff could not be prepared.');
    fixture.nativeCreateAttempted = true; saveLedger();
    const result = await admin.auth.admin.createUser({ email: fixture.email, password: fixture.password, email_confirm: true, user_metadata: { first_name: 'FocusED', surname: 'Assessment QA', username: fixture.username, account_link_token: nonce, focused_qa_nonce: nonce } });
    assert.ok(!result.error && result.data?.user?.id, 'The disposable teacher could not be created.');
    fixture.authUserId = result.data.user.id; fixture.profileId = fixture.authUserId; saveLedger();
    const identity = await validateIdentity(); assert.ok(identity.profile && identity.native, 'The approved teacher profile was not linked.');
    assert.deepEqual(await checked(admin.from('exams').select('id').eq('user_id', fixture.profileId)), [], 'Fresh fixture already owns papers.');
}
async function ownedPapers() {
    await validateIdentity();
    const rows = await checked(admin.from('exams').select('*').eq('user_id', fixture.profileId));
    assert.ok(rows.every(row => row.user_id === fixture.profileId && fixture.allowedExamTitles.includes(row.title) && fixture.examIds.includes(row.id)), 'Unexpected paper ownership/title/ID; cleanup refused.');
    return rows;
}
async function creditBalance() {
    const row = await checked(admin.from('user_credits').select('user_id,credits').eq('user_id', fixture.profileId).single());
    assert.equal(row.user_id, fixture.profileId); assert.ok(Number.isInteger(row.credits)); return row.credits;
}
async function cleanupFixture() {
    const { profile, native } = await validateIdentity();
    if (profile) {
        const scopes = [['class_students','user_id'],['class_teachers','user_id'],['student_papers','student_id'],['classes','teacher_id'],['courses','teacher_id'],['uni_posts','author_id'],['post_comments','author_id'],['community_messages','author_id'],['community_notices','author_id'],['community_spaces','creator_id'],['community_groups','owner_id'],['bin','owner_id']];
        for (const [table, column] of scopes) {
            const result = await admin.from(table).select('*', { count: 'exact', head: true }).eq(column, fixture.profileId);
            assert.ok(!result.error && result.count === 0, 'Cleanup refused: fixture has unexpected shared records.');
        }
        for (const [table, columns] of [['messages',['from_id','to_id']],['parent_student_links',['parent_id','student_id']]]) {
            const result = await admin.from(table).select('*', { count: 'exact', head: true }).or(columns.map(column => `${column}.eq.${fixture.profileId}`).join(','));
            assert.ok(!result.error && result.count === 0, 'Cleanup refused: fixture has unexpected account relationships.');
        }
        const papers = await ownedPapers();
        await checked(admin.from('users').update({ disabled_at: new Date().toISOString() }).eq('id', fixture.profileId).eq('email', fixture.email).eq('auth_user_id', fixture.authUserId));
        const client = createClient(databaseURL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, clientOptions);
        const session = await client.auth.signInWithPassword({ email: fixture.email, password: fixture.password });
        const token = session.data?.session?.access_token || accessToken;
        if (native && !token) throw new Error('Cleanup refused: could not obtain the fixture session for global revocation.');
        if (token) { const signedOut = await admin.auth.admin.signOut(token, 'global'); assert.ok(!signedOut.error || signedOut.error.status === 404, 'Fixture sessions could not be revoked.'); }
        for (const row of papers) await checked(admin.from('exams').delete().eq('id', row.id).eq('user_id', fixture.profileId).eq('title', row.title), 'Exact fixture paper removal failed.');
        await checked(admin.from('user_credits').delete().eq('user_id', fixture.profileId), 'Exact fixture credits removal failed.');
        await checked(admin.from('users').delete().eq('id', fixture.profileId).eq('email', fixture.email).eq('auth_user_id', fixture.authUserId), 'Exact fixture teacher removal failed.');
    }
    if (native) { const result = await admin.auth.admin.deleteUser(fixture.authUserId); assert.ok(!result.error || result.error.status === 404, 'Exact fixture Auth removal failed.'); }
    await checked(admin.from('auth_account_links').delete().eq('token', fixture.nonce).eq('email', fixture.email));
    if (fixture.profileId) {
        for (const [table, key] of [['exams','user_id'],['user_credits','user_id'],['users','id']]) assert.deepEqual(await checked(admin.from(table).select(key).eq(key, fixture.profileId)), [], 'Fixture rows remain after cleanup.');
        const removed = await admin.auth.admin.getUserById(fixture.authUserId);
        assert.ok(!removed.data?.user && removed.error?.status === 404, 'Fixture Auth removal could not be confirmed.');
    }
    assert.deepEqual(await checked(admin.from('auth_account_links').select('token').eq('token', fixture.nonce).eq('email', fixture.email)), []);
    await preserveOriginalProfiles();
    unlinkSync(ledgerPath); assert.equal(existsSync(ledgerPath), false); report.fixtureCleaned = true;
}
async function screenshot(name) { const path = `${prefix}-${name}.png`; await page.screenshot({ path, fullPage: false }); report.screenshots.push(path); }
const workspaceTabs = () => page.getByRole('navigation', { name: 'Assessment workspace', exact: true });
const savedTab = () => workspaceTabs().getByRole('button', { name: /^Saved assessments \(\d+\)$/ });
const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Some authored labels include a help span after the field name.
const field = name => page.getByLabel(new RegExp('^' + escapeRegex(name)));
const savedCard = title => page.getByRole('article').filter({ has: page.getByRole('heading', { name: title, exact: true }) });
async function saveCurrent(title) {
    const responsePromise = page.waitForResponse(response => new URL(response.url()).pathname === '/rest/v1/exams' && response.request().method() === 'POST');
    await page.getByRole('button', { name: 'Save assessment', exact: true }).click();
    assert.ok((await responsePromise).ok(), 'The native paper insert failed.');
    await page.getByRole('button', { name: 'Saved', exact: true }).waitFor();
    let row;
    await until('Saved owned paper', async () => { row = (await ownedPapers()).find(item => item.title === title); return !!row; });
    return row;
}
async function reopen(title) { await savedTab().click(); await savedCard(title).getByRole('button', { name: 'Open & review', exact: true }).click(); await page.getByRole('heading', { name: 'Review your assessment', exact: true }).waitFor(); }
async function gradingResponse() {
    const pending = page.waitForResponse(response => new URL(response.url()).pathname === '/api/grade-paper' && response.request().method() === 'POST', { timeout: 150000 });
    await page.getByRole('button', { name: 'Grade paper', exact: true }).click();
    const response = await pending, data = await response.json();
    report.lastGradingStatus = response.status();
    assert.ok(response.ok(), `Grading failed without retry: HTTP ${response.status()} ${String(data.error || '').slice(0, 240)}`);
    return data;
}
async function installBrowserGuard() {
    await context.route('**/*', async route => {
        const request = route.request(), url = new URL(request.url());
        if (['GET','HEAD','OPTIONS'].includes(request.method())) return route.continue();
        let body; try { body = request.postDataJSON(); } catch { body = null; }
        let allowed = false;
        if (url.origin === origin && request.method() === 'POST') {
            if (url.pathname === '/api/auth/login') allowed = body?.identifier === fixture.username && body?.password === fixture.password;
            if (url.pathname === '/api/grade-paper' && !body?.classId && !body?.summativeId && gradeStage) {
                const key = gradeStage === 'objective' ? 'objective' : 'aiGrading';
                report.apiRequests[key]++; allowed = report.apiRequests[key] === 1 && (key === 'objective' || ai && !production);
            }
            if (url.pathname === '/api/generate-exam') { report.apiRequests.generation++; allowed = ai && !production && report.apiRequests.generation === 1; }
        }
        if (url.hostname === new URL(databaseURL).hostname && url.pathname === '/rest/v1/exams' && request.method() === 'POST') {
            const rows = Array.isArray(body) ? body : [body];
            allowed = rows.length === 1 && rows.every(row => row?.user_id === fixture.profileId && fixture.allowedExamTitles.includes(row.title) && typeof row.id === 'string' && !fixture.examIds.includes(row.id));
            if (allowed) { fixture.examIds.push(rows[0].id); saveLedger(); }
        }
        if (!allowed) { report.blockedWrites.push({ host: url.hostname, path: url.pathname, method: request.method() }); return route.abort('blockedbyclient'); }
        return route.continue();
    });
}
async function nativeBrowser() {
    let playwright;
    try { playwright = await import('playwright'); } catch { playwright = createRequire('C:/Users/Talaba/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/package.json')('playwright'); }
    try { browser = await playwright.chromium.launch({ headless: true }); } catch { browser = await playwright.chromium.launch({ channel: 'msedge', headless: true }); }
    context = await browser.newContext({ viewport: { width: 1366, height: 1000 }, locale: 'en-US' });
    await context.addInitScript(() => localStorage.setItem('focused_lang', 'en'));
    await installBrowserGuard(); page = await context.newPage(); page.setDefaultTimeout(45000);
    page.on('pageerror', error => report.runtimeErrors.push(`${error.name}: ${error.message.slice(0, 200)}`));
    page.on('response', response => { const url = new URL(response.url()); if ([new URL(origin).hostname, new URL(databaseURL).hostname].includes(url.hostname) && response.status() >= 500) report.serverErrors.push({ path: url.pathname, status: response.status() }); });
    await page.goto(origin + '/login?next=%2Fexam-creator', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => ['#login-identifier','#login-password','form button[type="submit"]'].every(selector => { const node = document.querySelector(selector); return node && Object.keys(node).some(key => key.startsWith('__reactProps')); }));
    await page.locator('#login-identifier').fill(fixture.username); await page.locator('#login-password').fill(fixture.password);
    const login = page.waitForResponse(response => new URL(response.url()).pathname === '/api/auth/login' && response.request().method() === 'POST');
    await page.locator('form button[type="submit"]').click(); const loginResponse = await login, loginBody = await loginResponse.json();
    assert.ok(loginResponse.ok() && loginBody.session?.access_token, 'Disposable native login failed.'); accessToken = loginBody.session.access_token;
    await page.waitForURL(url => !url.pathname.startsWith('/login'));
    await page.goto(origin + '/exam-creator', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Build my own paper', exact: true }).waitFor();
    const beforeCredits = await creditBalance(); report.startCredits = beforeCredits;
    const [manualTitle, copyTitle, aiTitle] = fixture.allowedExamTitles;
    const shortPoint = 'State 4 as the result of adding 2 and 2.', mcqPoint = 'Select option B, which gives 5.';
    let original;
    await check('Manual UI authoring saves exact question totals and marking points to the fixture-owned paper', async () => {
        await field('Assessment title').fill(manualTitle); await page.getByRole('button', { name: 'Build my own paper', exact: true }).click();
        await field('Question text').fill('Calculate 2 + 2. Give the numerical answer.'); await field('Marks').fill('2');
        await field('Expected answer / model response').fill('4'); await field('Mark allocation and accepted alternatives').fill('Award 2 marks for the numerical answer 4.');
        await page.getByRole('button', { name: 'Add marking point', exact: true }).click(); await field('Marking point 1').fill(shortPoint); await field('Point 1 marks').fill('2');
        await page.getByRole('button', { name: 'Add question', exact: true }).click(); await field('Type').selectOption('mcq');
        await field('Question text').fill('Which number equals 2 + 3?'); await field('Options — one per line').fill('A) 4\nB) 5\nC) 6');
        await field('Expected answer / model response').fill('B'); await field('Mark allocation and accepted alternatives').fill('Award 1 mark only for selecting option B.');
        await page.getByRole('button', { name: 'Add marking point', exact: true }).click(); await field('Marking point 1').fill(mcqPoint);
        await field('Paper maximum marks').fill('3'); original = await saveCurrent(manualTitle);
        assert.equal(original.total_marks, 3); assert.deepEqual(original.questions.map(row => Number(row.marks)), [2, 1]);
        assert.deepEqual(original.mark_scheme.map(row => row.criteria.map(point => point.marks)), [[2],[1]]);
        assert.equal(original.mark_scheme[0].answers, '4'); assert.equal(original.mark_scheme[1].answers, 'B');
        assert.equal(original.metadata.requestedTotalMarks, 3);
    });
    await check('Reopening and editing a saved paper creates a separate copy and preserves the original row', async () => {
        await page.reload({ waitUntil: 'domcontentloaded' }); await reopen(manualTitle);
        assert.equal(await field('Title').inputValue(), manualTitle); assert.equal(await field('Expected answer / model response').inputValue(), '4');
        assert.equal(await field('Marking point 1').inputValue(), shortPoint); assert.equal(await field('Point 1 marks').inputValue(), '2');
        await field('Title').fill(copyTitle); const copy = await saveCurrent(copyTitle); assert.notEqual(copy.id, original.id);
        assert.deepEqual((await ownedPapers()).find(row => row.id === original.id), original);
        await reopen(manualTitle);
        const preview = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Paper preview & export', exact: true }) });
        await preview.getByRole('button', { name: 'Mark scheme', exact: true }).click(); assert.ok((await preview.innerText()).includes(shortPoint));
        await preview.getByRole('button', { name: 'Student paper', exact: true }).click(); assert.ok(!(await preview.innerText()).includes(shortPoint));
    });
    await check('Top-tab paper checker treats blank written work as zero and protects exact MCQ marks without AI credits', async () => {
        await workspaceTabs().getByRole('button', { name: 'Paper checker', exact: true }).click();
        await page.getByRole('radio', { name: 'B) 5', exact: true }).check();
        const coverage = page.getByRole('region', { name: 'Typed answer coverage', exact: true });
        assert.equal(await coverage.locator('span').filter({ hasText: /Complete$/ }).locator('strong').innerText(), '1');
        assert.equal(await coverage.locator('span').filter({ hasText: /Not answered$/ }).locator('strong').innerText(), '1');
        await page.getByText('Answer-key check · no AI credits', { exact: true }).waitFor();
        gradeStage = 'objective'; const grade = await gradingResponse(); gradeStage = null;
        assert.equal(grade.gradingMethod, 'objective'); assert.equal(grade.totalAwarded, 1); assert.equal(grade.totalAvailable, 3);
        assert.deepEqual(grade.results.map(row => row.gradingMethod), ['unanswered','objective']);
        assert.equal(grade.results[0].criteriaResults[0].marksAwarded, 0); assert.equal(grade.results[1].criteriaResults[0].marksAwarded, 1);
        await page.getByRole('heading', { name: 'Provisional result: 1 / 3 (33.3%)', exact: true }).waitFor();
        const feedback = page.locator('details').filter({ has: page.locator('summary').filter({ hasText: 'How the marks were awarded' }) });
        assert.equal(await feedback.count(), 2); for (let i = 0; i < 2; i++) await feedback.nth(i).locator('summary').click();
        assert.ok((await feedback.nth(0).innerText()).includes(shortPoint)); assert.ok((await feedback.nth(1).innerText()).includes(mcqPoint));
        assert.ok((await feedback.nth(1).innerText()).includes('Evidence in the submitted work'));
        assert.equal(await creditBalance(), beforeCredits); assert.deepEqual((await ownedPapers()).find(row => row.id === original.id), original);
        report.objective = { awarded: grade.totalAwarded, available: grade.totalAvailable, creditsUsed: 0 };
        await screenshot('desktop-objective');
    });
    await check('The 390px paper checker remains usable without horizontal overflow', async () => {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.getByRole('heading', { name: 'Provisional result: 1 / 3 (33.3%)', exact: true }).scrollIntoViewIfNeeded();
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
        await screenshot('mobile-objective'); await page.setViewportSize({ width: 1366, height: 1000 });
    });
    if (ai) await runAI(aiTitle, beforeCredits, original);
    assert.deepEqual(report.blockedWrites, []); assert.deepEqual(report.runtimeErrors, []); assert.deepEqual(report.serverErrors, []);
}
async function runAI(title, beforeCredits, original) {
    let generated;
    await check('One native AI draft respects the actual first AP Calculus AB chapter, four-mark maximum and criterion totals', async () => {
        assert.ok(!production && beforeCredits >= 5, 'Local AI verification needs the normal fixture credit allocation.');
        await workspaceTabs().getByRole('button', { name: 'Your draft', exact: true }).click(); await page.getByRole('button', { name: 'Back to setup', exact: true }).click();
        const scopeResponse = await page.request.get(origin + '/api/exam-scope', { headers: { Authorization: `Bearer ${accessToken}` } });
        assert.ok(scopeResponse.ok(), 'The native course catalog is unavailable.');
        const catalog = await scopeResponse.json(), course = catalog.courses.find(row => row.curriculum === 'AP' && /Calculus AB/i.test(row.name));
        assert.ok(course?.chapters?.length, 'Actual AP Calculus AB course/chapter is unavailable.');
        const chapter = course.chapters[0];
        await field('Course for question scope').selectOption(course.id);
        await page.getByRole('checkbox', { name: new RegExp(`^Chapter 1\\s*${escapeRegex(chapter.title)}$`) }).check();
        await field('Assessment title').fill(title); await field('Number of AI questions').fill('2'); await field('Total marks (paper maximum)').fill('4');
        await field('Difficulty').selectOption('medium'); await field('AI question type').selectOption('mixed');
        await page.getByLabel(/^Topic, learning objectives and source context/).fill('Use only the selected first chapter. Create exactly two original self-contained questions: question 1 must be an MCQ worth 1 mark; question 2 must be a short-answer question worth 3 marks. Include complete worked expected answers and exact marking criteria for all 4 marks. Exclude any skill that is not taught in the supplied chapter.');
        const pending = page.waitForResponse(response => new URL(response.url()).pathname === '/api/generate-exam' && response.request().method() === 'POST', { timeout: 240000 });
        await page.getByRole('button', { name: 'Generate AI draft', exact: true }).click(); const response = await pending, raw = await response.json();
        report.generationStatus = response.status();
        report.generationCreditsAfterResponse = await creditBalance();
        if (!response.ok()) assert.equal(report.generationCreditsAfterResponse, beforeCredits, 'A rejected AI draft charged fixture credits.');
        assert.ok(response.ok(), `Generation failed without retry: HTTP ${response.status()} ${String(raw.error || '').slice(0,240)}`);
        generated = normalizeExam(raw, { expectedCount: 2, requireCriteria: true });
        assert.deepEqual(generated.questions.map(question => question.type), ['mcq','short'], 'The requested mixed assessment types were not returned.'); assert.equal(generated.totalMarks, 4);
        const lessons = await checked(admin.from('course_lectures').select('id,subtopic_id,title,content,ord').eq('subtopic_id', chapter.id).order('ord'));
        const scope = boundedChapterSources({ id: course.id, name: course.name }, [{ id: chapter.id, course_id: course.id, title: chapter.title, ord: chapter.order }], lessons, [chapter.id]);
        validateExamBlueprint(generated, raw, { totalMarks: 4 }, scope);
        assert.equal(raw.metadata.courseId, course.id); assert.deepEqual(raw.metadata.selectedChapters.map(row => row.id), [chapter.id]);
        assert.equal(raw.metadata.automatedReview, 'passed'); assert.equal(raw.metadata.teacherReviewRequired, true);
        assert.equal(await creditBalance(), beforeCredits - 3);
        report.generated = { courseId: course.id, chapterId: chapter.id, questions: 2, totalMarks: 4, criterionTotals: generated.markScheme.map(scheme => scheme.criteria.reduce((sum, point) => sum + point.marks, 0)) };
    });
    await check('One native AI grade uses criterion evidence while keeping the generated MCQ answer-key result intact', async () => {
        await workspaceTabs().getByRole('button', { name: 'Paper checker', exact: true }).click();
        const mcq = generated.questions[0], key = /^(?:option\s+)?([A-E])[).:\]]?$/i.exec(generated.markScheme[0].answers.trim())?.[1]?.toUpperCase();
        const optionIndex = mcq.options.findIndex((option, index) => (/^([A-E])[).:\]]\s*/i.exec(option)?.[1]?.toUpperCase() || String.fromCharCode(65 + index)) === key);
        assert.ok(key && optionIndex >= 0, 'The generated MCQ key is not an explicit option label.');
        // Formula rendering can change an option's accessible text; the fieldset
        // and option position preserve its native control without parsing KaTeX.
        await page.getByRole('group', { name: 'Question 1', exact: true }).getByRole('radio').nth(optionIndex).check();
        const written = generated.markScheme[1].answers; await field('Student answers').fill(written);
        gradeStage = 'ai'; const grade = await gradingResponse(); gradeStage = null;
        assert.equal(grade.gradingMethod, 'ai'); assert.equal(grade.totalAvailable, 4); assert.equal(grade.totalAwarded, 4, 'A correctly typed answer did not receive the expected full provisional marks.');
        assert.equal(grade.results[0].gradingMethod, 'objective'); assert.equal(grade.results[0].marksAwarded, mcq.marks); assert.equal(grade.results[1].gradingMethod, 'ai');
        for (const [index, result] of grade.results.entries()) {
            const criteria = generated.markScheme[index].criteria; assert.equal(result.criteriaResults.length, criteria.length);
            assert.equal(result.criteriaResults.reduce((sum, point) => sum + point.marksAwarded, 0), result.marksAwarded);
            for (const criterion of criteria) {
                const point = result.criteriaResults.find(row => row.criterionId === criterion.id); assert.ok(point); assert.equal(point.marksAvailable, criterion.marks);
                if (point.marksAwarded > 0) assert.ok(compact(index ? written : mcq.options[optionIndex]).includes(compact(point.evidence)) && compact(point.evidence), 'Earned criterion lacks evidence from this answer.');
            }
        }
        await page.getByText('Answer-key + AI review · 2 credits', { exact: true }).waitFor();
        await page.locator('summary').filter({ hasText: 'How the marks were awarded' }).last().click();
        await page.getByText('Evidence in the submitted work', { exact: true }).last().waitFor();
        assert.equal(await creditBalance(), beforeCredits - 5); assert.deepEqual((await ownedPapers()).find(row => row.id === original.id), original);
        report.aiGrade = { awarded: grade.totalAwarded, available: grade.totalAvailable, resultMethods: grade.results.map(row => row.gradingMethod), criteriaChecked: grade.results.reduce((sum, row) => sum + row.criteriaResults.length, 0), creditsUsed: 2 };
        await screenshot('ai-evidence');
    });
}
try {
    if (mode === '--cleanup') { fixture = JSON.parse(readFileSync(ledgerPath, 'utf8')); origin = fixture.origin; await cleanupFixture(); }
    else { await check('Raw HTML matches the requested deployment before fixture creation', () => verifyDeployment('before')); await prepareFixture(); await nativeBrowser(); await check('Raw HTML still matches the requested deployment', () => verifyDeployment('after')); }
} catch (error) {
    report.checks.push({ name: 'Assessment native verification', passed: false, error: String(error.message).split('\n')[0].slice(0,300) }); process.exitCode = 1;
    if (page) try { await screenshot('failure'); report.pageText = (await page.locator('body').innerText()).slice(0,4500); } catch { /* Keep the primary failure. */ }
} finally {
    try { await context?.close(); await browser?.close(); } catch { /* Cleanup identity remains independently guarded. */ }
    if (fixture && !report.fixtureCleaned) try { await cleanupFixture(); } catch (error) { report.checks.push({ name: 'Guarded fixture cleanup', passed: false, error: String(error.message).split('\n')[0].slice(0,250) }); process.exitCode = 1; }
    writeFileSync(prefix + '-results.json', JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ passed: report.checks.filter(row => row.passed).length, total: report.checks.length, originalProfilesPreserved: report.originalProfilesPreserved, fixtureCleaned: report.fixtureCleaned, ledgerRemains: existsSync(ledgerPath), report: prefix + '-results.json', failures: report.checks.filter(row => !row.passed) }, null, 2));
}
