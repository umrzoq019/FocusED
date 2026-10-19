// Read-only native guest verification. No accounts, fixtures, imports, or cloud writes.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { buildMasteryTables } from './lib/focused-mastery-import.mjs';
import { lessonRecallCards, parseLessonContent } from '../app/lib/lesson-reading.mjs';

const args = process.argv.slice(2);
if (args[0] !== '--run' || args.length > 3) {
    console.log('Read-only: node scripts/verify-study-queues.mjs --run http://127.0.0.1:3000');
    console.log('Production: node scripts/verify-study-queues.mjs --run https://focused-edu.vercel.app dpl_ID');
    process.exit(0);
}
const origin = args[1] || 'http://127.0.0.1:3000', deployment = args[2];
assert.ok(['http://127.0.0.1:3000', 'http://localhost:3000', 'https://focused-edu.vercel.app'].includes(origin), 'Unexpected verification target.');
const production = origin.startsWith('https:');
if (production) assert.match(deployment || '', /^dpl_[A-Za-z0-9]+$/, 'Production requires the exact promoted deployment.');
dotenv.config({ path: '.env.local', quiet: true });
const databaseURL = process.env.NEXT_PUBLIC_SUPABASE_URL;
assert.equal(new URL(databaseURL).hostname, 'ibizdudgcrimzqmhzpui.supabase.co', 'Unexpected verification database.');
const publicKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
let publicCredential = publicKey.startsWith('sb_publishable_');
try { publicCredential ||= publicKey.split('.').length === 3 && JSON.parse(Buffer.from(publicKey.split('.')[1], 'base64url').toString()).role === 'anon'; } catch { /* Do not log credentials. */ }
assert.ok(publicCredential, 'Verification requires a public anonymous credential.');
const db = createClient(databaseURL, publicKey, { auth: { persistSession: false, autoRefreshToken: false } });
const scope = { subjectId: 'focused-international-v1-subject-ielts-academic-reading', unitId: 'focused-international-v1-unit-ielts-academic-reading-reading-evidence' };
const workshop = buildMasteryTables().prep_materials.filter(row => row.unit_id === scope.unitId).sort((a, b) => a.sort_order - b.sort_order)[0];
const target = production ? 'production' : 'local', prefix = `.codex-temp/study-queues-${target}`;
const report = { origin, deployment: deployment || null, checkedAt: new Date().toISOString(), cloudWrites: 0, accountsCreated: 0, checks: [], screenshots: [], runtimeErrors: [], serverErrors: [], networkFailures: [], blockedWrites: [], deploymentChecks: [] };
mkdirSync('.codex-temp', { recursive: true });
let browser, context, page;
const normalized = value => String(value).replace(/\s+/g, ' ').trim();
const waitUntil = async (name, predicate, timeout = 15000) => {
    const started = Date.now();
    while (Date.now() - started < timeout) {
        if (await predicate()) return;
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    throw new Error(`${name} did not settle.`);
};
async function check(name, action) {
    try { await action(); report.checks.push({ name, passed: true }); console.log(`PASS ${name}`); }
    catch (error) { report.checks.push({ name, passed: false }); throw error; }
}
async function read(query) {
    const result = await query;
    assert.equal(result.error, null, 'Public curriculum read failed.');
    return result.data;
}
async function verifyDeployment(stage) {
    const response = await fetch(`${origin}/exam-prep/ielts`, { cache: 'no-store' });
    assert.equal(response.status, 200, 'Raw public app HTML is unavailable.');
    const observed = (await response.text()).match(/data-dpl-id="([^"]+)"/)?.[1] || null;
    if (deployment) assert.equal(observed, deployment, 'Public HTML belongs to another deployment.');
    report.deploymentChecks.push({ stage, observed });
}
async function screenshot(name) {
    const path = `${prefix}-${name}.png`;
    await page.screenshot({ path }); report.screenshots.push(path);
}
const modes = () => page.getByRole('group', { name: 'Unit overview', exact: true });
const queueGroup = () => page.getByRole('group', { name: 'Choose your practice', exact: true });
const queueButton = label => queueGroup().getByRole('button', { name: new RegExp(`^${label}\\s*\\d+$`) });
const navigator = () => page.getByRole('complementary', { name: 'Questions in this unit', exact: true });
const questionButtons = () => navigator().getByRole('button', { name: /^Question \d+ — / });
const questionButton = index => navigator().getByRole('button', { name: new RegExp(`^Question ${index} — `) });
const question = () => page.getByRole('article', { name: /^Question \d+$/ });
const answer = () => question().getByRole('textbox', { name: 'Your answer and working', exact: true });
const next = () => question().getByRole('button', { name: 'Next question →', exact: true });
const previous = () => question().getByRole('button', { name: '← Previous', exact: true });
async function current(index) {
    await page.getByRole('heading', { name: `Question ${index}`, exact: true }).waitFor();
}
async function assertQueue(label, count) {
    await waitUntil(`${label} count ${count}`, async () => normalized(await queueButton(label).innerText()) === `${label} ${count}`);
}
async function assertPositions(expected) {
    const labels = await questionButtons().evaluateAll(elements => elements.map(element => Number(element.getAttribute('aria-label').match(/^Question (\d+)/)[1])));
    assert.deepEqual(labels, expected, 'Filtered navigator preserves original question indices.');
}
async function mark(index, status, draft) {
    await questionButton(index).click(); await current(index);
    await answer().fill(draft);
    const compare = question().getByRole('button', { name: 'Compare with solution', exact: true });
    if (await compare.count()) await compare.click();
    await question().getByRole('button', { name: status === 'revisit' ? '↻ Revisit this question' : '✓ I understand this', exact: true }).click();
}
async function assertHeaderVisible(heading) {
    await waitUntil('Heading below the fixed header', async () => {
        const box = await heading.boundingBox();
        return box && box.y >= 80 && box.y + box.height <= 844;
    });
    const hidden = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    assert.equal(hidden, false, 'Mobile page must not overflow horizontally.');
}
async function assertEmptyHeadingFocus() {
    const heading = page.getByRole('heading', { name: 'No questions in this queue', exact: true });
    await heading.waitFor();
    await waitUntil('Empty queue heading receives keyboard focus', async () => heading.evaluate(element => element === document.activeElement));
    await waitUntil('Empty queue heading below the fixed header', async () => {
        const box = await heading.boundingBox();
        return box && box.y >= 80 && box.y + box.height <= page.viewportSize().height;
    });
}

