import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { publicStudyGuides } from '../content/public-study-guides.mjs';

// Run against a production build: npm run build && npm start.
// Read-only checks; no credentials, account creation or database writes.
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const origin = new URL(process.env.FOCUSED_PUBLIC_TEST_URL || 'http://127.0.0.1:3000');
const output = '.codex-temp/public-study-ui';
mkdirSync(output, { recursive: true });
const browser = await chromium.launch({
    executablePath: process.env.FOCUSED_BROWSER_PATH || '/usr/bin/chromium',
    headless: true,
    args: ['--no-sandbox'],
    proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } : undefined,
});
const results = [], runtimeErrors = [];
const check = (name, evidence) => results.push({ name, evidence });
try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await context.newPage();
    page.on('pageerror', error => runtimeErrors.push(error.message));
    for (const guide of publicStudyGuides) {
        const response = await page.goto(new URL('/learn/' + guide.slug, origin).href);
        assert.equal(response.status(), 200);
        await page.getByRole('button', { name: 'Check answer', exact: true }).waitFor();
        assert.equal(await page.locator('main').count(), 1);
        assert.equal(await page.locator('#main-content').count(), 1);
        assert.ok((await page.title()).includes('FocusED'));
        assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), 'https://focused-edu.vercel.app/learn/' + guide.slug);
        await page.getByRole('button', { name: 'Check answer', exact: true }).click();
        await page.getByRole('alert').getByText(/Choose an answer first/).waitFor();
        for (let index = 0; index < guide.questions.length; index++) {
            const question = guide.questions[index];
            await page.locator(`input[name="${question.id}"][value="${question.answer}"]`).check();
            await page.getByRole('button', { name: /Check (answer|again)/ }).click();
            await page.getByText('That’s right.', { exact: true }).waitFor();
            if (index < guide.questions.length - 1) await page.getByRole('button', { name: 'Next question →', exact: true }).click();
        }
        await page.getByRole('button', { name: 'See your review', exact: true }).click();
        await page.getByText(/4 of 4 answers are correct/).waitFor();
        await page.getByRole('button', { name: 'Start again', exact: true }).click();
        assert.equal(await page.getByRole('radio', { checked: true }).count(), 0);
        assert.equal(await page.getByRole('progressbar', { name: 'Questions checked' }).getAttribute('value'), '0');
        if (guide.slug === 'rates-of-change') assert.ok(await page.locator('math').count() >= 2);
        await page.screenshot({ path: `${output}/${guide.slug}-desktop.png` });
        check(guide.slug + ' complete practice flow', 'Static lesson, empty-answer guidance, four correct checks, review and reset; canonical and single main landmark.');
        for (const width of [320, 390]) {
            await page.setViewportSize({ width, height: 844 });
            assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, guide.slug + ' mobile overflow');
        }
        await page.screenshot({ path: `${output}/${guide.slug}-mobile.png` });
        check(guide.slug + ' mobile layout', 'No horizontal overflow at 320px and 390px.');
        await page.setViewportSize({ width: 1440, height: 1000 });
    }
    for (const route of ['/', '/learn', '/exam-prep/sat']) {
        await page.goto(new URL(route, origin).href);
        await page.locator('h1').waitFor();
        assert.equal(await page.locator('h1').count(), 1);
        assert.ok((await page.title()).includes('FocusED'));
        assert.equal(await page.locator('meta[property="og:image"]').count(), 1);
        assert.equal(await page.locator('meta[name="twitter:card"]').getAttribute('content'), 'summary_large_image');
        check(route + ' search/share metadata', await page.title());
    }
    const sitemap = await page.request.get(new URL('/sitemap.xml', origin).href);
    const sitemapBody = await sitemap.text();
    for (const guide of publicStudyGuides) assert.ok(sitemapBody.includes('/learn/' + guide.slug));
    const image = await page.request.get(new URL('/opengraph-image', origin).href);
    assert.equal(image.status(), 200);
    assert.match(image.headers()['content-type'], /image\/png/);
    const png = await image.body();
    assert.equal(png.readUInt32BE(16), 1200); assert.equal(png.readUInt32BE(20), 630);
    check('Sitemap and share image', 'All three public guides present; social image is a 1200 × 630 PNG.');
    const missing = await page.goto(new URL('/learn/not-a-guide', origin).href);
    assert.equal(missing.status(), 404);
    check('Unknown public guide', '404 response.');
    assert.deepEqual(runtimeErrors, []);
    check('Browser runtime', 'No page errors.');
    console.log(JSON.stringify({ checks: results.length, results, runtimeErrors }, null, 2));
    writeFileSync(`${output}/results.json`, JSON.stringify({ checkedAt: new Date().toISOString(), origin: origin.origin, checks: results.length, results, runtimeErrors }, null, 2));
} finally { await browser.close(); }
