import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

// All Auth, REST, realtime and application API traffic is intercepted. This
// verifies the real course route without a live account or production mutation.
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { parse } = require('dotenv');
const environment = parse(readFileSync('.env.local'));
const supabaseUrl = new URL(environment.NEXT_PUBLIC_SUPABASE_URL);
const origin = process.env.FOCUSED_COURSE_TEST_URL || 'http://localhost:3101';
const output = '.codex-temp/course-content-ui'; mkdirSync(output, { recursive: true });
const courseId = '11111111-1111-4111-8111-111111111111';
const actor = { id: '22222222-2222-4222-8222-222222222222', auth_user_id: '33333333-3333-4333-8333-333333333333', role: 'admin', first_name: 'Fixture', surname: 'Administrator', username: 'fixtureadmin', email: 'fixture@example.test', admin_permissions: null, language: 'en' };
const authUser = { id: actor.auth_user_id, aud: 'authenticated', role: 'authenticated', email: actor.email, user_metadata: {}, app_metadata: {}, created_at: '2026-01-01T00:00:00Z' };
const jwt = [Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url'), Buffer.from(JSON.stringify({ sub: authUser.id, exp: Math.floor(Date.now() / 1000) + 3600, role: 'authenticated' })).toString('base64url'), 'local-fixture-signature'].join('.');
const session = { access_token: jwt, refresh_token: 'local-fixture-only', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, token_type: 'bearer', user: authUser };
const db = { users: [actor], courses: [{ id: courseId, code: 'FIXTURE', name: 'Fixture mathematics', description: 'Local browser fixture course', metadata: {} }], course_subtopics: [], course_lectures: [], course_prep_subjects: [], prep_subjects: [{ id: 'fixture-subject', exam_type: 'SAT', name: 'Fixture practice subject' }], prep_units: [], prep_materials: [], prep_questions: [], user_courses: [], user_credits: [] };
const writes = [], reads = []; let failQuestion = true;
const browser = await chromium.launch({ executablePath: process.env.FOCUSED_BROWSER_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
const errors = [];
try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    await context.addInitScript(({ key, value }) => localStorage.setItem(key, JSON.stringify(value)), { key: `sb-${supabaseUrl.hostname.split('.')[0]}-auth-token`, value: session });
    await context.routeWebSocket(`${supabaseUrl.origin.replace(/^http/, 'ws')}/**`, socket => socket.close());
    await context.route(`${supabaseUrl.origin}/**`, async route => {
        const request = route.request(), url = new URL(request.url());
        reads.push({ method: request.method(), path: url.pathname });
        const fulfill = (body, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
        if (url.pathname.startsWith('/auth/v1/')) return fulfill(authUser);
        if (!url.pathname.startsWith('/rest/v1/')) return fulfill({ error: 'Unmocked fixture request' }, 400);
        const table = url.pathname.split('/').pop(); db[table] ||= [];
        const match = row => [...url.searchParams].every(([key, value]) => !value.startsWith('eq.') || String(row[key]) === value.slice(3));
        let rows = db[table].filter(match);
        if (request.method() !== 'GET') {
            const payload = request.postDataJSON(); writes.push({ table, method: request.method(), payload });
            if (table === 'prep_questions' && failQuestion) { failQuestion = false; return fulfill({ message: 'Fixture save interrupted; retry your draft.' }, 503); }
            if (request.method() === 'POST') { rows = (Array.isArray(payload) ? payload : [payload]); db[table].push(...rows); }
            if (request.method() === 'PATCH') rows.forEach(row => Object.assign(row, payload));
            if (request.method() === 'DELETE') db[table] = db[table].filter(row => !match(row));
        }
        const select = url.searchParams.get('select');
        if (select && select !== '*') rows = rows.map(row => Object.fromEntries(select.split(',').map(key => [key, row[key]])));
        if (request.headers().accept?.includes('vnd.pgrst.object')) return fulfill(rows[0] || null);
        return fulfill(rows);
    });
    await context.route('**/api/**', async route => {
        if (new URL(route.request().url()).pathname !== '/api/admin/course-decks') return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
        const body = route.request().postDataJSON();
        db.course_prep_subjects.push({ course_id: body.courseId, subject_id: body.subjectId });
        return route.fulfill({ status: 200, contentType: 'application/json', body: '{"success":true}' });
    });
    const page = await context.newPage(); page.on('pageerror', failure => errors.push(failure.message));
    await page.goto(`${origin}/courses?course=${courseId}`);
    await page.getByRole('heading', { name: 'Fixture mathematics', exact: true }).waitFor({ timeout: 15000 }).catch(async failure => { writeFileSync(`${output}/failure.txt`, JSON.stringify({ url: page.url(), text: await page.locator('body').innerText(), errors, requests: writes, reads, storageKeys: await page.evaluate(() => Object.keys(localStorage)) }, null, 2)); throw failure; });
    await page.getByRole('button', { name: 'Manage course content', exact: true }).click();
    const manager = page.getByRole('region', { name: 'Manage course content', exact: true });
    await manager.getByRole('button', { name: 'Add subtopic', exact: true }).click();
    await manager.getByLabel('Title *', { exact: true }).fill('Fixture algebra');
    await manager.getByRole('button', { name: 'Save subtopic', exact: true }).click();
    await manager.getByText('Subtopic saved.', { exact: false }).waitFor();
    assert.equal(db.course_subtopics[0].course_id, courseId);
    await manager.getByRole('button', { name: 'Add lesson', exact: true }).click();
    await manager.getByLabel('Title *', { exact: true }).fill('Fixture full lesson');
    await manager.locator('#course-edit-content').fill('# Full original fixture body\n\nThis paragraph must survive title edits.');
    await manager.getByRole('button', { name: 'Save lesson', exact: true }).click();
    await manager.getByText('Lesson saved.', { exact: false }).waitFor();
    await manager.getByRole('button', { name: 'Edit', exact: true }).click();
    await manager.locator('#course-edit-content').waitFor();
    assert.equal(await manager.locator('#course-edit-content').inputValue(), db.course_lectures[0].content);
    await manager.getByLabel('Title *', { exact: true }).fill('Fixture renamed lesson');
    await manager.getByRole('button', { name: 'Save lesson', exact: true }).click();
    await manager.getByText('Lesson saved.', { exact: false }).waitFor();
    assert.ok(db.course_lectures[0].content.includes('This paragraph must survive'));
    await manager.getByRole('button', { name: 'Materials & practice questions', exact: true }).click();
    await manager.getByText('Connect or create a preparation subject', { exact: true }).click();
    await manager.getByLabel('Subject to connect', { exact: true }).selectOption('fixture-subject');
    await manager.getByRole('button', { name: 'Connect subject', exact: true }).click();
    await manager.getByText('Preparation subject connected.', { exact: false }).waitFor();
    await manager.getByRole('button', { name: 'Add practice unit', exact: true }).click();
    await manager.getByLabel('Name *', { exact: true }).fill('Fixture question unit');
    await manager.getByRole('button', { name: 'Save practice unit', exact: true }).click();
    await manager.getByRole('button', { name: 'Add question', exact: true }).waitFor();
    await manager.getByRole('button', { name: 'Add question', exact: true }).click();
    await manager.locator('#course-edit-question').fill('What is 2 + 3?');
    await manager.locator('#course-edit-answer').fill('5; add the two values.');
    await manager.getByRole('button', { name: 'Save practice question', exact: true }).click();
    await manager.getByRole('alert').getByText(/Fixture save interrupted/).waitFor();
    assert.equal(await manager.locator('#course-edit-question').inputValue(), 'What is 2 + 3?');
    await manager.getByRole('button', { name: 'Save practice question', exact: true }).click();
    await manager.getByText('Practice question saved.', { exact: false }).waitFor();
    assert.equal(db.prep_questions.length, 1); assert.equal(db.prep_questions[0].unit_id, db.prep_units[0].id);
    await manager.getByRole('button', { name: 'Add material', exact: true }).click();
    await manager.getByLabel('Title *', { exact: true }).fill('Fixture text resource');
    await manager.locator('#course-edit-url').fill('# Additional teaching notes\n\nComplete resource text.');
    await manager.getByRole('button', { name: 'Save material', exact: true }).click();
    await manager.getByText('Material saved.', { exact: false }).waitFor();
    assert.equal(db.prep_materials[0].type, 'Text'); assert.ok(db.prep_materials[0].url.includes('Complete resource text.'));
    assert.equal(await page.getByRole('link', { name: /Practise Fixture practice subject/ }).count(), 1);
    await page.screenshot({ path: `${output}/desktop.png`, fullPage: true });
    for (const width of [320, 390]) {
        await page.setViewportSize({ width, height: 844 });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `No horizontal overflow at ${width}px`);
    }
    await page.screenshot({ path: `${output}/mobile.png`, fullPage: true });
    assert.deepEqual(errors, []);
    writeFileSync(`${output}/results.json`, JSON.stringify({ passed: true, actions: writes.map(({ table, method }) => ({ table, method })), screenshots: ['desktop.png', 'mobile.png'], checks: ['subtopic creation', 'lesson creation and full-text edit', 'explicit subject connection', 'practice unit creation', 'question save error, retained draft and retry', 'text material creation', 'learner practice link', '320px and 390px layout', 'no runtime errors'] }, null, 2));
    console.log('PASS real course manager browser flow with intercepted Auth/REST/API, saved content, retry and mobile layouts.');
} finally { await browser.close(); }