try {
    let subject, units, bank, switchSubject, switchUnits;
    await check('Public IELTS Reading first unit and real mastery content are available', async () => {
        [subject, units, bank] = await Promise.all([
            read(db.from('prep_subjects').select('*').eq('id', scope.subjectId).single()),
            read(db.from('prep_units').select('*').eq('subject_id', scope.subjectId)),
            read(db.from('prep_questions').select('id,question,answer').eq('unit_id', scope.unitId).order('id')),
        ]);
        units.sort((a, b) => (a.ord || 0) - (b.ord || 0) || a.name.localeCompare(b.name, undefined, { numeric: true }));
        assert.equal(subject.exam_type, 'IELTS'); assert.equal(units[0].id, scope.unitId);
        assert.ok(bank.length >= 5, 'Queue checks require real questions.');
        const switchSubjectId = 'focused-international-v1-subject-ielts-academic-writing';
        [switchSubject, switchUnits] = await Promise.all([
            read(db.from('prep_subjects').select('*').eq('id', switchSubjectId).single()),
            read(db.from('prep_units').select('*').eq('subject_id', switchSubjectId)),
        ]);
        switchUnits.sort((a, b) => (a.ord || 0) - (b.ord || 0) || a.name.localeCompare(b.name, undefined, { numeric: true }));
        assert.equal(switchSubject.exam_type, 'IELTS'); assert.ok(switchUnits.length > 1, 'Unit switch check requires a real multi-unit subject.');
        const material = await read(db.from('prep_materials').select('id,title,url').eq('id', workshop.id).single());
        assert.deepEqual(material, { id: workshop.id, title: workshop.title, url: workshop.url });
        assert.ok(lessonRecallCards(parseLessonContent(material.url)).length > 0);
        report.content = { subject: subject.name, unit: units[0].name, unitCount: units.length, questions: bank.length, workshop: material.title, switchSubject: switchSubject.name, switchUnitCount: switchUnits.length };
    });
    await check('Raw public HTML matches the requested deployment before browser launch', () => verifyDeployment('before'));
    let playwright;
    try { playwright = await import('playwright'); }
    catch { playwright = createRequire('C:/Users/Talaba/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/package.json')('playwright'); }
    try { browser = await playwright.chromium.launch({ headless: true }); report.browser = 'bundled Chromium'; }
    catch { browser = await playwright.chromium.launch({ channel: 'msedge', headless: true }); report.browser = 'Microsoft Edge'; }
    context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'en-US' });
    await context.addInitScript(() => localStorage.setItem('focused_lang', 'en'));
    // A deny-only guard: reads use the real app/network and no response is mocked.
    await context.route('**/*', async route => {
        const request = route.request(), url = new URL(request.url());
        if ([new URL(origin).hostname, new URL(databaseURL).hostname].includes(url.hostname) && !['GET', 'HEAD', 'OPTIONS'].includes(request.method())) {
            report.blockedWrites.push({ method: request.method(), host: url.hostname, path: url.pathname });
            await route.abort('blockedbyclient');
        } else await route.continue();
    });
    page = await context.newPage(); page.setDefaultTimeout(45000);
    page.on('pageerror', error => report.runtimeErrors.push(`${error.name}: ${error.message.slice(0, 240)}`));
    page.on('response', response => { if ([new URL(origin).hostname, new URL(databaseURL).hostname].includes(new URL(response.url()).hostname) && response.status() >= 500) report.serverErrors.push({ path: new URL(response.url()).pathname, status: response.status() }); });
    page.on('requestfailed', request => {
        const url = new URL(request.url()), error = request.failure()?.errorText;
        if ([new URL(origin).hostname, new URL(databaseURL).hostname].includes(url.hostname) && error !== 'net::ERR_ABORTED') report.networkFailures.push({ host: url.hostname, path: url.pathname, error });
    });

    let reader;
    const recallDraft = 'Recall note: identify explicit evidence, then check the scope of the claim.';
    await check('Native Reading subject and first unit open the selected mastery lesson', async () => {
        const response = await page.goto(`${origin}/exam-prep/ielts`, { waitUntil: 'domcontentloaded' });
        assert.equal(response.status(), 200);
        if (deployment) assert.equal((await response.text()).match(/data-dpl-id="([^"]+)"/)?.[1], deployment);
        await page.getByRole('button').filter({ has: page.getByRole('heading', { name: subject.name, exact: true }) }).click();
        const unitPicker = page.getByRole('region', { name: 'Choose a unit', exact: true });
        await unitPicker.getByRole('button').filter({ hasText: units[0].name }).click();
        const lessonPicker = page.getByRole('navigation', { name: 'Choose a lesson', exact: true });
        await lessonPicker.getByRole('button').filter({ hasText: workshop.title }).click();
        reader = page.getByRole('article', { name: workshop.title, exact: true });
        await reader.waitFor();
        assert.equal(await lessonPicker.getByRole('button').filter({ hasText: workshop.title }).getAttribute('aria-current'), 'step');
        await reader.getByRole('button', { name: /Recall & practise/ }).click();
        const recall = reader.getByRole('region', { name: 'Check 1', exact: true });
        await recall.getByRole('textbox', { name: 'Your answer or working', exact: true }).fill(recallDraft);
        await recall.getByRole('button', { name: 'Compare with answer', exact: true }).click();
        await recall.getByRole('button', { name: 'Revisit', exact: true }).click();
    });
    await check('Practice and Back to study preserve the selected lesson, recall notes and review', async () => {
        await modes().getByRole('button', { name: 'Practise', exact: true }).click();
        await queueGroup().waitFor(); await current(1);
        await modes().getByRole('button', { name: 'Study', exact: true }).click();
        const recall = reader.getByRole('region', { name: 'Check 1', exact: true });
        assert.equal(await recall.getByRole('textbox', { name: 'Your answer or working', exact: true }).inputValue(), recallDraft);
        assert.equal(await recall.getByRole('button', { name: 'Revisit', exact: true }).getAttribute('aria-pressed'), 'true');
        assert.equal(await recall.getByRole('button', { name: 'Compare with answer', exact: true }).getAttribute('aria-expanded'), 'true');
        assert.equal(await reader.getByRole('group', { name: 'Study tools', exact: true }).getByRole('button', { name: /Recall & practise/ }).getAttribute('aria-pressed'), 'true');
        await modes().getByRole('button', { name: 'Practise', exact: true }).click();
        await assertQueue('All questions', bank.length); await assertQueue('To review', bank.length); await assertQueue('Revisit', 0);
        await assertPositions(bank.map((_, index) => index + 1));
    });
    const firstDraft = 'Question one: my evidence-based answer remains open while its review mark changes.';
    const thirdDraft = 'Question three: a second flagged answer with its original position.';
    await check('Review marks update all queue counts and sparse Revisit keeps original indices', async () => {
        await mark(1, 'revisit', firstDraft); await mark(3, 'revisit', thirdDraft);
        await mark(2, 'understood', 'Question two: checked and understood.');
        await assertQueue('All questions', bank.length); await assertQueue('To review', bank.length - 3); await assertQueue('Revisit', 2);
        await queueButton('Revisit').click(); await current(1); await assertPositions([1, 3]);
        assert.equal(await answer().inputValue(), firstDraft);
        assert.equal(await previous().isDisabled(), true); await next().click(); await current(3);
        assert.equal(await answer().inputValue(), thirdDraft); assert.equal(await next().isDisabled(), true);
        await previous().click(); await current(1);
        await screenshot('desktop-revisit');
    });
    await check('Leaving Revisit membership preserves the open answer and solution until navigation', async () => {
        await question().getByRole('button', { name: '✓ I understand this', exact: true }).click();
        await assertQueue('Revisit', 1); await assertPositions([3]); await current(1);
        assert.equal(await answer().inputValue(), firstDraft);
        await question().getByRole('region', { name: 'Worked answer', exact: true }).waitFor();
        assert.ok((await question().getByRole('status').innerText()).includes('Your current answer stays open.'));
        await next().click(); await current(3);
        await question().getByRole('button', { name: '✓ I understand this', exact: true }).click();
        await assertQueue('Revisit', 0); await assertPositions([]); await current(3);
        assert.equal(await answer().inputValue(), thirdDraft);
        assert.equal(await next().isDisabled(), true); assert.equal(await previous().isDisabled(), true);
    });
    await check('Empty Revisit offers recovery and preserves answers when returning to All questions', async () => {
        await queueButton('Revisit').click();
        await assertEmptyHeadingFocus();
        assert.equal(await question().count(), 0);
        await screenshot('empty-queue');
        await page.getByRole('button', { name: 'All questions', exact: true }).click(); await current(1);
        assert.equal(await answer().inputValue(), firstDraft); await assertPositions(bank.map((_, index) => index + 1));
        assert.equal(await queueButton('All questions').getAttribute('aria-pressed'), 'true');
    });
    await check('To review removes marked questions without replacing the current work', async () => {
        await queueButton('To review').click(); await current(4);
        await assertPositions(bank.map((_, index) => index + 1).slice(3));
        const draft = 'Fourth answer remains open after I mark it understood.';
        await answer().fill(draft); await question().getByRole('button', { name: 'Compare with solution', exact: true }).click();
        await question().getByRole('button', { name: '✓ I understand this', exact: true }).click();
        await assertQueue('To review', bank.length - 4); await current(4);
        assert.equal(await answer().inputValue(), draft);
        await question().getByRole('region', { name: 'Worked answer', exact: true }).waitFor();
        await assertPositions(bank.map((_, index) => index + 1).slice(4));
        await next().click(); await current(5); assert.equal(await previous().isDisabled(), true);
        await queueButton('All questions').click(); await current(1);
        await answer().fill(`${firstDraft} Revised independently.`);
        await assertQueue('To review', bank.length - 3);
        await queueButton('To review').click(); await current(1);
        assert.equal(await answer().inputValue(), `${firstDraft} Revised independently.`);
    });
    await check('Unit switcher is absent for single-unit Reading and stays within the chosen Writing subject', async () => {
        assert.equal(await page.getByRole('combobox', { name: 'Move to a unit', exact: true }).count(), units.length > 1 ? 1 : 0);
        await page.getByRole('button', { name: 'IELTS', exact: true }).click();
        await page.getByRole('button').filter({ has: page.getByRole('heading', { name: switchSubject.name, exact: true }) }).click();
        await page.getByRole('region', { name: 'Choose a unit', exact: true }).getByRole('button').filter({ hasText: switchUnits[0].name }).click();
        await page.getByRole('navigation', { name: 'Choose a lesson', exact: true }).waitFor();
        const switcher = page.getByRole('combobox', { name: 'Move to a unit', exact: true });
        const options = await switcher.locator('option').evaluateAll(elements => elements.map(element => ({ value: element.value, label: element.textContent })));
        assert.deepEqual(options, switchUnits.map((unit, index) => ({ value: unit.id, label: `${index + 1}. ${unit.name}` })));
        await switcher.selectOption(switchUnits[1].id);
        await page.getByRole('heading', { level: 1, name: switchUnits[1].name, exact: true }).waitFor();
        await page.getByRole('navigation', { name: 'Choose a lesson', exact: true }).waitFor();
        assert.equal(await modes().getByRole('button', { name: 'Study', exact: true }).getAttribute('aria-pressed'), 'true');
        await waitUntil('Chosen unit URL', async () => new URL(page.url()).searchParams.get('unit') === switchUnits[1].id);
        assert.equal(new URL(page.url()).searchParams.get('subject'), switchSubject.id);
        await switcher.selectOption(switchUnits[0].id);
        await page.getByRole('heading', { level: 1, name: switchUnits[0].name, exact: true }).waitFor();
        await page.getByRole('button', { name: 'IELTS', exact: true }).click();
        await page.getByRole('button').filter({ has: page.getByRole('heading', { name: subject.name, exact: true }) }).click();
        await page.getByRole('region', { name: 'Choose a unit', exact: true }).getByRole('button').filter({ hasText: units[0].name }).click();
        await page.getByRole('heading', { level: 1, name: units[0].name, exact: true }).waitFor();
        await page.getByRole('navigation', { name: 'Choose a lesson', exact: true }).getByRole('button').filter({ hasText: workshop.title }).waitFor();
    });
    await check('Mobile mastery heading and practice navigation remain visible without horizontal overflow', async () => {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.getByRole('navigation', { name: 'Choose a lesson', exact: true }).getByRole('button').filter({ hasText: workshop.title }).click();
        const heading = page.getByRole('heading', { name: workshop.title, exact: true });
        await assertHeaderVisible(heading);
        reader = page.getByRole('article', { name: workshop.title, exact: true });
        await reader.getByRole('button', { name: /Recall & practise/ }).click();
        await reader.getByRole('textbox', { name: 'Your answer or working', exact: true }).fill('Mobile recall notes before practising.');
        await screenshot('mobile-study');
        await modes().getByRole('button', { name: 'Practise', exact: true }).click(); await current(1);
        await assertHeaderVisible(page.getByRole('heading', { name: 'Question 1', exact: true }));
        await queueButton('Revisit').click();
        await assertEmptyHeadingFocus();
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
        await page.getByRole('button', { name: 'Back to study materials', exact: true }).click();
        await assertHeaderVisible(heading);
        assert.equal(await reader.getByRole('textbox', { name: 'Your answer or working', exact: true }).inputValue(), 'Mobile recall notes before practising.');
        await modes().getByRole('button', { name: 'Practise', exact: true }).click();
        await page.getByRole('button', { name: 'All questions', exact: true }).click(); await current(1);
        await assertHeaderVisible(page.getByRole('heading', { name: 'Question 1', exact: true }));
        await screenshot('mobile-practice');
    });
    await check('Browser stayed read-only and reported no runtime, server or network failures', async () => {
        assert.deepEqual(report.blockedWrites, []); assert.deepEqual(report.runtimeErrors, []);
        assert.deepEqual(report.serverErrors, []); assert.deepEqual(report.networkFailures, []);
    });
    await check('Raw public HTML still matches the requested deployment after verification', () => verifyDeployment('after'));
    console.log(JSON.stringify({ origin, deployment: deployment || null, passed: report.checks.length, cloudWrites: 0, accountsCreated: 0, report: `${prefix}-results.json` }));
} catch (error) {
    report.failure = error.message; console.error(error.message); process.exitCode = 1;
    if (page) {
        try { await screenshot('failure'); report.pageText = (await page.locator('body').innerText()).slice(0, 6000); }
        catch { /* Preserve the original failure when diagnostics are unavailable. */ }
    }
} finally {
    try { await context?.close(); } finally {
        try { await browser?.close(); } finally { writeFileSync(`${prefix}-results.json`, JSON.stringify(report, null, 2)); }
    }
}
