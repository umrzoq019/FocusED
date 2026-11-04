// Read-only browser → published bank → practice/review verification. No account,
// provider request, content mutation, or learner result is written to the cloud.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { loadSatModule, SAT_CALCULATOR_URL } from '../app/lib/sat-module.mjs';
import { prepHref } from '../app/lib/prep-navigation.mjs';
import { IELTS_LISTENING_SETS } from '../content/ielts-listening-practice.mjs';

const [mode, origin] = process.argv.slice(2);
const environment = origin === 'http://127.0.0.1:3000' ? 'local' : origin === 'https://focused-edu.vercel.app' ? 'production' : /^https:\/\/edumark-[a-z0-9]+-focus-ed\.vercel\.app$/.test(origin || '') ? 'staged' : null;
if (mode !== '--run-app-ready' || !environment) {
    console.log('After app-ready: node scripts/verify-exam-environments.mjs --run-app-ready http://127.0.0.1:3000'); process.exit(0);
}
const remote = environment !== 'local', expected = process.env.FOCUSED_EXPECTED_DEPLOYMENT;
if (remote) assert.match(expected || '', /^dpl_[A-Za-z0-9]+$/);
dotenv.config({ path: process.env.FOCUSED_ENV_FILE || '.env.local', quiet: true });
assert.equal(new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname, 'ibizdudgcrimzqmhzpui.supabase.co');
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
const prefix = '.codex-temp/exam-environment-' + environment;
mkdirSync('.codex-temp', { recursive: true });
const report = { origin, environment, checkedAt: new Date().toISOString(), checks: [], errors: [], serverErrors: [], blockedWrites: [], providerCalls: 0, cloudMutations: 0 };
let browser, context, page, publishedSat;
const check = async (name, action) => { try { await action(); report.checks.push({ name, passed: true }); console.log('PASS ' + name); } catch (error) { report.checks.push({ name, passed: false, error: error.message.slice(0, 300) }); throw error; } };
const screenshot = async label => { const file = prefix + '-' + label + '.png'; await page.screenshot({ path: file }); };
try {
    const html = await fetch(origin + '/exam-prep/sat', { cache: 'no-store', redirect: 'manual', signal: AbortSignal.timeout(30000) });
    assert.equal(html.status, 200, 'The target must return a direct public 200 before browser QA; redirects or deployment protection are not bypassed.');
    report.deployment = (await html.text()).match(/data-dpl-id="([^"]+)"/)?.[1] || null;
    if (remote) assert.equal(report.deployment, expected);
    let playwright; try { playwright = await import('playwright'); } catch { playwright = createRequire('C:/Users/Talaba/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/package.json')('playwright'); }
    browser = await playwright.chromium.launch({ channel: 'msedge', headless: true });
    context = await browser.newContext({ viewport: { width: 1366, height: 900 }, locale: 'en-US' });
    await context.addInitScript(() => localStorage.setItem('focused_lang', 'en'));
    await context.route('**/*', async route => { const req = route.request(); if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method())) { report.blockedWrites.push(new URL(req.url()).pathname); await route.abort(); } else await route.continue(); });
    page = await context.newPage(); page.setDefaultTimeout(30000);
    page.on('pageerror', error => report.errors.push(error.message));
    page.on('response', response => { if (response.status() >= 500) report.serverErrors.push({ path: new URL(response.url()).pathname, status: response.status() }); });
    const sat = () => page.getByRole('region', { name: 'SAT module practice', exact: true });
    const tools = type => page.locator(`[data-practice-tools="${type}"]`);
    const seconds = value => value.split(':').reduce((total, part) => total * 60 + Number(part), 0);
    await check('Published SAT modules contain 27 Reading/Writing and 22 Math questions in the existing domains', async () => {
        const [reading, math] = await Promise.all([loadSatModule(db, 'reading-writing'), loadSatModule(db, 'math')]);
        assert.equal(reading.length, 27); assert.equal(math.length, 22); assert.ok(math.some(row => row.format === 'numeric'));
        publishedSat = { reading, math };
        report.satInventory = { readingWriting: reading.length, math: math.length, numeric: math.filter(row => row.format === 'numeric').length };
    });
    await check('SAT practice stays discoverable on a selected topic and preserves a running attempt when collapsed', async () => {
        const first = publishedSat.reading[0];
        const topicHref = prepHref('sat', 'focused-international-v1-subject-' + first.subjectKey, first.unitId, 'study');
        await page.goto(origin + topicHref, { waitUntil: 'domcontentloaded' });
        await page.getByRole('combobox', { name: 'Move to a unit', exact: true }).waitFor();
        await tools('sat').getByRole('heading', { name: 'SAT module practice', exact: true }).waitFor();
        assert.equal(await tools('sat').isVisible(), true);
        await tools('sat').getByRole('button', { name: 'Open SAT practice', exact: true }).click();
        await sat().getByRole('button', { name: 'Start 32-minute module', exact: true }).click();
        await sat().getByRole('heading', { name: 'Question 1 of 27', exact: true }).waitFor();
        assert.equal(await sat().getByLabel('Module questions').getByRole('button').count(), 27);
        assert.match(await sat().getByLabel('Time remaining', { exact: true }).innerText(), /^(?:32:00|31:\d\d)$/);
        await sat().getByRole('radio').first().check(); await sat().getByRole('button', { name: 'Mark for review', exact: true }).click();
        const passage = sat().locator('div[tabindex="0"]').first();
        await passage.evaluate(node => { const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT); let text; while ((text = walker.nextNode()) && text.textContent.trim().length < 10) {} if (!text) throw Error('No selectable question text'); const range = document.createRange(); range.setStart(text, 0); range.setEnd(text, Math.min(40, text.textContent.length)); const selected = window.getSelection(); selected.removeAllRanges(); selected.addRange(range); node.dispatchEvent(new MouseEvent('mouseup', { bubbles: true })); });
        await sat().getByRole('button', { name: 'Highlight selection', exact: true }).click(); assert.equal(await passage.locator('mark').count(), 1);
        const timeBeforeHide = await sat().getByLabel('Time remaining', { exact: true }).innerText();
        await tools('sat').getByRole('button', { name: 'Hide practice', exact: true }).click();
        assert.equal(await page.locator('section[aria-label="SAT module practice"]').isVisible(), false);
        await tools('sat').getByRole('button', { name: 'Open SAT practice', exact: true }).click();
        assert.equal(await sat().getByRole('radio').first().isChecked(), true);
        assert.equal(await sat().getByRole('button', { name: 'Marked for review', exact: true }).getAttribute('aria-pressed'), 'true');
        assert.equal(await passage.locator('mark').count(), 1);
        assert.ok(seconds(await sat().getByLabel('Time remaining', { exact: true }).innerText()) <= seconds(timeBeforeHide), 'Hiding practice never extends the module timer');
        await sat().getByRole('button', { name: 'Next question', exact: true }).click(); await sat().getByRole('button', { name: /^Question 1, answered, marked for review$/, exact: true }).click();
        assert.equal(await sat().getByRole('radio').first().isChecked(), true);
        assert.equal(await passage.locator('mark').count(), 1);
        await sat().getByRole('button', { name: 'Clear highlight', exact: true }).click();
        await passage.locator('mark').waitFor({ state: 'detached' });
        const tableIndex = publishedSat.reading.findIndex(question => question.prompt.includes('| Garden |'));
        assert.ok(tableIndex >= 0, 'The reviewed quantitative-evidence item is present');
        await sat().getByLabel('Module questions').getByRole('button').nth(tableIndex).click();
        const evidence = sat().getByRole('table', { name: 'Question data', exact: true });
        await evidence.waitFor(); assert.match(await evidence.innerText(), /East\s+6\s+12/);
        await sat().getByRole('button', { name: /^Question 1, answered, marked for review$/, exact: true }).click();
        await sat().getByRole('button', { name: 'Review and submit', exact: true }).click();
        await sat().getByRole('region', { name: 'Confirm module submission', exact: true }).getByRole('button', { name: 'Submit module', exact: true }).click();
        await sat().getByText(/Raw practice marks, not a scaled SAT score/).waitFor(); assert.equal(await sat().getByRole('radio').first().isDisabled(), true);
        const expectedCorrect = publishedSat.reading[0].correct === 'A' ? 1 : 0;
        await sat().getByRole('heading', { name: `${expectedCorrect} / 27 correct`, exact: true }).waitFor();
        await screenshot('sat-review');
    });
    await check('SAT Math has the official external testing calculator, numeric responses and mobile containment', async () => {
        await sat().getByRole('button', { name: 'Math', exact: true }).click();
        assert.equal(await sat().getByRole('link', { name: 'Open the official Desmos SAT calculator ↗', exact: true }).getAttribute('href'), SAT_CALCULATOR_URL);
        await sat().getByRole('button', { name: 'Start 35-minute module', exact: true }).click();
        const numeric = publishedSat.math.findIndex(row => row.format === 'numeric');
        await sat().getByLabel('Module questions').getByRole('button').nth(numeric).click();
        await sat().getByRole('textbox', { name: 'Your numeric answer', exact: true }).fill('1/2');
        const before = await sat().getByLabel('Time remaining', { exact: true }).innerText();
        await sat().getByRole('button', { name: 'Reading and Writing', exact: true }).click();
        await sat().getByText(/Raw practice marks, not a scaled SAT score/).waitFor();
        await sat().getByRole('button', { name: 'Math', exact: true }).click();
        const restored = sat().getByRole('textbox', { name: 'Your numeric answer', exact: true });
        await restored.waitFor(); assert.equal(await restored.inputValue(), '1/2');
        const after = await sat().getByLabel('Time remaining', { exact: true }).innerText();
        assert.ok(seconds(after) <= seconds(before), 'Switching sections preserves the guest attempt without extending its timer');
        await page.setViewportSize({ width: 390, height: 844 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); await screenshot('sat-mobile');
    });
    await check('IELTS Task 1 lessons render original charts with exact-value tables', async () => {
        await page.setViewportSize({ width: 1366, height: 900 });
        await page.goto(origin + '/exam-prep/ielts?subject=focused-international-v1-subject-ielts-academic-writing&unit=focused-international-v1-unit-ielts-academic-writing-task-one-data&view=study', { waitUntil: 'domcontentloaded' });
        const lessons = page.getByRole('navigation', { name: 'Choose a lesson', exact: true });
        await lessons.getByRole('button').filter({ hasText: 'Task 1 visual workshop: read, compare and report a bar chart' }).click();
        // Guided reading deliberately mounts only the selected part. The chart
        // inventory check opens the complete lesson rather than assuming its
        // diagram is in the first authored part.
        await page.getByRole('group', { name: 'Study tools', exact: true }).getByRole('button', { name: 'Full lesson', exact: true }).click();
        await page.getByRole('img', { name: /How students travelled to a fictional college/ }).waitFor();
        assert.ok(await page.getByRole('table').count() >= 1); assert.ok((await page.getByRole('table').first().innerText()).includes('48'));
        await screenshot('ielts-task-one');
    });
    await check('IELTS Listening opens directly from a Writing lesson and retains answers/audio across collapse and topic changes', async () => {
        const lessonUrl = page.url();
        assert.equal(await tools('ielts').isVisible(), true);
        await tools('ielts').getByRole('button', { name: 'Open listening practice', exact: true }).click();
        const listening = page.getByRole('region', { name: 'Listen for meaning, then check the evidence', exact: true });
        await listening.getByRole('textbox', { name: 'Your answer', exact: true }).waitFor();
        assert.equal(page.url(), lessonUrl, 'Opening audio does not replace the selected Writing lesson');
        await listening.getByRole('textbox', { name: 'Your answer', exact: true }).fill('nineteenth');
        await tools('ielts').getByRole('button', { name: 'Hide practice', exact: true }).click();
        await tools('ielts').getByRole('button', { name: 'Open listening practice', exact: true }).click();
        assert.equal(await listening.getByRole('textbox', { name: 'Your answer', exact: true }).inputValue(), 'nineteenth');
        for (const set of IELTS_LISTENING_SETS) {
            await listening.getByRole('combobox', { name: 'Practice recording', exact: true }).selectOption(set.key);
            await page.waitForFunction(expected => { const audio = document.querySelector('audio'); return audio?.currentSrc.endsWith(expected) && audio.readyState >= 1 && Number.isFinite(audio.duration) && audio.duration > 30; }, set.audio);
            report.audio ||= []; report.audio.push(await listening.locator('audio').evaluate(audio => ({ path: new URL(audio.currentSrc).pathname, duration: audio.duration, readyState: audio.readyState })));
            await listening.getByRole('combobox', { name: 'Mode', exact: true }).selectOption('exam');
            assert.equal(await listening.locator('audio').getAttribute('controls'), null); assert.equal(await listening.locator('summary').filter({ hasText: 'Transcript and evidence review' }).count(), 0);
            await listening.getByRole('combobox', { name: 'Mode', exact: true }).selectOption('study');
        }
        await listening.getByRole('combobox', { name: 'Practice recording', exact: true }).selectOption('campus-map'); await listening.getByRole('img', { name: /^Campus map/ }).waitFor();
        await listening.getByRole('combobox', { name: 'Mode', exact: true }).selectOption('exam');
        await listening.getByRole('button', { name: 'Start once-only practice', exact: true }).click(); await listening.getByText(/^Audio playing/).waitFor();
        await page.waitForFunction(() => document.querySelector('audio')?.currentTime > 0.4);
        assert.equal(await listening.getByRole('combobox', { name: 'Practice recording', exact: true }).isDisabled(), true);
        await listening.getByRole('combobox', { name: 'Your answer', exact: true }).selectOption('a');
        const elapsedBeforeHide = await listening.locator('audio').evaluate(audio => audio.currentTime);
        await tools('ielts').getByRole('button', { name: 'Hide practice', exact: true }).click();
        const unitSwitcher = page.getByRole('combobox', { name: 'Move to a unit', exact: true });
        const otherUnit = await unitSwitcher.locator('option').evaluateAll(options => options.find(option => !option.selected)?.value);
        assert.ok(otherUnit, 'The current Writing subject has another existing topic');
        await unitSwitcher.selectOption(otherUnit);
        await tools('ielts').getByRole('button', { name: 'Open listening practice', exact: true }).click();
        assert.equal(await listening.getByRole('combobox', { name: 'Your answer', exact: true }).inputValue(), 'a');
        assert.ok(await listening.locator('audio').evaluate(audio => audio.currentTime) >= elapsedBeforeHide, 'Audio continues without restarting while hidden or changing the lesson topic');
        await listening.getByText(/^Audio playing/).waitFor();
        assert.equal(await listening.getByRole('combobox', { name: 'Practice recording', exact: true }).isDisabled(), true);
        await page.setViewportSize({ width: 390, height: 844 }); assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); await screenshot('ielts-listening-mobile');
    });
    await check('Further Mathematics uses its native teaching order and guided lessons retain part selection with keyboard focus', async () => {
        const subjectId = 'focused-international-v1-subject-cambridge-9231-further-mathematics';
        const expectedFirst = ['fp1-matrices', 'fp1-summation', 'fp1-induction'].map(key => 'focused-international-v1-unit-cambridge-9231-further-mathematics-' + key);
        const { data: orderedUnits, error } = await db.from('prep_units').select('id,name,ord').eq('subject_id', subjectId).order('ord', { ascending: true });
        assert.equal(error, null); assert.ok(orderedUnits?.length >= 3);
        assert.deepEqual(orderedUnits.slice(0, 3).map(unit => unit.id), expectedFirst);
        assert.ok(orderedUnits[0].ord < orderedUnits[1].ord && orderedUnits[1].ord < orderedUnits[2].ord);
        report.furtherMathFirstUnits = orderedUnits.slice(0, 3);
        await page.setViewportSize({ width: 1366, height: 900 });
        await page.goto(origin + prepHref('a-level', subjectId, expectedFirst[0], 'study'), { waitUntil: 'domcontentloaded' });
        const switcher = page.getByRole('combobox', { name: 'Move to a unit', exact: true });
        await switcher.waitFor();
        assert.deepEqual(await switcher.locator('option').evaluateAll(options => options.slice(0, 3).map(option => option.value)), expectedFirst);
        const modes = page.getByRole('group', { name: 'Study tools', exact: true });
        await modes.getByRole('button', { name: 'Guided', exact: true }).waitFor();
        assert.equal(await modes.getByRole('button', { name: 'Guided', exact: true }).getAttribute('aria-pressed'), 'true');
        const picker = page.getByRole('combobox', { name: 'Jump to a part', exact: true });
        assert.ok(await picker.locator('option').count() > 1);
        await picker.selectOption('1');
        await page.getByRole('region', { name: 'Guided lesson', exact: true }).getByRole('heading', { name: /^Part 2 of / }).waitFor();
        await modes.getByRole('button', { name: 'Full lesson', exact: true }).click();
        assert.equal(await modes.getByRole('button', { name: 'Full lesson', exact: true }).getAttribute('aria-pressed'), 'true');
        await modes.getByRole('button', { name: 'Guided', exact: true }).click();
        assert.equal(await picker.inputValue(), '1', 'Returning from Full lesson preserves the current guided part');
        await picker.selectOption('0');
        await page.getByRole('button', { name: 'Next part', exact: true }).click();
        const currentPart = page.getByRole('region', { name: 'Guided lesson', exact: true }).getByRole('heading', { name: /^Part 2 of / });
        await currentPart.waitFor();
        assert.equal(await currentPart.evaluate(node => document.activeElement === node), true, 'Next part moves focus to the changed part heading');
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
        await screenshot('guided-reader-desktop');
        await page.setViewportSize({ width: 390, height: 844 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
        await screenshot('guided-reader-mobile');
    });
    assert.deepEqual(report.errors, []); assert.deepEqual(report.serverErrors, []); assert.deepEqual(report.blockedWrites, []);
} catch (error) { report.failure = error.message.slice(0, 1000); process.exitCode = 1; if (page) try { await screenshot('failure'); } catch {} }
finally { if (browser) await browser.close(); writeFileSync(prefix + '-results.json', JSON.stringify(report, null, 2)); console.log(JSON.stringify({ passed: report.checks.filter(row => row.passed).length, checks: report.checks.length, errors: report.errors, serverErrors: report.serverErrors, blockedWrites: report.blockedWrites, failure: report.failure || null, report: prefix + '-results.json' }, null, 2)); }
