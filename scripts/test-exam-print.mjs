import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';

// Run with Playwright installed, or point FOCUSED_PLAYWRIGHT_MODULE_DIR at its package directory.
// FOCUSED_BROWSER_CHANNEL can select an installed browser such as msedge.
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.FOCUSED_PLAYWRIGHT_MODULE_DIR || 'playwright');
const css = readFileSync(new URL('../app/exam-creator/creator.module.css', import.meta.url), 'utf8')
    .replace(/:global\(([^)]+)\)/g, '$1');
const answer = 'PRIVATE RUBRIC: award one mark for the power rule.';
const title = 'Derivative print regression';
const documentFor = scheme => `<style>${css}</style><div class="dashboard-layout"><nav>Workspace navigation</nav><main class="main-content"><div class="page"><header><h1>Assessment editor</h1></header><section class="card"><h2>Review your assessment</h2><p>${answer}</p></section><section class="card"><div><button onclick="window.print()">Print ${scheme ? 'mark scheme' : 'student paper'}</button></div><div class="printable"><h2>${title}</h2><p>AP Calculus AB · 2 marks</p>${scheme ? '<strong>MARK SCHEME</strong>' : ''}<article class="previewQuestion"><h3>1. Differentiate x². <small>[2 marks]</small></h3>${scheme ? `<div class="previewAnswer"><strong>Expected answer</strong><p>2x</p><strong>Mark allocation</strong><p>${answer}</p></div>` : '<div class="workingSpace" aria-label="Answer space"></div>'}</article></div></section></div></main></div>`;
const visibleText = page => page.evaluate(() => [...document.querySelectorAll('p,strong,h1,h2,h3,button,nav')]
    .filter(el => getComputedStyle(el).visibility === 'visible' && el.getClientRects().length)
    .map(el => el.textContent).join('\n'));

test('print renders the selected paper or key and hides the surrounding workspace', async () => {
    const server = createServer((request, response) => {
        const url = new URL(request.url, 'http://localhost');
        response.setHeader('Content-Type', 'text/html; charset=utf-8');
        response.end(url.pathname === '/other'
            ? `<style>${css}</style><main><h1>Another workspace</h1><p>Unrelated content</p></main>`
            : documentFor(url.searchParams.get('scheme') === '1'));
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const origin = `http://127.0.0.1:${server.address().port}`;
    let browser;
    try {
        browser = await chromium.launch({ headless: true, ...(process.env.FOCUSED_BROWSER_CHANNEL ? { channel: process.env.FOCUSED_BROWSER_CHANNEL } : {}) });
        const page = await browser.newPage();
        for (const scheme of [false, true]) {
            await page.emulateMedia({ media: 'screen' });
            await page.goto(`${origin}/?scheme=${scheme ? '1' : '0'}`);
            assert.equal(await page.getByRole('heading', { name: 'Assessment editor', exact: true }).isVisible(), true);
            await page.evaluate(() => { window.printEvents = 0; window.addEventListener('beforeprint', () => window.printEvents++); });
            await page.getByRole('button', { name: `Print ${scheme ? 'mark scheme' : 'student paper'}`, exact: true }).click();
            await page.waitForFunction(() => window.printEvents === 1);
            assert.equal(await page.evaluate(() => window.printEvents), 1);
            await page.emulateMedia({ media: 'print' });
            assert.equal(await page.getByRole('heading', { name: title, exact: true }).isVisible(), true, 'Printed assessment title must be visible');
            assert.equal(await page.getByRole('heading', { name: /Differentiate x²/ }).isVisible(), true, 'Printed questions must be visible');
            const printed = await visibleText(page);
            assert.ok(printed.includes(title));
            assert.ok(!printed.includes('Assessment editor'));
            assert.ok(!printed.includes('Workspace navigation'));
            assert.ok(!printed.includes('Print student paper'));
            assert.ok(!printed.includes('Print mark scheme'));
            assert.equal(printed.includes(answer), scheme, 'Only the selected mark scheme may expose its rubric');
            assert.equal(printed.includes('MARK SCHEME'), scheme);
        }
        await page.goto(`${origin}/other`);
        assert.equal(await page.getByRole('heading', { name: 'Another workspace' }).isVisible(), true, 'Print visibility must stay scoped to assessment pages');
    } finally {
        if (browser) await browser.close();
        await new Promise(resolve => server.close(resolve));
    }
});
