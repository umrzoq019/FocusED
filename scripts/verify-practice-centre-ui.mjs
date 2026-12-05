// Read-only native practice entry points. Fresh guest context; all writes blocked.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url), { chromium } = require('playwright');
const origin = process.env.FOCUSED_PUBLIC_TEST_URL || 'http://127.0.0.1:3000';
assert.ok(['http://127.0.0.1:3000', 'https://focused-edu.vercel.app'].includes(origin));
const deployment = process.env.FOCUSED_EXPECTED_DEPLOYMENT;
if (origin.startsWith('https:')) assert.match(deployment || '', /^dpl_[A-Za-z0-9]+$/);
const output = '.codex-temp/practice-centre-ui'; mkdirSync(output, { recursive: true });
const results = [], errors = [], blockedWrites = [];
const browser = await chromium.launch({ executablePath: process.env.FOCUSED_BROWSER_PATH || '/usr/bin/chromium', args: ['--no-sandbox'], headless: true, proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } : undefined });
try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    await context.route('**/*', route => {
        const request = route.request();
        if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method()) && (request.url().includes('.supabase.co/') || request.url().startsWith(origin + '/api/'))) {
            blockedWrites.push(new URL(request.url()).pathname); return route.abort();
        }
        return route.continue();
    });
    const page = await context.newPage(); page.on('pageerror', error => errors.push(error.message));
    const visit = async path => {
        const response = await page.goto(origin + path, { waitUntil: 'domcontentloaded' });
        assert.equal(response.status(), 200);
        if (deployment) assert.ok((await response.text()).includes(`data-dpl-id="${deployment}"`));
    };
    const check = name => results.push(name);
    await visit('/mock-exams');
    await page.getByRole('heading', { name: 'SAT practice centre' }).waitFor();
    for (const href of ['/mock-exams/sat', '/mock-exams/ielts', '/mock-exams/sat#reading-writing', '/mock-exams/sat#math', '/mock-exams/ielts#listening', '/mock-exams/ielts#reading']) assert.ok(await page.locator(`a[href="${href}"]`).count(), href);
    await visit('/mock-exams/sat');
    for (const href of ['/mock-exams/sat-modules?section=reading-writing', '/mock-exams/sat-modules?section=math', '/mock-exams/sat-rw-module-2', '/mock-exams/sat-math-module-2']) assert.ok(await page.locator(`a[href="${href}"]`).count(), href);
    await visit('/mock-exams/ielts');
    for (const href of ['/mock-exams/ielts-listening', '/mock-exams/ielts-academic-reading-full-1']) assert.ok(await page.locator(`a[href="${href}"]`).count(), href);
    await visit('/mock-exams');
    for (const width of [320, 390]) { await page.setViewportSize({ width, height: 844 }); assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); }
    await page.screenshot({ path: output + '/hub-mobile.png', fullPage: true }); check('The hub chooses between the SAT and IELTS centres, which link every module, listening and full Reading; 320/390px containment.');
    await page.setViewportSize({ width: 1440, height: 1000 });
    await visit('/mock-exams/sat-modules?section=reading-writing');
    await page.getByRole('button', { name: 'Start 32-minute module', exact: true }).click();
    const sat = page.getByRole('region', { name: 'SAT module practice', exact: true });
    await sat.locator('[data-sat-module="reading-writing"][data-attempt-status="active"]').waitFor();
    assert.equal(await sat.getByLabel('Module questions').getByRole('button').count(), 27);
    await sat.getByRole('radio').first().check();
    await sat.getByRole('button', { name: 'Mark for review', exact: true }).click();
    await sat.getByRole('button', { name: 'Next question', exact: true }).click();
    await sat.getByRole('button', { name: /^Question 1, answered, marked for review$/ }).click();
    assert.equal(await sat.getByRole('radio').first().isChecked(), true);
    await page.screenshot({ path: output + '/sat-desktop.png' }); check('Published native Reading/Writing module opens directly, has 27 questions and retains answer/review navigation.');
    await visit('/mock-exams/sat-modules?section=math');
    await page.getByRole('button', { name: 'Start 35-minute module', exact: true }).click();
    await sat.locator('[data-sat-module="math"][data-attempt-status="active"]').waitFor();
    assert.equal(await sat.getByLabel('Module questions').getByRole('button').count(), 22);
    assert.equal(await sat.getByRole('link', { name: 'Desmos calculator ↗', exact: true }).getAttribute('href'), 'https://www.desmos.com/testing/collegeboard/graphing');
    await page.setViewportSize({ width: 390, height: 844 }); assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.screenshot({ path: output + '/sat-mobile.png' }); check('Native Math deep link opens correct 22-question/35-minute module and official external calculator; mobile contained.');
    await visit('/mock-exams/ielts-listening');
    const recording = page.getByRole('combobox', { name: 'Practice recording', exact: true }); await recording.waitFor();
    assert.equal(await recording.locator('option').count(), 3);
    await page.waitForFunction(() => { const audio = document.querySelector('audio'); return audio?.readyState >= 1 && Number.isFinite(audio.duration) && audio.duration > 30; }, null, { timeout: 45000 });
    await page.getByRole('combobox', { name: 'Mode', exact: true }).selectOption('exam');
    assert.equal(await page.locator('audio').getAttribute('controls'), null);
    assert.equal(await page.getByText('Transcript and evidence review', { exact: true }).count(), 0);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.screenshot({ path: output + '/listening-mobile.png' }); check('Listening room loads actual audio and all three recordings; once-only mode hides playback controls and transcript.');
    await visit('/');
    await page.getByRole('button', { name: 'Open menu', exact: true }).click();
    const practice = page.getByRole('link', { name: 'Practice', exact: true });
    assert.ok(await practice.count() >= 1); await page.locator('#public-navigation').getByRole('link', { name: 'Practice', exact: true }).click();
    await page.waitForURL(origin + '/mock-exams'); check('Mobile navigation reaches the exam centre directly.');
    assert.deepEqual(errors, []); assert.deepEqual(blockedWrites, []);
    writeFileSync(output + '/results.json', JSON.stringify({ checkedAt: new Date().toISOString(), origin, deployment, results, errors, blockedWrites }, null, 2));
    console.log(JSON.stringify({ checks: results.length, results, errors, blockedWrites }, null, 2));
} finally { await browser.close(); }
