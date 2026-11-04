import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { randomBytes, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { CAMBRIDGE_COMPUTER_SCIENCE_SUBJECTS } from '../content/cambridge-computer-science.mjs';
import { prepHref } from '../app/lib/prep-navigation.mjs';

const args = process.argv.slice(2), mode = args[0];
if (!(mode === '--cleanup' && args.length === 1 || mode === '--run' && args.length >= 2 && args.length <= 3)) {
    console.log('After root confirms app ready and the browser slot: node scripts/verify-focus-workspace-ui.mjs --run http://127.0.0.1:3000 [dpl_ID]');
    console.log('Interrupted exact-fixture cleanup: node scripts/verify-focus-workspace-ui.mjs --cleanup');
    process.exit(0);
}
dotenv.config({ path: '.env.local', quiet: true });
const base = args[1] || 'http://127.0.0.1:3000', expectedDeployment = args[2];
assert.ok(['http://127.0.0.1:3000', 'http://localhost:3000', 'https://focused-edu.vercel.app'].includes(base));
if (base.startsWith('https:') && mode === '--run') assert.match(expectedDeployment || '', /^dpl_[A-Za-z0-9]+$/);
const databaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
assert.equal(new URL(databaseUrl).hostname, 'ibizdudgcrimzqmhzpui.supabase.co');
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(databaseUrl, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY, options);
const client = createClient(databaseUrl, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, options);
const prefix = '.codex-temp/focus-workspace-' + (base.startsWith('https:') ? 'production' : 'local');
const ledgerPath = '.codex-temp/focus-workspace-qa-ledger.json', reportPath = prefix + '-results.json';
const columns = 'id,auth_user_id,email,username,role,admin_permissions,is_premium,first_name,surname,disabled_at';
const report = { origin: base, expectedDeployment, checkedAt: new Date().toISOString(), checks: [], screenshots: [], originalProfilesPreserved: false, originalEnrollmentsPreserved: false, fixtureCleaned: false };
let fixture, browser, currentPage, runtimeErrors = 0;
mkdirSync('.codex-temp', { recursive: true });
const save = () => writeFileSync(ledgerPath, JSON.stringify(fixture, null, 2), { mode: 0o600 });
const checked = async query => { const result = await query; if (result.error) throw new Error('A guarded FocusED QA data operation failed.'); return result.data; };
const test = async (name, action) => { await action(); report.checks.push({ name, passed: true }); console.log('PASS ' + name); };
async function deployment() {
    const response = await fetch(base, { cache: 'no-store' });
    assert.equal(response.status, 200);
    const id = (await response.text()).match(/data-dpl-id="([^"]+)"/)?.[1] || null;
    if (expectedDeployment) assert.equal(id, expectedDeployment, 'The live deployment changed during QA.');
    return id;
}
async function identity() {
    assert.equal(fixture?.kind, 'focused-focus-workspace-qa');
    assert.match(fixture.suffix, /^[a-f0-9]{12}$/); assert.match(fixture.nonce, /^[a-f0-9-]{36}$/);
    assert.equal(fixture.email, `focused.qa.focus.${fixture.suffix}@example.com`);
    assert.equal(fixture.username, `qa_focus_${fixture.suffix}`);
    assert.equal(fixture.cardId, `qa_focus_card_${fixture.suffix}`);
    assert.ok(Array.isArray(fixture.originalProfiles));
    if (!fixture.authUserId) { assert.equal(fixture.nativeCreateAttempted, false, 'An unrecorded Auth creation needs manual review.'); return {}; }
    assert.match(fixture.authUserId, /^[a-f0-9-]{36}$/); assert.equal(fixture.profileId, fixture.authUserId);
    assert.ok(!fixture.originalProfiles.some(row => row.id === fixture.profileId || row.auth_user_id === fixture.authUserId));
    const profile = await checked(admin.from('users').select('id,email,username,auth_user_id,role').eq('id', fixture.profileId).maybeSingle());
    if (profile) assert.ok(profile.email === fixture.email && profile.username === fixture.username && profile.auth_user_id === fixture.authUserId && profile.role === 'student', 'Exact fixture profile identity mismatch.');
    const result = await admin.auth.admin.getUserById(fixture.authUserId);
    if (result.error && result.error.status !== 404) throw new Error('The exact native fixture identity could not be checked.');
    const native = result.data?.user;
    if (native) assert.ok(native.email === fixture.email && native.user_metadata?.focused_qa_nonce === fixture.nonce, 'Exact fixture Auth identity mismatch.');
    return { profile, native };
}
async function prepare() {
    assert.equal(existsSync(ledgerPath), false, 'An earlier focus fixture needs --cleanup.');
    const snapshot = await admin.from('users').select(columns, { count: 'exact' }).limit(2000);
    assert.ok(!snapshot.error && snapshot.count === snapshot.data?.length, 'Original member snapshot was incomplete.');
    const enrollmentSnapshot = await admin.from('user_courses').select('*', { count: 'exact' }).limit(10000);
    assert.ok(!enrollmentSnapshot.error && enrollmentSnapshot.count === enrollmentSnapshot.data?.length, 'Original enrollment snapshot was incomplete.');
    const suffix = randomBytes(6).toString('hex');
    fixture = { kind: 'focused-focus-workspace-qa', suffix, nonce: randomUUID(), email: `focused.qa.focus.${suffix}@example.com`, username: `qa_focus_${suffix}`, password: `FocusQA9!${randomBytes(24).toString('base64url')}`, cardId: `qa_focus_card_${suffix}`, nativeCreateAttempted: false, originalProfiles: snapshot.data, originalEnrollments: enrollmentSnapshot.data };
    save();
    await checked(admin.from('auth_account_links').insert({ token: fixture.nonce, email: fixture.email, approved_role: 'student' }));
    fixture.nativeCreateAttempted = true; save();
    const result = await admin.auth.admin.createUser({ email: fixture.email, password: fixture.password, email_confirm: true, user_metadata: { first_name: 'FocusED', surname: 'Focus QA', username: fixture.username, account_link_token: fixture.nonce, focused_qa_nonce: fixture.nonce } });
    assert.ok(!result.error && result.data?.user?.id, 'Dedicated native fixture creation failed.');
    fixture.profileId = result.data.user.id; fixture.authUserId = result.data.user.id; save();
    const verified = await identity(); assert.ok(verified.profile && verified.native);
    const signed = await client.auth.signInWithPassword({ email: fixture.email, password: fixture.password });
    assert.ok(!signed.error && signed.data.session);
    await test('Native RLS excludes every shared course card before enrollment', async () => {
        assert.deepEqual(await checked(client.from('prep_flashcards').select('id').is('user_id', null)), []);
    });
    const links = await checked(client.from('course_prep_subjects').select('course_id,subject_id'));
    const units = await checked(client.from('prep_units').select('id,subject_id,name,ord'));
    const allCards = await checked(admin.from('prep_flashcards').select('id,unit_id,subject_id').is('user_id', null).limit(5000));
    const mapping = links.find(link => link.course_id === '555ab8da-f8fd-8fcc-8372-78d899aa537d') || links.find(link => allCards.some(card => units.some(unit => unit.id === card.unit_id && unit.subject_id === link.subject_id)));
    assert.ok(mapping, 'No real mapped course with native cards exists.');
    const course = await checked(client.from('courses').select('id,name').eq('id', mapping.course_id).single());
    fixture.courseId = course.id; fixture.courseTitle = course.name; save();
    await checked(client.from('user_courses').insert({ user_id: fixture.profileId, course_id: fixture.courseId }));
    await checked(client.from('prep_flashcards').insert({ id: fixture.cardId, user_id: fixture.profileId, front: 'Disposable private recall prompt', back: 'Disposable private recall answer' }));
    const subjectIds = new Set(links.filter(link => link.course_id === fixture.courseId).map(link => link.subject_id));
    const scopedUnits = units.filter(unit => subjectIds.has(unit.subject_id)).sort((a, b) => Number(a.ord || 0) - Number(b.ord || 0) || a.id.localeCompare(b.id));
    const nativeCards = await checked(client.from('prep_flashcards').select('id,unit_id,subject_id,user_id'));
    const selectedUnit = scopedUnits.find(unit => nativeCards.some(card => !card.user_id && card.unit_id === unit.id));
    assert.ok(selectedUnit, 'Enrolled native course has no topic cards to verify.');
    fixture.unitId = selectedUnit.id; fixture.unitTitle = selectedUnit.name; save();
    await test('Native RLS exposes only the enrolled subject and the exact personal card', async () => {
        for (const card of nativeCards) {
            if (card.user_id) { assert.equal(card.user_id, fixture.profileId); assert.equal(card.id, fixture.cardId); }
            else { const unit = units.find(unit => unit.id === card.unit_id); assert.ok(unit ? subjectIds.has(unit.subject_id) && (!card.subject_id || card.subject_id === unit.subject_id) : !card.unit_id && subjectIds.has(card.subject_id)); }
        }
        assert.ok(nativeCards.some(card => card.id === fixture.cardId));
        const foreign = allCards.find(card => { const unit = units.find(unit => unit.id === card.unit_id); return unit && !subjectIds.has(unit.subject_id); });
        assert.ok(foreign, 'An unrelated real topic card is needed to verify exclusion.');
        assert.deepEqual(await checked(client.from('prep_flashcards').select('id').eq('id', foreign.id)), []);
    });
}
async function cleanup() {
    const { profile, native } = await identity();
    if (profile) {
        for (const [table, key] of [['classes','teacher_id'],['courses','teacher_id'],['class_students','user_id'],['student_papers','student_id'],['community_spaces','creator_id'],['community_groups','owner_id'],['community_notices','author_id'],['community_messages','author_id'],['uni_posts','author_id'],['post_comments','author_id'],['exams','user_id']]) {
            const rows = await checked(admin.from(table).select(key).eq(key, fixture.profileId)); assert.equal(rows.length, 0, 'Unexpected shared fixture records prevent cleanup.');
        }
        for (const [table, fields] of [['messages',['from_id','to_id']],['parent_student_links',['parent_id','student_id']]]) {
            const rows = await checked(admin.from(table).select(fields[0]).or(fields.map(field => `${field}.eq.${fixture.profileId}`).join(','))); assert.equal(rows.length, 0, 'Unexpected relationships prevent cleanup.');
        }
        const cards = await checked(admin.from('prep_flashcards').select('id,user_id,front,back').eq('user_id', fixture.profileId));
        assert.ok(cards.every(card => card.id === fixture.cardId && card.front === 'Disposable private recall prompt' && card.back === 'Disposable private recall answer'), 'Unexpected personal card prevents cleanup.');
        const enrollments = await checked(admin.from('user_courses').select('course_id').eq('user_id', fixture.profileId));
        assert.ok(enrollments.every(row => row.course_id === fixture.courseId), 'Unexpected course enrollment prevents cleanup.');
        await checked(admin.from('users').update({ disabled_at: new Date().toISOString() }).eq('id', fixture.profileId).eq('email', fixture.email).eq('auth_user_id', fixture.authUserId));
        const signed = await client.auth.signInWithPassword({ email: fixture.email, password: fixture.password });
        if (native) assert.ok(!signed.error && signed.data?.session?.access_token, 'Fixture session revocation could not be prepared; ledger retained.');
        if (signed.data?.session?.access_token) { const revoked = await admin.auth.admin.signOut(signed.data.session.access_token, 'global'); assert.ok(!revoked.error, 'Fixture sessions could not be revoked.'); }
        for (const table of ['flashcard_progress','user_courses','study_sessions','user_credits']) await checked(admin.from(table).delete().eq('user_id', fixture.profileId));
        await checked(admin.from('prep_flashcards').delete().eq('id', fixture.cardId).eq('user_id', fixture.profileId));
        await checked(admin.from('users').delete().eq('id', fixture.profileId).eq('email', fixture.email).eq('auth_user_id', fixture.authUserId));
    }
    if (native) { const result = await admin.auth.admin.deleteUser(fixture.authUserId); assert.ok(!result.error || result.error.status === 404); }
    await checked(admin.from('auth_account_links').delete().eq('token', fixture.nonce).eq('email', fixture.email));
    if (fixture.profileId) {
        for (const [table, key] of [['users','id'],['user_courses','user_id'],['prep_flashcards','user_id'],['flashcard_progress','user_id'],['study_sessions','user_id'],['user_credits','user_id']]) assert.deepEqual(await checked(admin.from(table).select(key).eq(key, fixture.profileId)), []);
        const auth = await admin.auth.admin.getUserById(fixture.authUserId); assert.ok(!auth.data?.user && auth.error?.status === 404);
    }
    for (let offset = 0; offset < fixture.originalProfiles.length; offset += 100) {
        const before = fixture.originalProfiles.slice(offset, offset + 100), after = await checked(admin.from('users').select(columns).in('id', before.map(row => row.id))), byId = new Map(after.map(row => [row.id, row]));
        for (const row of before) assert.deepEqual(byId.get(row.id), row, 'An original member identity changed during QA.');
    }
    if (fixture.originalEnrollments) {
        for (const before of fixture.originalEnrollments) {
            const after = await checked(admin.from('user_courses').select('*').eq('user_id', before.user_id).eq('course_id', before.course_id).single());
            assert.deepEqual(after, before, 'An original enrollment changed during QA.');
        }
        report.originalEnrollmentsPreserved = true;
    }
    report.originalProfilesPreserved = true; report.fixtureCleaned = true; unlinkSync(ledgerPath);
}
async function ui() {
    let playwright; try { playwright = await import('playwright'); } catch { playwright = createRequire('C:/Users/Talaba/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/package.json')('playwright'); }
    browser = await playwright.chromium.launch({ channel: 'msedge', headless: true });
    const context = await browser.newContext({ viewport: { width: 1366, height: 900 }, locale: 'en-US' }), page = await context.newPage();
    currentPage = page;
    page.setDefaultTimeout(45000); page.on('pageerror', () => { runtimeErrors++; });
    await context.route('**/rest/v1/**', route => ['GET','HEAD'].includes(route.request().method()) ? route.continue() : route.abort('blockedbyclient'));
    await page.goto(base + '/telegram', { waitUntil: 'domcontentloaded' });
    await test('Public Telegram landing and official social accounts are visible before sign-in', async () => {
        await page.getByRole('link', { name: /Telegram bot/ }).first().waitFor();
        for (const href of ['https://t.me/focused_edu_bot','https://t.me/focused019','https://www.linkedin.com/company/focused19']) assert.ok(await page.locator(`a[href="${href}"]`).count());
        assert.ok(!await page.locator('aside.sidebar').count());
    });
    await test('Premium prices are public with a usable guest return path', async () => {
        await page.goto(base + '/premium', { waitUntil: 'domcontentloaded' });
        await page.getByRole('heading', { name: 'Your complete study workspace', exact: true }).waitFor();
        assert.ok(await page.getByRole('link', { name: 'Sign in to choose Premium', exact: true }).count());
        assert.ok(!await page.locator('aside.sidebar').count());
        assert.match(await page.locator('main').last().innerText(), /UZS/);
    });
    await page.goto(base + '/login?next=%2Fflashcards', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => ['#login-identifier','#login-password'].every(selector => { const node = document.querySelector(selector); return node && Object.keys(node).some(key => key.startsWith('__reactProps')); }));
    await page.locator('#login-identifier').fill(fixture.username); await page.locator('#login-password').fill(fixture.password);
    await page.locator('form button[type="submit"]').click(); await page.waitForURL(url => url.pathname === '/flashcards');
    await page.getByRole('heading', { name: 'Flashcards', exact: true }).waitFor();
    await page.getByRole('button').filter({ hasText: fixture.courseTitle }).first().waitFor();
    await test('Authenticated flashcards opens a course library without revealing a mixed question queue', async () => {
        assert.equal(await page.getByRole('button', { name: 'Reveal answer', exact: true }).count(), 0);
        assert.ok(await page.getByRole('heading', { name: 'Personal cards', exact: true }).count());
        await page.screenshot({ path: prefix + '-library-desktop.png' }); report.screenshots.push(prefix + '-library-desktop.png');
    });
    await test('Course, ordered topic and card selection use a single scoped deck', async () => {
        await page.getByRole('button').filter({ hasText: fixture.courseTitle }).first().click();
        await page.getByRole('button').filter({ hasText: fixture.unitTitle }).first().waitFor();
        assert.equal(await page.getByRole('button', { name: 'Reveal answer', exact: true }).count(), 0);
        await page.getByRole('button').filter({ hasText: fixture.unitTitle }).first().click();
        const flip = page.getByRole('button', { name: 'Reveal answer', exact: true });
        await flip.waitFor(); await flip.focus(); await page.keyboard.press('Enter');
        await page.getByRole('button', { name: 'Show question', exact: true }).waitFor();
        await page.keyboard.press('Space'); await flip.waitFor();
        assert.equal(await flip.getAttribute('aria-pressed'), 'false');
        await page.screenshot({ path: prefix + '-deck-desktop.png' }); report.screenshots.push(prefix + '-deck-desktop.png');
    });
    await test('Focus picker uses real SAT/AP/IELTS/A-level routes and retains common tools', async () => {
        const picker = page.getByRole('combobox', { name: 'Choose a focus', exact: true });
        for (const [id, suffix] of [['ap','/exam-prep/ap'],['a-level','/exam-prep/a-level'],['ielts','/exam-prep/ielts'],['sat','/exam-prep/sat'],['university','/university']]) {
            await picker.selectOption(id); await page.waitForURL(url => url.pathname === suffix);
            assert.ok(await page.locator('aside.sidebar a[href="/exam-creator?view=checker"]').count());
            assert.ok(await page.locator('aside.sidebar a[href="/messages"]').count());
        }
        await page.goto(base + '/telegram', { waitUntil: 'domcontentloaded' }); await picker.waitFor(); assert.equal(await picker.inputValue(), 'university');
    });
    await test('Signed-in Telegram landing retains workspace sidebar and official links', async () => {
        assert.ok(await page.locator('aside.sidebar').count());
        for (const href of ['https://t.me/focused_edu_bot','https://t.me/focused019','https://www.linkedin.com/company/focused19']) assert.ok(await page.locator(`a[href="${href}"]`).count());
        assert.equal(await page.locator('aside.sidebar svg[viewBox="0 0 48 48"]').count(), 1);
    });
    await test('Signed-in Premium keeps the workspace and current prices', async () => {
        await page.goto(base + '/premium', { waitUntil: 'domcontentloaded' });
        await page.getByRole('heading', { name: 'Your complete study workspace', exact: true }).waitFor();
        await page.locator('aside.sidebar').waitFor();
        await page.getByRole('button', { name: 'Yearly', exact: false }).click();
        await page.getByText('/ year', { exact: true }).waitFor();
    });
    await test('Creator and checker links follow same-route history without losing the unsaved setup', async () => {
        await page.goto(base + '/exam-creator', { waitUntil: 'domcontentloaded' });
        const title = page.getByRole('textbox', { name: 'Assessment title', exact: true });
        await title.fill('Disposable route-only setup');
        await page.locator('aside.sidebar a[href="/exam-creator?view=checker"]').click();
        await page.getByRole('heading', { name: 'Check student work', exact: true }).waitFor();
        await page.locator('aside.sidebar a[href="/exam-creator?view=checker"][aria-current="page"]').waitFor();
        await page.goBack(); await title.waitFor(); assert.equal(await title.inputValue(), 'Disposable route-only setup');
        await page.locator('aside.sidebar a[href="/exam-creator"][aria-current="page"]').waitFor();
        await page.goForward(); await page.getByRole('heading', { name: 'Check student work', exact: true }).waitFor();
        await page.locator('aside.sidebar a[href="/exam-creator"]').click();
        await title.waitFor(); assert.equal(await title.inputValue(), 'Disposable route-only setup');
    });
    await test('Mobile navigation traps keyboard focus, Escape closes it, and the flashcard deck fits the screen', async () => {
        await page.setViewportSize({ width: 390, height: 844 });
        const menu = page.getByRole('button', { name: 'Open navigation', exact: true });
        await menu.click();
        const dialog = page.getByRole('dialog', { name: 'Workspace navigation', exact: true }); await dialog.waitFor();
        await page.keyboard.press('Shift+Tab'); assert.ok(await dialog.evaluate(node => node.contains(document.activeElement)));
        await page.keyboard.press('Escape'); await menu.waitFor(); assert.ok(await menu.evaluate(node => node === document.activeElement));
        await page.goto(base + '/flashcards', { waitUntil: 'domcontentloaded' });
        await page.getByRole('button').filter({ hasText: fixture.courseTitle }).first().click(); await page.getByRole('button').filter({ hasText: fixture.unitTitle }).first().click();
        await page.getByRole('button', { name: 'Reveal answer', exact: true }).waitFor();
        assert.equal(await page.getByRole('button', { name: 'Ask AI', exact: true }).count(), 0, 'The floating assistant must not cover the flashcard study workspace.');
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
        await page.screenshot({ path: prefix + '-deck-mobile.png' }); report.screenshots.push(prefix + '-deck-mobile.png');
        assert.equal(runtimeErrors, 0);
    });
    await test('Public release article renders an accessible logic circuit and its text on desktop and narrow screens', async () => {
        const articleContext = await browser.newContext({ viewport: { width: 1366, height: 900 }, locale: 'en-US' });
        await articleContext.route('**/rest/v1/**', route => ['GET','HEAD'].includes(route.request().method()) ? route.continue() : route.abort('blockedbyclient'));
        const articlePage = await articleContext.newPage();
        currentPage = articlePage;
        articlePage.on('pageerror', () => { runtimeErrors++; });
        await articlePage.goto(base + '/updates/computer-science-and-telegram', { waitUntil: 'domcontentloaded' });
        await articlePage.getByRole('heading', { name: 'Computer Science, clearer study tools, and FocusED in Telegram', exact: true }).waitFor();
        assert.equal(await articlePage.locator('aside.sidebar').count(), 0);
        const circuit = articlePage.getByRole('img', { name: 'An AND result followed by NOT', exact: true });
        await circuit.waitFor(); assert.equal(await circuit.evaluate(node => node.tagName.toLowerCase()), 'svg');
        await articlePage.getByText('Connections and output', { exact: true }).click();
        await articlePage.getByText('G1 = AND(A, B)', { exact: true }).waitFor();
        await articlePage.getByText('G2 = NOT(G1)', { exact: true }).waitFor();
        assert.ok(await articlePage.getByText(/This combination has the same truth table as NAND/).count());
        await articlePage.setViewportSize({ width: 390, height: 844 });
        assert.ok(await articlePage.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'The public release article overflows a 390px screen.');
        await circuit.scrollIntoViewIfNeeded();
        await articlePage.screenshot({ path: prefix + '-article-mobile.png' }); report.screenshots.push(prefix + '-article-mobile.png');
        assert.equal(runtimeErrors, 0);
        await articleContext.close();
    });
    await test('The public 9618 course lists all 22 units and opens its final practical lesson with original code and a diagram', async () => {
        const subject = CAMBRIDGE_COMPUTER_SCIENCE_SUBJECTS[0], lastUnit = subject.units.at(-1), lastLesson = lastUnit.lessons.at(-1);
        assert.equal(subject.units.length, 22);
        const publicContext = await browser.newContext({ viewport: { width: 1366, height: 900 }, locale: 'en-US' });
        await publicContext.addInitScript(() => localStorage.setItem('focused_lang', 'en'));
        await publicContext.route('**/rest/v1/**', route => ['GET','HEAD'].includes(route.request().method()) ? route.continue() : route.abort('blockedbyclient'));
        const publicPage = await publicContext.newPage(); publicPage.setDefaultTimeout(45000);
        currentPage = publicPage;
        publicPage.on('pageerror', () => { runtimeErrors++; });
        await publicPage.goto(base + prepHref('a-level', 'focused-international-v1-subject-' + subject.key), { waitUntil: 'domcontentloaded' });
        await publicPage.getByRole('heading', { name: subject.name, exact: true }).waitFor();
        assert.equal(await publicPage.locator('aside.sidebar').count(), 0);
        const units = publicPage.locator('button[class*="unitRow"]');
        assert.equal(await units.count(), 22);
        assert.ok((await units.last().innerText()).includes(lastUnit.name));
        await units.last().click();
        await publicPage.getByRole('heading', { name: lastUnit.name, exact: true }).waitFor();
        const lessons = publicPage.getByRole('navigation', { name: 'Choose a lesson', exact: true });
        await lessons.getByRole('button').filter({ hasText: lastLesson.title }).click();
        const reader = publicPage.getByRole('article', { name: lastLesson.title, exact: true });
        await reader.waitFor();
        assert.ok((await reader.innerText()).includes('Build a console results reporter.'));
        assert.ok((await reader.locator('pre').innerText()).includes('def load_results(filename):'));
        await reader.getByRole('figure', { name: 'Practical work cycle', exact: true }).waitFor();
        await publicPage.setViewportSize({ width: 390, height: 844 });
        assert.ok(await publicPage.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'The final 9618 practical lesson overflows a 390px screen.');
        await reader.getByRole('figure', { name: 'Practical work cycle', exact: true }).scrollIntoViewIfNeeded();
        await publicPage.screenshot({ path: prefix + '-computing-final-lesson-mobile.png' }); report.screenshots.push(prefix + '-computing-final-lesson-mobile.png');
        assert.equal(runtimeErrors, 0);
        await publicContext.close();
    });
    report.runtimeErrors = runtimeErrors;
}
try {
    if (mode === '--cleanup') { fixture = JSON.parse(readFileSync(ledgerPath, 'utf8')); await cleanup(); }
    else { report.deploymentBefore = await deployment(); await prepare(); await ui(); report.deploymentAfter = await deployment(); }
} catch (error) {
    report.checks.push({ name: 'Native focus workspace verification', passed: false, error: String(error.message).split('\n')[0].slice(0, 250), source: String(error.stack).split('\n').find(line => line.includes('verify-focus-workspace-ui.mjs:'))?.trim() });
    if (currentPage && !currentPage.isClosed()) try { report.failurePage = new URL(currentPage.url()).pathname; const screenshot = prefix + '-failure.png'; await currentPage.screenshot({ path: screenshot }); report.screenshots.push(screenshot); } catch { /* Keep the original assertion and always attempt guarded cleanup. */ }
    process.exitCode = 1;
}
finally {
    if (browser) await browser.close();
    if (fixture && !report.fixtureCleaned) try { await cleanup(); } catch (error) { report.checks.push({ name: 'Guarded focus fixture cleanup', passed: false, error: String(error.message).split('\n')[0].slice(0, 250) }); process.exitCode = 1; }
    writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ checks: report.checks.length, passed: report.checks.filter(row => row.passed).length, originalProfilesPreserved: report.originalProfilesPreserved, originalEnrollmentsPreserved: report.originalEnrollmentsPreserved, fixtureCleaned: report.fixtureCleaned, report: reportPath, failures: report.checks.filter(row => !row.passed) }, null, 2));
}
