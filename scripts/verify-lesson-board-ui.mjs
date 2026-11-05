import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

// The real classroom route uses fully intercepted Auth/REST/API/realtime data.
// No account, classroom, grade, credit or cloud record is created by this check.
const require = createRequire(import.meta.url), { chromium } = require('playwright'), { parse } = require('dotenv');
const environment = parse(readFileSync('.env.local')), supabaseUrl = new URL(environment.NEXT_PUBLIC_SUPABASE_URL);
const origin = process.env.FOCUSED_CLASSROOM_TEST_URL || 'http://127.0.0.1:3000';
const output = '.codex-temp/lesson-board-ui'; mkdirSync(output, { recursive: true });
const classA = '11111111-1111-4111-8111-111111111111', classB = '88888888-8888-4888-8888-888888888888';
const teacher = { id: '22222222-2222-4222-8222-222222222222', auth_user_id: '33333333-3333-4333-8333-333333333333', role: 'teacher', first_name: 'Fixture', surname: 'Teacher', username: 'fixtureteacher', email: 'teacher@example.test', language: 'en' };
const learner = { ...teacher, id: '44444444-4444-4444-8444-444444444444', auth_user_id: '55555555-5555-4555-8555-555555555555', role: 'student', first_name: 'Aisha', surname: 'Fixture', username: 'fixturelearner', email: 'learner@example.test' };
const colleague = { ...teacher, id: '66666666-6666-4666-8666-666666666666', auth_user_id: '77777777-7777-4777-8777-777777777777', first_name: 'Other', surname: 'Teacher', username: 'fixturecolleague', email: 'colleague@example.test' };
const students = [{ class_id: classA, user_id: learner.id, name: 'Aisha' }, { class_id: classA, user_id: 'fixture-student-b', name: 'Bobur' }, { class_id: classA, user_id: 'fixture-student-c', name: 'Clara' }];
const classroomRows = [{ id: classA, teacher_id: teacher.id, teacher_name: 'Fixture Teacher', name: 'Fixture lesson classroom', subject: 'Mathematics', code: 'BOARD1' }, { id: classB, teacher_id: teacher.id, teacher_name: 'Fixture Teacher', name: 'Other fixture classroom', subject: 'Science', code: 'BOARD2' }];
const mutations = [], errors = [], checks = [];
const browser = await chromium.launch({ executablePath: process.env.FOCUSED_BROWSER_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'], proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } : undefined });
const check = (name, evidence) => checks.push({ name, evidence });

async function actorContext(profile, drafts = {}) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const authUser = { id: profile.auth_user_id, aud: 'authenticated', role: 'authenticated', email: profile.email, user_metadata: {}, app_metadata: {}, created_at: '2026-01-01T00:00:00Z' };
    const jwt = [Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url'), Buffer.from(JSON.stringify({ sub: authUser.id, exp: Math.floor(Date.now() / 1000) + 3600, role: 'authenticated' })).toString('base64url'), 'fixture-signature'].join('.');
    const session = { access_token: jwt, refresh_token: 'fixture-only', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, token_type: 'bearer', user: authUser };
    await context.addInitScript(({ key, session, drafts }) => { localStorage.setItem(key, JSON.stringify(session)); for (const [name, value] of Object.entries(drafts)) localStorage.setItem(name, value); }, { key: `sb-${supabaseUrl.hostname.split('.')[0]}-auth-token`, session, drafts });
    await context.routeWebSocket(`${supabaseUrl.origin.replace(/^http/, 'ws')}/**`, socket => socket.close());
    await context.route(`${supabaseUrl.origin}/**`, async route => {
        const request = route.request(), url = new URL(request.url());
        const fulfill = value => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(value) });
        if (url.pathname.startsWith('/auth/v1/')) return fulfill(authUser);
        if (request.method() !== 'GET') { mutations.push({ path: url.pathname, method: request.method() }); return route.fulfill({ status: 405, body: 'Fixture blocks cloud mutations' }); }
        const table = url.pathname.split('/').pop();
        const db = { users: [profile], classes: classroomRows, class_students: students, role_permissions: [], user_credits: [] };
        let rows = (db[table] || []).filter(row => [...url.searchParams].every(([key, value]) => !value.startsWith('eq.') || String(row[key]) === value.slice(3)));
        const select = url.searchParams.get('select');
        if (select && select !== '*') rows = rows.map(row => Object.fromEntries(select.split(',').map(key => [key, row[key]])));
        return fulfill(request.headers().accept?.includes('vnd.pgrst.object') ? rows[0] || null : rows);
    });
    await context.route('**/api/**', async route => {
        const request = route.request(), pathname = new URL(request.url()).pathname;
        // The mounted tutor checks membership through a read-only POST action.
        // Intercept only that exact status request; all mutations stay rejected.
        if (pathname === '/api/premium' && request.method() === 'POST') {
            let body; try { body = request.postDataJSON(); } catch { /* Rejected below. */ }
            if (body && Object.keys(body).length === 1 && body.action === 'status') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ premium: false, orders: [] }) });
        }
        if (request.method() !== 'GET') { mutations.push({ path: pathname, method: request.method() }); return route.fulfill({ status: 405, body: 'Fixture blocks API mutations' }); }
        const value = pathname === '/api/classroom-data' ? { summatives: [], studentPapers: [], teachers: [{ class_id: classA, user_id: colleague.id, name: 'Other Teacher' }] } : {};
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(value) });
    });
    const page = await context.newPage(); page.on('pageerror', error => errors.push(error.message));
    return { context, page };
}
const open = async (page, classId = classA) => { await page.goto(`${origin}/classroom/${classId}`); await page.getByRole('button', { name: 'Lesson board', exact: true }).click(); await page.locator('[data-lesson-board="ready"]').waitFor(); return page.locator('[data-lesson-board="ready"]'); };

