// Read-only production-browser checks. No account or database mutation.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fullIeltsReadingMock } from '../content/ielts-full-reading.mjs';
import { satMathMock } from '../content/mock-exams.mjs';
import { buildCourseContinuationTables } from './lib/course-continuation-import.mjs';
const require = createRequire(import.meta.url), { chromium } = require('playwright');
const origin = process.env.FOCUSED_PUBLIC_TEST_URL || 'http://127.0.0.1:3000';
const output = '.codex-temp/exam-library-ui'; mkdirSync(output, { recursive: true });
const results = [], errors = [], writes = [];
const browser = await chromium.launch({ executablePath: process.env.FOCUSED_BROWSER_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'], proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } : undefined });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
page.on('pageerror', error => errors.push(error.message));
page.on('request', request => { if (request.url().includes('/rest/v1/') && request.method() !== 'GET') writes.push({ method: request.method(), path: new URL(request.url()).pathname }); });
const check = (name, evidence) => results.push({ name, evidence });
try {
    await page.goto(origin + '/national-library');
    await page.getByRole('combobox').first().waitFor();
    await page.waitForFunction(() => document.querySelector('input[name="query"]') && Object.keys(document.querySelector('input[name="query"]')).some(key => key.startsWith('__reactProps')));
    assert.equal(await page.locator('article').count(), 26);
    await page.getByRole('button', { name: /CEFR \/ Multilevel/ }).click();
    await page.waitForFunction(() => document.querySelectorAll('article').length === 3);
    await page.reload();
    await page.waitForFunction(() => document.querySelectorAll('article').length === 3);
    check('National library filtering and reload', '26 records, CEFR filter gives three, URL state survives reload.');
    await page.locator('input[name="query"]').fill('no-such-resource-xyz');
    await page.getByRole('heading', { name: 'Bu filtrlarga mos material topilmadi.' }).waitFor();
    await page.getByRole('button', { name: 'Barcha materiallarni ko‘rsatish', exact: true }).click();
    await page.waitForFunction(() => document.querySelectorAll('article').length === 26);
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await page.screenshot({ path: output + '/national-mobile.png' });
    check('National library empty/reset/mobile', 'Empty result recovers all records; no horizontal overflow at390px.');
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(origin + '/mock-exams/' + fullIeltsReadingMock.slug);
    const untimed = page.getByRole('button', { name: 'Start untimed practice', exact: true });
    await untimed.click();
    await page.locator('[data-mock-status="active"]').waitFor();
    for (const [part, passage] of fullIeltsReadingMock.passages.entries()) {
        await page.getByRole('button', { name: new RegExp('^Passage ' + (part + 1)) }).click();
        await page.getByRole('heading', { name: passage.title, exact: true }).waitFor();
        const questions = fullIeltsReadingMock.questions.filter(question => question.passageId === passage.id);
        assert.equal(await page.locator('[id^="exam-question-"]').count(), questions.length);
        for (const question of questions) {
            const region = page.locator('#exam-question-' + question.id);
            if (question.type === 'choice' && question.domain === 'Matching headings') await region.getByRole('combobox').selectOption(question.answers[0]);
            else if (question.type === 'choice') await region.getByRole('radio').nth(question.options.indexOf(question.answers[0])).check();
            else await region.getByRole('textbox').fill(question.answers[0]);
        }
    }
    assert.equal(await page.getByRole('region', { name: 'Answer and explanation', exact: true }).count(), 0);
    await page.getByRole('button', { name: 'Finish and review', exact: true }).click();
    await page.getByRole('button', { name: 'Keep working', exact: true }).click();
    await page.getByRole('button', { name: 'Finish and review', exact: true }).click();
    await page.getByRole('button', { name: 'Submit answers', exact: true }).click();
    await page.getByRole('heading', { name: '40 / 40 correct', exact: true }).waitFor();
    await page.getByRole('button', { name: /^Passage 1/ }).click();
    assert.equal(await page.locator('#answer-' + fullIeltsReadingMock.questions[0].id).isDisabled(), true);
    await page.screenshot({ path: output + '/ielts-desktop.png' });
    check('Full IELTS Reading flow', 'All40 answers entered across13/13/14 question groups; submit cancellation, final40/40 review, locked answers.');
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await page.screenshot({ path: output + '/ielts-mobile.png' });
    check('IELTS mobile layout', 'Passage/questions remain accessible at390px without horizontal overflow.');
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(origin + '/mock-exams/' + satMathMock.slug);
    await page.getByRole('button', { name: 'Start 35-minute practice', exact: true }).click();
    await page.locator('[data-mock-status="active"]').waitFor();
    const first = satMathMock.questions[0];
    await page.getByRole('radio').nth(first.options.indexOf(first.answers[0])).check();
    await page.getByRole('button', { name: 'Mark for review', exact: true }).click();
    await page.getByRole('button', { name: /^Question 1 of 22/ }).click();
    await page.getByRole('button', { name: /Question 1: Answered, marked for review/ }).waitFor();
    await page.screenshot({ path: output + '/sat-desktop.png' });
    await page.evaluate(() => { const real = Date.now; Date.now = () => real() + 36 * 60000; });
    await page.locator('[data-mock-status="review"]').waitFor();
    await page.getByRole('heading', { name: '1 / 22 correct', exact: true }).waitFor();
    assert.equal(await page.getByRole('radio').first().isDisabled(), true);
    check('SAT timer/review flow', 'Choice and review flag preserved; wall-clock expiry automatically closes answers and exposes raw review.');
    // A fresh navigation resets the page realm and its controlled clock.
    const unit = buildCourseContinuationTables().prep_units[0];
    await page.goto(origin + '/mock-exams/topic?unit=' + encodeURIComponent(unit.id));
    await page.getByRole('button', { name: 'Start untimed practice', exact: true }).waitFor({ timeout: 45000 });
    await page.getByRole('button', { name: 'Start untimed practice', exact: true }).click();
    await page.getByRole('textbox', { name: 'Your answer and working', exact: true }).fill('My independently written reasoning.');
    await page.getByRole('button', { name: 'Finish and review', exact: true }).click();
    await page.getByRole('button', { name: 'Submit answers', exact: true }).click();
    await page.getByRole('heading', { name: 'Your topic practice review', exact: true }).waitFor();
    await page.getByRole('button', { name: 'I understand this', exact: true }).click();
    assert.equal(await page.getByRole('button', { name: 'I understand this', exact: true }).getAttribute('aria-pressed'), 'true');
    check('Native dynamic topic practice', 'Actual published IB questions load; written working retained and self-reviewed without automatic marks.');
    assert.deepEqual(errors, []); assert.deepEqual(writes, []);
    check('Runtime and data safety', 'Zero browser runtime errors and zero live database mutations.');
    writeFileSync(output + '/results.json', JSON.stringify({ checkedAt: new Date().toISOString(), origin, results, errors, writes }, null, 2));
    console.log(JSON.stringify({ checks: results.length, results }, null, 2));
} catch (failure) { await page.screenshot({ path: output + '/failed.png' }); throw failure; }
finally { await browser.close(); }
