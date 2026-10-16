import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { createRequire } from 'node:module';
import { randomBytes, randomUUID, createHash } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync, unlinkSync } from 'node:fs';
import assert from 'node:assert/strict';

if (!process.argv.includes('--run')) throw new Error('Use --run only after the exclusive browser slot is granted.');
dotenv.config({ path: '.env.local', quiet: true });
const originIndex = process.argv.indexOf('--origin');
const base = (originIndex >= 0 ? process.argv[originIndex + 1] : process.env.FOCUSED_UI_BASE) || 'http://127.0.0.1:3000';
if (!['http://127.0.0.1:3000', 'https://focused-edu.vercel.app'].includes(base)) throw new Error('Unexpected UI verification target.');
const deploymentIndex = process.argv.indexOf('--deployment');
const expectedDeployment = deploymentIndex >= 0 ? process.argv[deploymentIndex + 1] : null;
if (base === 'https://focused-edu.vercel.app' && !/^dpl_[A-Za-z0-9]+$/.test(expectedDeployment || '')) throw new Error('Production verification requires --deployment with the exact promoted deployment.');
const initialResponse = await fetch(base + '/classes', { cache: 'no-store' });
if (!initialResponse.ok) throw new Error('Initial app HTML could not be loaded.');
const initialHtml = await initialResponse.text();
const observedDeployment = initialHtml.match(/data-dpl-id="([^"]+)"/)?.[1] || null;
if (expectedDeployment && observedDeployment !== expectedDeployment) throw new Error('The public alias does not match the expected deployment.');
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
if (new URL(url).hostname !== 'ibizdudgcrimzqmhzpui.supabase.co') throw new Error('Unexpected verification database.');
const ledgerPath = '.codex-temp/learning-ui-qa-ledger.json', reportPath = '.codex-temp/learning-ui-smoke-results.json';
if (existsSync(ledgerPath)) throw new Error('An earlier UI fixture ledger needs cleanup first.');
mkdirSync('.codex-temp', { recursive: true });
const admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
const suffix = Date.now().toString(36) + randomBytes(2).toString('hex');
const accounts = [], results = [], runtimeErrors = [], httpErrors = [], mutations = [], requests = [];
const fixture = { classId: null, groupId: null, courseId: '555ab8da-f8fd-8fcc-8372-78d899aa537d', className: 'Disposable UI class ' + suffix, renamedClass: 'Verified UI class ' + suffix };
const must = async (query, label) => { const result = await query; if (result.error) throw new Error(label + ' failed (' + (result.error.code || result.error.status || 'service error') + ').'); return result.data; };
const check = (label, passed = true) => { results.push({ label, passed: Boolean(passed) }); if (!passed) throw new Error(label + ' failed.'); console.log('PASS ' + label); };
const ledger = () => writeFileSync(ledgerPath, JSON.stringify({ kind: 'focused-learning-ui', project: 'ibizdudgcrimzqmhzpui', suffix, fixture, accounts: accounts.map(({ client, session, ...row }) => row) }, null, 2), { mode: 0o600 });
const snapshot = async () => {
    const rows = await must(admin.from('users').select('id,auth_user_id,username,email,role,admin_permissions,disabled_at').order('id'), 'Original profiles');
    return createHash('sha256').update(JSON.stringify(rows.filter(row => !/^focused\.qa\./i.test(row.email || '')))).digest('hex');
};
const originalBefore = await snapshot();
let browser, context, page, failure = null, cleanupFailure = null;
const require = createRequire('C:/Users/Talaba/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/package.json');
const { chromium } = require('playwright');
const open = async (account, path) => {
    await context?.close();
    context = await browser.newContext({ viewport: { width: 1365, height: 950 } });
    await context.addInitScript(({ key, session }) => { localStorage.setItem(key, JSON.stringify(session)); localStorage.setItem('focused_lang', 'en'); }, { key: 'sb-ibizdudgcrimzqmhzpui-auth-token', session: account.session });
    page = await context.newPage(); page.setDefaultTimeout(60000);
    page.on('pageerror', error => runtimeErrors.push(error.name + ': ' + error.message.slice(0, 160)));
    const pending = new Map();
    page.on('request', request => { if (/\/rest\/v1\/|\/auth\/v1\/|\/api\//.test(request.url())) requests.push({ method: request.method(), path: new URL(request.url()).pathname, at: new Date().toISOString() }); if (['POST', 'PATCH', 'DELETE'].includes(request.method()) && /\/rest\/v1\/(messages|rpc\/manage_classroom)|\/api\/classroom-controls|\/storage\/v1\/object\/attachments/.test(request.url())) pending.set(request, Date.now()); });
    page.on('response', response => { const request = response.request(); if (pending.has(request)) mutations.push({ endpoint: new URL(response.url()).pathname, method: request.method(), status: response.status(), milliseconds: Date.now() - pending.get(request) }); if (response.status() >= 500 && /\/api\//.test(response.url())) httpErrors.push({ path: new URL(response.url()).pathname, status: response.status() }); });
    await page.goto(base + path, { waitUntil: 'domcontentloaded' });
    return page;
};
const settings = async () => { await page.getByRole('button', { name: 'Settings', exact: true }).click(); await page.getByRole('heading', { name: 'Classroom settings', exact: true }).waitFor(); };
const waitFor = async (label, read, predicate, timeout = 60000) => { const started = Date.now(); while (Date.now() - started < timeout) { const value = await read(); if (predicate(value)) return value; await new Promise(done => setTimeout(done, 300)); } throw new Error(label + ' timed out.'); };

try {
    for (const [name, role] of [['owner', 'teacher'], ['appointed', 'student'], ['learner', 'student']]) {
        const email = 'focused.qa.' + role + '.ui' + suffix + '.' + name + '@example.com', password = 'FocusQA9!' + randomBytes(24).toString('base64url'), token = randomUUID();
        const account = { name, role, email, token, authUserId: null, profileId: null, username: 'qu_' + suffix.slice(-12) + '_' + name[0] };
        accounts.push(account); ledger();
        await must(admin.from('auth_account_links').insert({ token, email, approved_role: role }), 'UI fixture handoff');
        const created = await must(admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { first_name: 'UI', surname: name === 'owner' ? 'Owner' : name === 'appointed' ? 'Appointed' : 'Learner', username: account.username, account_link_token: token } }), 'UI fixture native account');
        account.authUserId = created.user.id; ledger();
        const profile = await must(admin.from('users').select('id,email,auth_user_id,role').eq('auth_user_id', created.user.id).single(), 'UI fixture identity');
        if (profile.email !== email || profile.role !== role) throw new Error('UI fixture identity guard failed.');
        account.profileId = profile.id; ledger();
        account.client = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
        const signed = await must(account.client.auth.signInWithPassword({ email, password }), 'UI fixture session'); account.session = signed.session;
    }
    const [owner, appointed, learner] = accounts;
    browser = await chromium.launch({ channel: 'msedge', headless: true });
    await open(owner, '/classes'); await page.getByRole('heading', { name: 'My classes', exact: true }).waitFor();
    await page.getByRole('button', { name: /Create class/ }).first().click();
    const dialog = page.getByRole('dialog'); await dialog.locator('#class-name').fill(fixture.className); await dialog.locator('#class-new-subject').fill('Disposable mathematics'); await dialog.locator('button[type="submit"]').click();
    await page.waitForURL('**/classroom/*'); fixture.classId = new URL(page.url()).pathname.split('/').at(-1); ledger();
    const createdClass = await must(admin.from('classes').select('id,teacher_id,group_chat_id,code').eq('id', fixture.classId).single(), 'Created UI classroom');
    if (createdClass.teacher_id !== owner.profileId) throw new Error('Created classroom owner guard failed.'); fixture.groupId = createdClass.group_chat_id; ledger();
    await settings(); check('Owner can open classroom settings without a public student picker', await page.locator('#classroom-member-username').isVisible() && await page.locator('#classroom-member-role option').count() === 2);
    await page.locator('#classroom-settings-name').fill(fixture.renamedClass); await page.getByRole('button', { name: 'Save classroom details', exact: true }).click(); await page.getByText('Classroom details saved.', { exact: true }).waitFor(); check('Owner can rename their classroom');
    for (const [person, role] of [[appointed, 'teacher'], [learner, 'student']]) {
        await page.locator('#classroom-member-username').fill(person.username); await page.locator('#classroom-member-role').selectOption(role); await page.getByRole('button', { name: 'Add to classroom', exact: true }).click(); await page.getByText(new RegExp('is now a ' + role)).waitFor();
    }
    check('Owner appoints classroom teachers and students using exact usernames');
    await page.getByText('UI Learner', { exact: true }).waitFor();
    await page.getByText('2 teaching · 1 students', { exact: true }).waitFor();
    await page.reload({ waitUntil: 'domcontentloaded' }); await settings();
    await page.getByText('UI Learner', { exact: true }).waitFor();
    await page.getByText('2 teaching · 1 students', { exact: true }).waitFor();
    check('The owner roster updates its student count and persists after a refresh');
    await page.screenshot({ path: '.codex-temp/focused-ui-classroom-settings.png', fullPage: true });
    await open(appointed, '/classroom/' + fixture.classId); await page.getByRole('button', { name: '+ New Summative', exact: true }).waitFor();
    await settings(); check('A globally student account appointed as classroom teacher gets teaching settings', await page.getByRole('button', { name: 'Save classroom details', exact: true }).isVisible());
    check('Appointed teachers cannot delete the owner’s classroom', await page.getByRole('button', { name: 'Delete classroom', exact: true }).count() === 0);
    await page.getByRole('button', { name: 'Overview', exact: true }).click(); await page.getByRole('button', { name: '+ New Summative', exact: true }).click();
    await page.getByPlaceholder('e.g. Unit 1 Test').fill('Disposable appointed-teacher assessment'); await page.getByRole('button', { name: 'Create Summative', exact: true }).click();
    await page.getByRole('link', { name: /Disposable appointed-teacher assessment/ }).waitFor(); check('Appointed classroom teacher can create a real assessment');
    await open(learner, '/classroom/' + fixture.classId); await settings(); check('Students see leave controls without owner deletion controls', await page.getByRole('button', { name: 'Leave classroom', exact: true }).isVisible() && await page.getByRole('button', { name: 'Delete classroom', exact: true }).count() === 0);
    await page.getByRole('button', { name: 'Leave classroom', exact: true }).click(); await page.getByRole('button', { name: 'Confirm leave', exact: true }).click(); await page.waitForURL('**/classes?notice=classroom-left'); await page.getByText('You left the classroom. Your access to its private community has ended.', { exact: true }).waitFor(); check('A student can leave and receives a clear notice');
    await page.getByRole('button', { name: 'Join class', exact: true }).first().click(); await page.locator('#class-join-code').fill(createdClass.code); await page.getByRole('dialog').locator('button[type="submit"]').click(); await page.waitForURL('**/classroom/' + fixture.classId);
    const membership = await must(admin.from('class_students').select('user_id').eq('class_id', fixture.classId).eq('user_id', learner.profileId), 'Code membership');
    const teaching = await must(admin.from('class_teachers').select('user_id').eq('class_id', fixture.classId).eq('user_id', learner.profileId), 'Code role'); check('Joining by code gives student membership', membership.length === 1 && teaching.length === 0);
    await page.goto(base + '/flashcards', { waitUntil: 'domcontentloaded' }); await page.getByRole('heading', { name: 'Flashcards', exact: true }).waitFor(); await page.getByText('Enroll in a course to unlock its topic decks.', { exact: false }).waitFor();
    await page.getByText('Loading your deck…', { exact: true }).waitFor({ state: 'hidden' });
    check('Unenrolled flashcard interface offers only available and personal decks', await page.locator('#flashcard-course option').count() === 2);
    await page.getByRole('button', { name: '+ New Card', exact: true }).click(); await page.locator('#flashcard-front').fill('Disposable personal UI prompt'); await page.locator('#flashcard-back').fill('Disposable personal UI answer'); await page.getByRole('button', { name: 'Add Card', exact: true }).click(); await page.locator('.flashcard-front').getByText('Disposable personal UI prompt', { exact: false }).waitFor(); check('An unenrolled member can still create and study private cards');
    await page.goto(base + '/courses?course=' + fixture.courseId, { waitUntil: 'domcontentloaded' }); await page.getByRole('button', { name: 'Enroll in course', exact: true }).waitFor(); await page.getByRole('button', { name: 'Enroll in course', exact: true }).click();
    await waitFor('UI course enrollment', () => must(admin.from('user_courses').select('course_id').eq('user_id', learner.profileId).eq('course_id', fixture.courseId), 'UI enrollment confirmation'), rows => rows.length === 1);
    await page.getByText('Your course', { exact: true }).waitFor();
    await page.goto(base + '/flashcards', { waitUntil: 'domcontentloaded' }); await page.locator('#flashcard-course option[value="' + fixture.courseId + '"]').waitFor({ state: 'attached' }); await page.locator('#flashcard-course').selectOption(fixture.courseId);
    const topic = await page.locator('#flashcard-unit option').nth(1).getAttribute('value'); await page.locator('#flashcard-unit').selectOption(topic); await page.locator('.flashcard-front').waitFor();
    check('Enrolled flashcards support actual course and topic selection', await page.locator('#flashcard-course').inputValue() === fixture.courseId && await page.locator('#flashcard-unit').inputValue() === topic && !(await page.locator('.flashcard-front').innerText()).includes('Disposable personal UI prompt'));
    await page.screenshot({ path: '.codex-temp/focused-ui-flashcards.png', fullPage: true });
    await page.goto(base + '/messages', { waitUntil: 'domcontentloaded' }); await page.getByRole('heading', { name: 'Messages', exact: true }).waitFor(); await page.getByRole('button', { name: 'Start a new conversation', exact: true }).click();
    await page.getByLabel('Exact username').waitFor(); check('New chat offers manual username entry and no global student list', await page.getByRole('button', { name: new RegExp(appointed.username) }).count() === 0);
    await page.getByLabel('Exact username').fill(owner.username); await page.getByRole('button', { name: 'Find', exact: true }).click(); await page.getByRole('button', { name: new RegExp('@' + owner.username) }).click();
    const message = 'Disposable UI attachment ' + suffix; await page.getByPlaceholder('Type a message...').fill(message);
    await page.getByLabel('Attach a file', { exact: true }).setInputFiles({ name: 'FocusED-UI-QA.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\nDisposable UI QA\n%%EOF\n') });
    await page.getByRole('button', { name: 'Send', exact: true }).click();
    await waitFor('UI attachment message', () => must(admin.from('messages').select('id,attachments').eq('from_id', learner.profileId).eq('to_id', owner.profileId).eq('text', message), 'UI message confirmation'), rows => rows.length === 1 && rows[0].attachments?.length === 1);
    await page.locator('.chat-bubble').getByText(message, { exact: false }).waitFor(); check('A direct-message file selected in the browser is sent with its message');
    await page.reload({ waitUntil: 'domcontentloaded' }); await page.locator('.msg-sidebar').getByRole('button', { name: /UI Owner/ }).waitFor(); check('Outgoing-only conversations retain the recipient’s name after a reload');
    await page.locator('.msg-sidebar').getByRole('button', { name: /UI Owner/ }).click(); await page.locator('.chat-bubble').getByText(message, { exact: false }).waitFor();
    await page.screenshot({ path: '.codex-temp/focused-ui-messaging.png', fullPage: true });
    page.once('dialog', dialog => dialog.accept()); await page.getByRole('button', { name: 'Remove conversation', exact: true }).click(); await page.getByRole('heading', { name: 'Select a conversation', exact: true }).waitFor();
    const hiddenResponse = page.waitForResponse(response => new URL(response.url()).pathname === '/api/conversations' && response.request().method() === 'GET' && response.ok());
    await page.reload({ waitUntil: 'domcontentloaded' }); await page.getByRole('heading', { name: 'Messages', exact: true }).waitFor();
    const persistedPreferences = await (await hiddenResponse).json(); assert.equal(persistedPreferences.hidden.some(row => row.conversation_id === owner.profileId), true);
    await waitFor('Hidden UI conversation', async () => page.locator('.msg-sidebar').getByRole('button', { name: /UI Owner/ }).count(), count => count === 0);
    const retained = await must(owner.client.from('messages').select('id').eq('from_id', learner.profileId).eq('to_id', owner.profileId), 'Recipient history after UI removal'); check('Removing a chat persists privately and preserves recipient history', retained.length === 1);
    await open(owner, '/classroom/' + fixture.classId); await settings(); await page.getByRole('button', { name: 'Delete classroom', exact: true }).click();
    check('Classroom deletion explains its effect and requires typed confirmation', await page.getByRole('button', { name: 'Delete for everyone', exact: true }).isDisabled());
    await page.locator('#classroom-delete-confirmation').fill('DELETE'); await page.getByRole('button', { name: 'Delete for everyone', exact: true }).click(); await page.waitForURL('**/classes?notice=classroom-deleted'); await page.getByText('The classroom was deleted for everyone, including its assessments and private community.', { exact: true }).waitFor();
    const remaining = await must(admin.from('classes').select('id').eq('id', fixture.classId), 'Deleted classroom'); const remainingAssessments = await must(admin.from('summatives').select('id').eq('class_id', fixture.classId), 'Deleted assessments');
    check('Owner deletion removes the classroom and its assessment for every member', remaining.length === 0 && remainingAssessments.length === 0);
    check('No browser runtime or server failures occurred', runtimeErrors.length === 0 && httpErrors.length === 0);
} catch (error) {
    failure = error.message;
    try { await page?.screenshot({ path: '.codex-temp/focused-ui-failure.png', fullPage: true }); } catch {}
} finally {
    await context?.close(); await browser?.close();
    try {
        const ids = new Set(accounts.map(account => account.profileId).filter(Boolean));
        for (const account of accounts) {
            if (!/^focused\.qa\.(student|teacher)\.ui[a-z0-9]+\.(owner|appointed|learner)@example\.com$/.test(account.email)) throw new Error('UI fixture cleanup email guard failed.');
            if (!account.authUserId) { await must(admin.from('auth_account_links').delete().eq('token', account.token).eq('email', account.email), 'Unused handoff cleanup'); continue; }
            const profile = await must(admin.from('users').select('id,email,auth_user_id').eq('auth_user_id', account.authUserId).single(), 'UI cleanup identity');
            if (profile.id !== account.profileId || profile.email !== account.email) throw new Error('UI fixture cleanup identity guard failed.');
        }
        if (accounts[0]?.profileId) {
            const owned = await must(admin.from('classes').select('id,name,teacher_id').eq('teacher_id', accounts[0].profileId), 'UI owned classroom cleanup');
            for (const classroom of owned) {
                if (![fixture.className, fixture.renamedClass].includes(classroom.name)) throw new Error('Unexpected owned classroom prevents cleanup.');
                const students = await must(admin.from('class_students').select('user_id').eq('class_id', classroom.id), 'UI classroom student guard');
                const teachers = await must(admin.from('class_teachers').select('user_id').eq('class_id', classroom.id), 'UI classroom teacher guard');
                if ([...students, ...teachers].some(member => !ids.has(member.user_id))) throw new Error('Non-fixture classroom member prevents cleanup.');
                await must(accounts[0].client.rpc('manage_classroom', { target_class: classroom.id, requested_action: 'delete', details: { confirmation: 'DELETE' } }), 'Owned classroom cleanup');
            }
        }
        for (const account of accounts.filter(account => account.profileId)) {
            const messages = await must(admin.from('messages').select('id,from_id,to_id,is_group').or('from_id.eq.' + account.profileId + ',to_id.eq.' + account.profileId), 'UI message cleanup guard');
            if (messages.some(message => message.is_group || !ids.has(message.from_id) || !ids.has(message.to_id))) throw new Error('Non-fixture conversation prevents cleanup.');
            for (const message of messages) await must(admin.from('messages').delete().eq('id', message.id), 'UI message cleanup');
            const removeFolder = async (prefix, depth = 0) => {
                if (!prefix.startsWith(account.profileId + '/') && prefix !== account.profileId || depth > 5) throw new Error('Owned attachment folder guard failed.');
                const rows = await must(admin.storage.from('attachments').list(prefix, { limit: 100 }), 'UI attachment listing');
                for (const row of rows || []) {
                    if (!row.name || row.name.includes('/') || row.name.includes('\\') || row.name === '..') throw new Error('Owned attachment path guard failed.');
                    const target = prefix + '/' + row.name;
                    if (row.id) await must(admin.storage.from('attachments').remove([target]), 'UI owned attachment cleanup');
                    else await removeFolder(target, depth + 1);
                }
            };
            await removeFolder(account.profileId);
            for (const table of ['conversation_preferences', 'flashcard_progress', 'user_courses', 'study_sessions', 'user_credits']) await must(admin.from(table).delete().eq('user_id', account.profileId), 'UI owned ' + table + ' cleanup');
            await must(admin.from('prep_flashcards').delete().eq('user_id', account.profileId), 'UI personal card cleanup');
            await account.client?.auth.signOut({ scope: 'local' });
            await must(admin.from('users').delete().eq('id', account.profileId).eq('auth_user_id', account.authUserId), 'UI profile cleanup');
            await must(admin.auth.admin.deleteUser(account.authUserId), 'UI native account cleanup');
            await must(admin.from('auth_account_links').delete().eq('token', account.token).eq('email', account.email), 'UI handoff cleanup');
        }
        if (existsSync(ledgerPath)) unlinkSync(ledgerPath);
    } catch (error) { cleanupFailure = error.message; }
    const originalsPreserved = originalBefore === await snapshot();
    const report = { at: new Date().toISOString(), target: base, observedDeployment, expectedDeployment, passed: !failure && !cleanupFailure && originalsPreserved, results, mutations, requests, runtimeErrors, httpErrors, originalsPreserved, cleanupComplete: !cleanupFailure, failure, cleanupFailure };
    writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ passed: report.passed, checks: results.length, originalsPreserved, cleanupComplete: !cleanupFailure, failure, cleanupFailure, reportPath }));
    if (!report.passed) process.exitCode = 1;
}