try {
    const { context, page } = await actorContext(teacher);
    await page.clock.install({ time: Date.now() });
    let board = await open(page);
    await board.getByLabel('Learning goal', { exact: true }).fill('Explain gradients with units.');
    await board.getByLabel('Current task', { exact: true }).fill('1. Calculate the slope.\n2. Explain its units.');
    await board.getByLabel('Success criteria', { exact: true }).fill('Show both coordinates and use a consistent scale.');
    await board.getByLabel('Wrap-up question', { exact: true }).fill('What changes if the graph is steeper?');
    await board.getByRole('button', { name: 'Show lesson', exact: true }).click();
    await board.getByRole('heading', { name: 'Explain gradients with units.', exact: true }).waitFor();
    const storage = await page.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([key]) => key.startsWith('focused_lesson_board_v1:'))));
    assert.equal(Object.keys(storage).length, 1); assert.equal(Object.values(storage)[0].includes('Aisha'), false);
    check('Teacher lesson workflow', 'Goal, task, success criteria and wrap-up prompt render from the real lazy-loaded classroom tool; no roster is persisted.');

    await board.getByRole('button', { name: 'Start timer', exact: true }).click();
    const deadline = await page.evaluate(() => JSON.parse(Object.values(localStorage).find(value => value.includes('"scope"') && value.includes('"board"'))).board.timer.deadline);
    await page.clock.fastForward(75_000);
    const seconds = await board.getByRole('timer').innerText(); assert.match(seconds, /^03:4\d$/);
    await page.reload();
    await page.getByRole('button', { name: 'Lesson board', exact: true }).click();
    board = page.locator('[data-lesson-board="ready"]'); await board.waitFor();
    assert.equal(await page.evaluate(() => JSON.parse(Object.values(localStorage).find(value => value.includes('"scope"') && value.includes('"board"'))).board.timer.deadline), deadline);
    await page.clock.fastForward(300_000);
    await board.getByText('Time is up — check your work', { exact: true }).waitFor();
    assert.equal(await board.getByRole('timer').innerText(), '00:00');
    check('Timer recovery and expiry', 'Refresh retains the original running deadline; elapsed background time reaches zero without restarting or publishing any credits/marks.');

    await board.locator('summary').click();
    await board.getByLabel('Aisha', { exact: true }).uncheck();
    const chosen = [];
    for (let n = 0; n < 2; n++) { await board.getByRole('button', { name: 'Pick a student', exact: true }).click(); chosen.push(await board.locator('[aria-live="polite"]').innerText()); }
    assert.deepEqual(chosen.sort(), ['Bobur', 'Clara']);
    assert.equal(await board.getByRole('button', { name: 'Pick a student', exact: true }).isDisabled(), true);
    await board.getByRole('button', { name: 'Start a new round', exact: true }).click();
    assert.equal(await board.getByRole('button', { name: 'Pick a student', exact: true }).isEnabled(), true);
    check('Fair participation', 'Excluded pupils are never selected; both present pupils are chosen once, and another round requires an explicit reset.');

    const overflow = await page.evaluate(() => document.body.style.overflow);
    await page.evaluate(() => { Element.prototype.requestFullscreen = () => Promise.reject(new Error('Fixture fullscreen unavailable')); });
    await board.getByRole('button', { name: 'Present board', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Fixture lesson classroom', exact: true }); await dialog.waitFor();
    assert.equal(await dialog.locator('form').count(), 0);
    const focusable = dialog.locator('button:visible:not([disabled])'); await focusable.last().focus(); await page.keyboard.press('Tab');
    assert.equal(await dialog.getByRole('button', { name: 'Exit presentation', exact: true }).evaluate(element => element === document.activeElement), true);
    await page.keyboard.press('Shift+Tab'); assert.equal(await focusable.last().evaluate(element => element === document.activeElement), true);
    await page.screenshot({ path: `${output}/desktop.png`, fullPage: true });
    for (const width of [320, 390]) { await page.setViewportSize({ width, height: 844 }); assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `Presentation contained at ${width}px`); }
    await page.screenshot({ path: `${output}/mobile.png`, fullPage: true });
    await page.keyboard.press('Escape'); await dialog.waitFor({ state: 'detached' });
    assert.equal(await page.evaluate(() => document.body.style.overflow), overflow);
    assert.equal(await board.getByRole('button', { name: 'Present board', exact: true }).evaluate(element => element === document.activeElement), true);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'Classroom tabs and editor fit mobile');
    check('Presentation accessibility and mobile', 'Denied fullscreen keeps a usable contained dialog; Tab/Shift+Tab stay inside, Escape restores focus/scroll, and 320/390px layouts do not overflow.');

    await page.setViewportSize({ width: 1440, height: 1000 });
    await board.getByRole('button', { name: 'Open class assessments →', exact: true }).click();
    await page.getByRole('heading', { name: 'All Summatives', exact: true }).waitFor();
    board = await open(page, classB);
    assert.equal(await board.getByLabel('Learning goal', { exact: true }).inputValue(), '');
    const transferredDrafts = await context.storageState();
    const draftEntries = Object.fromEntries((transferredDrafts.origins.find(row => row.origin === origin)?.localStorage || []).filter(row => row.name.startsWith('focused_lesson_board_v1:')).map(row => [row.name, row.value]));
    await context.close();
    const other = await actorContext(colleague, draftEntries);
    const otherBoard = await open(other.page); assert.equal(await otherBoard.getByLabel('Learning goal', { exact: true }).inputValue(), ''); await other.context.close();
    check('Class and account isolation', 'A second classroom and a co-teacher cannot open the first teacher’s stored plan, even when its local-storage entry is present.');

    const student = await actorContext(learner, draftEntries);
    await student.page.goto(`${origin}/classroom/${classA}`);
    await student.page.getByRole('heading', { name: 'Fixture lesson classroom', exact: true }).waitFor();
    assert.equal(await student.page.getByRole('button', { name: 'Lesson board', exact: true }).count(), 0);
    assert.equal(await student.page.locator('[data-lesson-board]').count(), 0);
    assert.equal((await student.page.locator('body').innerText()).includes('Explain gradients with units.'), false);
    await student.context.close();
    check('Student access and data safety', 'Student membership does not show the teacher board or a stored teacher plan; all cloud/API mutations were blocked.');
    assert.deepEqual(errors, []); assert.deepEqual(mutations, []);
    writeFileSync(`${output}/results.json`, JSON.stringify({ origin, checkedAt: new Date().toISOString(), passed: true, checks, errors, mutations }, null, 2));
    console.log(JSON.stringify({ passed: true, checks, errors, mutations }, null, 2));
} finally { await browser.close(); }
