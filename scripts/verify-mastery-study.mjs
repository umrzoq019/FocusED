// Read-only native/browser verification. Creates no accounts or cloud fixtures.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { buildMasteryTables } from './lib/focused-mastery-import.mjs';
import { FOCUSED_MASTERY_WORKSHOPS } from '../content/focused-mastery.mjs';
import { parseLessonContent, lessonRecallCards, lessonWorkedExamples } from '../app/lib/lesson-reading.mjs';
import { prepHref } from '../app/lib/prep-navigation.mjs';

const input = process.argv.slice(2), mobileOnly = input.includes('--mobile-only'), args = input.filter(value => value !== '--mobile-only');
if (args[0] !== '--run' || args.length > 3) {
    console.log('Read-only: node scripts/verify-mastery-study.mjs --run http://127.0.0.1:3000 [dpl_ID] [--mobile-only]');
    console.log('Production: node scripts/verify-mastery-study.mjs --run https://focused-edu.vercel.app dpl_ID');
    process.exit(0);
}
const origin = args[1] || 'http://127.0.0.1:3000', deployment = args[2];
assert.ok(['http://127.0.0.1:3000', 'https://focused-edu.vercel.app'].includes(origin));
if (origin.startsWith('https:')) assert.match(deployment || '', /^dpl_[A-Za-z0-9]+$/);
dotenv.config({ path: '.env.local', quiet: true });
assert.equal(new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname, 'ibizdudgcrimzqmhzpui.supabase.co');
const publicKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
let anonymousCredential = publicKey.startsWith('sb_publishable_');
try { anonymousCredential ||= publicKey.split('.').length === 3 && JSON.parse(Buffer.from(publicKey.split('.')[1], 'base64url').toString()).role === 'anon'; } catch { /* Refuse malformed or privileged credentials without logging them. */ }
assert.ok(anonymousCredential, 'Native public-policy checks require a public anonymous credential.');
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, publicKey, { auth: { persistSession: false, autoRefreshToken: false } });
const tables = buildMasteryTables(), report = { origin, deployment, mobileOnly, checkedAt: new Date().toISOString(), cloudWrites: 0, accountsCreated: 0, checks: [], runtimeErrors: 0, serverErrors: 0, networkFailures: [], screenshots: [] };
const reportPath = `.codex-temp/mastery-study-${origin.startsWith('https:') ? 'production' : 'local'}${mobileOnly ? '-mobile' : ''}-results.json`;
mkdirSync('.codex-temp', { recursive: true });
let browser, currentPage;
const normalized = text => text.replace(/\s+/g, ' ').trim();
async function check(name, action) { await action(); report.checks.push({ name, passed: true }); console.log('PASS ' + name); }
async function read(query) { const result = await query; assert.equal(result.error, null, 'Read-only curriculum query failed.'); return result.data; }
const scopes = [...new Set(FOCUSED_MASTERY_WORKSHOPS.map(row => `${row.subjectKey}/${row.unitKey}`))];
const rowsFor = scope => {
    const [subject, unit] = scope.split('/');
    return { subject, unitId: `focused-international-v1-unit-${subject}-${unit}`, subjectId: `focused-international-v1-subject-${subject}`, type: subject.startsWith('ielts') ? 'ielts' : subject.startsWith('calculus') ? 'ap' : 'a-level' };
};
async function openStudy(page, scope) {
    const target = rowsFor(scope);
    const response = await page.goto(origin + prepHref(target.type, target.subjectId, target.unitId), { waitUntil: 'domcontentloaded' });
    assert.equal(response.status(), 200);
    if (deployment) assert.equal((await response.text()).match(/data-dpl-id="([^"]+)"/)?.[1], deployment);
    await page.getByRole('navigation', { name: 'Choose a lesson', exact: true }).waitFor();
    return target;
}
async function openWorkshop(page, workshop) {
    const record = tables.prep_materials.find(row => row.id.endsWith('-' + workshop.key));
    await page.getByRole('navigation', { name: 'Choose a lesson', exact: true }).getByRole('button').filter({ hasText: record.title }).click();
    const reader = page.getByRole('article', { name: record.title, exact: true });
    await reader.waitFor();
    return { record, reader };
}
try {
    await check('All eighteen original question sets and six study bodies are readable through native public policies', async () => {
        for (const table of ['prep_questions', 'prep_materials']) {
            const expected = tables[table], rows = await read(db.from(table).select('*').in('id', expected.map(row => row.id)));
            assert.equal(rows.length, expected.length);
            const byId = new Map(rows.map(row => [row.id, row]));
            for (const row of expected) for (const [field, value] of Object.entries(row)) assert.equal(byId.get(row.id)?.[field], value, `${table}/${row.id}/${field}`);
        }
    });
    let playwright;
    try { playwright = await import('playwright'); }
    catch { playwright = createRequire('C:/Users/Talaba/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/package.json')('playwright'); }
    browser = await playwright.chromium.launch({ channel: 'msedge', headless: true });
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'en-US' });
    await context.addInitScript(() => localStorage.setItem('focused_lang', 'en'));
    const page = await context.newPage(); currentPage = page;
    const watch = page => { page.on('pageerror', () => { report.runtimeErrors++; }); page.on('response', response => { if (response.url().startsWith(origin) && response.status() >= 500) report.serverErrors++; }); page.on('requestfailed', request => { const url = new URL(request.url()); if ([new URL(origin).hostname, 'ibizdudgcrimzqmhzpui.supabase.co'].includes(url.hostname) && request.failure()?.errorText !== 'net::ERR_ABORTED') report.networkFailures.push({ host: url.hostname, path: url.pathname, failure: request.failure()?.errorText }); }); page.setDefaultTimeout(45000); };
    watch(page);
    for (const scope of mobileOnly ? [] : scopes) {
        const target = await openStudy(page, scope);
        const workshops = FOCUSED_MASTERY_WORKSHOPS.filter(row => `${row.subjectKey}/${row.unitKey}` === scope).sort((a, b) => a.order - b.order);
        await check(`${scope}: original teaching precedes the new ordered workshops`, async () => {
            const names = await page.getByRole('navigation', { name: 'Choose a lesson', exact: true }).getByRole('button').allTextContents();
            assert.ok(!names[0].includes('Mastery workshop:'));
            const indices = workshops.map(workshop => names.findIndex(name => name.includes(tables.prep_materials.find(row => row.id.endsWith('-' + workshop.key)).title)));
            assert.ok(indices.every(index => index > 0));
            assert.deepEqual(indices, [...indices].sort((a, b) => a - b));
        });
        for (const workshop of workshops) {
            await check(`${workshop.key}: worked examples and all three separate answer/review cards function`, async () => {
                const { record, reader } = await openWorkshop(page, workshop);
                const examples = reader.getByRole('button', { name: /Examples & models/ });
                await examples.click();
                assert.equal(await examples.getAttribute('aria-pressed'), 'true');
                assert.equal(await reader.locator('[class*="exampleCollection"] [class*="exampleCard"]').count(), lessonWorkedExamples(parseLessonContent(record.url)).length);
                assert.ok((await reader.textContent()).includes('Worked example'));
                await reader.getByRole('button', { name: /Recall & practise/ }).click();
                const cards = lessonRecallCards(parseLessonContent(record.url));
                assert.equal(await reader.getByRole('group', { name: 'Recall & practise', exact: true }).getByRole('button').count(), 3);
                for (let index = 0; index < cards.length; index++) {
                    const card = reader.getByRole('region', { name: `Check ${index + 1}`, exact: true });
                    assert.ok(normalized(await card.textContent()).includes(normalized(cards[index].question)));
                    const compare = card.getByRole('button', { name: 'Compare with answer', exact: true });
                    assert.equal(await compare.getAttribute('aria-expanded'), 'false');
                    await card.getByRole('textbox', { name: 'Your answer or working', exact: true }).fill('Independent reasoning before comparing with the worked explanation.');
                    await compare.click();
                    assert.equal(await compare.getAttribute('aria-expanded'), 'true');
                    assert.ok(normalized(await card.textContent()).includes(normalized(cards[index].answer)));
                    await card.getByRole('button', { name: 'Understood', exact: true }).click();
                    assert.equal(await card.getByRole('button', { name: 'Understood', exact: true }).getAttribute('aria-pressed'), 'true');
                    if (index < cards.length - 1) await reader.getByRole('button', { name: 'Next check', exact: true }).click();
                }
                await reader.getByRole('button', { name: 'Read lesson', exact: true }).click();
            });
        }
        await check(`${scope}: new topic questions have their own data, hidden solutions and review controls`, async () => {
            const bank = await read(db.from('prep_questions').select('id').eq('unit_id', target.unitId).order('id'));
            await page.getByRole('group', { name: 'Unit overview', exact: true }).getByRole('button', { name: 'Practise', exact: true }).click();
            const navigation = page.getByRole('complementary', { name: 'Questions in this unit', exact: true });
            await navigation.waitFor();
            for (const row of tables.prep_questions.filter(item => item.unit_id === target.unitId)) {
                const position = bank.findIndex(item => item.id === row.id); assert.ok(position >= 0);
                await navigation.getByRole('button').nth(position).click();
                const prompt = page.locator('#practice-question-text');
                await prompt.waitFor();
                const paragraphs = await prompt.locator('p').allTextContents();
                assert.equal(normalized(paragraphs.join('\n\n')), normalized(row.question), row.id + ': complete prompt and paragraph order');
                const questionHeading = await page.locator('#practice-question-heading').boundingBox();
                assert.ok(questionHeading && questionHeading.y >= 80 && questionHeading.y < 900, 'Question navigation returns to its heading below the fixed header.');
                assert.equal(await page.getByRole('region', { name: 'Worked answer', exact: true }).count(), 0);
                await page.getByRole('textbox', { name: 'Your answer and working', exact: true }).fill('My independent solution to this original topic question.');
                await page.getByRole('button', { name: 'Compare with solution', exact: true }).click();
                const answer = page.getByRole('region', { name: 'Worked answer', exact: true });
                assert.ok(normalized(await answer.textContent()).includes(normalized(row.answer)));
                const understood = answer.getByRole('button', { name: 'I understand this', exact: false });
                await understood.click();
                assert.equal(await understood.getAttribute('aria-pressed'), 'true');
                assert.equal(await navigation.getByRole('button').nth(position).getAttribute('data-review'), 'understood');
            }
        });
    }
    await check('Mobile IELTS and computing readers keep study navigation usable without horizontal overflow', async () => {
        await page.setViewportSize({ width: 390, height: 844 });
        for (const scope of [scopes[0], scopes.at(-1)]) {
            await openStudy(page, scope);
            const workshop = FOCUSED_MASTERY_WORKSHOPS.find(row => `${row.subjectKey}/${row.unitKey}` === scope);
            const { reader, record } = await openWorkshop(page, workshop);
            const title = await page.getByRole('heading', { name: record.title, exact: true }).boundingBox();
            assert.ok(title && title.y >= 80 && title.y + title.height < 844, 'The complete mobile lesson title stays below the fixed header.');
            await reader.getByRole('button', { name: /Recall & practise/ }).click();
            assert.equal(await reader.getByRole('textbox').count(), 1);
            assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
        }
        const screenshot = `.codex-temp/mastery-study-${origin.startsWith('https:') ? 'production' : 'local'}-mobile.png`;
        await page.screenshot({ path: screenshot }); report.screenshots.push(screenshot);
    });
    assert.equal(report.runtimeErrors, 0); assert.equal(report.serverErrors, 0);
    console.log(JSON.stringify({ origin, passed: report.checks.length, runtimeErrors: report.runtimeErrors, serverErrors: report.serverErrors, cloudWrites: 0, accountsCreated: 0 }));
} catch (error) {
    report.failure = error.message; console.error(error.message); process.exitCode = 1;
    if (currentPage) {
        const screenshot = reportPath.replace('-results.json', '-failure.png');
        try { await currentPage.screenshot({ path: screenshot }); report.screenshots.push(screenshot); report.pageText = (await currentPage.locator('body').innerText()).slice(0, 5000); } catch { /* Keep the original failure if browser diagnostics are unavailable. */ }
    }
}
finally { await browser?.close(); writeFileSync(reportPath, JSON.stringify(report, null, 2)); }
