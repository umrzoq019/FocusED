'use strict';
// Run against the built executable with Playwright supplied by the test host.
// The isolated profile never signs in or changes cloud records.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { _electron } = require(process.env.FOCUSED_PLAYWRIGHT_MODULE || 'playwright');
const { PLATFORM_URL, PLATFORM_ORIGIN } = require('../policy.cjs');
const output = path.resolve(__dirname, '../dist/smoke', new Date().toISOString().replaceAll(':', '-'));
fs.mkdirSync(output, { recursive: true });
const executable = path.resolve(process.argv[2] || path.join(__dirname, '../dist/win-unpacked/FocusED.exe'));
const results = [];
let client;
async function check(name, action) {
    await action();
    results.push({ name, pass: true });
    console.log('PASS ' + name);
}
(async () => {
    try {
        assert.ok(fs.existsSync(executable), 'Build the desktop executable before running its smoke test.');
        client = await _electron.launch({ executablePath: executable, args: ['--user-data-dir=' + path.join(output, 'profile')], env: { ...process.env, FOCUSED_DESKTOP_SMOKE: '1' }, timeout: 120000 });
        const page = await client.firstWindow({ timeout: 120000 });
        page.setDefaultTimeout(30000);
        page.setDefaultNavigationTimeout(120000);
        await check('Packaged client loads the public production platform', async () => {
            await page.waitForURL(url => url.origin === PLATFORM_ORIGIN, { waitUntil: 'domcontentloaded', timeout: 120000 });
            await page.locator('body').waitFor();
            assert.match(await page.title(), /FocusED/i);
            assert.ok((await page.locator('body').innerText()).trim().length > 20);
        });
        await check('Packaged renderer retains sandbox isolation without Node or preload access', async () => {
            const preferences = await client.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.getLastWebPreferences());
            for (const key of ['nodeIntegration', 'nodeIntegrationInWorker', 'webviewTag', 'allowRunningInsecureContent']) assert.equal(preferences[key], false, key);
            for (const key of ['contextIsolation', 'sandbox', 'webSecurity']) assert.equal(preferences[key], true, key);
            assert.ok(!preferences.preload);
            assert.equal(await client.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.session.protocol.isProtocolHandled('focused')), true, 'offline protocol is registered in the window session');
            assert.deepEqual(await page.evaluate(() => ({ node: typeof window.require, process: typeof window.process })), { node: 'undefined', process: 'undefined' });
        });
        await check('A failed platform request opens the offline screen', async () => {
            await client.evaluate(async ({ BrowserWindow }) => {
                const window = BrowserWindow.getAllWindows()[0];
                window.webContents.session.webRequest.onBeforeRequest({ urls: ['https://focused-edu.vercel.app/*'] }, (_details, callback) => callback({ cancel: true }));
                // Wait for the intentional request failure before observing
                // the separate offline navigation it triggers.
                await window.loadURL('https://focused-edu.vercel.app/').catch(() => {});
            });
            await page.waitForURL('focused://offline/', { waitUntil: 'domcontentloaded' });
            await page.getByRole('heading', { name: 'Let’s get you reconnected.' }).waitFor();
            assert.equal(await page.getByRole('link', { name: 'Try again' }).getAttribute('href'), PLATFORM_URL);
        });
        await check('Offline Retry reconnects to the production platform', async () => {
            await client.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.session.webRequest.onBeforeRequest(null));
            await page.getByRole('link', { name: 'Try again' }).click();
            await page.waitForURL(url => url.origin === PLATFORM_ORIGIN, { waitUntil: 'domcontentloaded', timeout: 120000 });
            assert.match(await page.title(), /FocusED/i);
        });
        await page.screenshot({ path: path.join(output, 'public-platform.png') });
    } catch (error) {
        results.push({ name: 'Packaged smoke test', pass: false, detail: error.message });
        process.exitCode = 1;
        console.error(error.message);
    } finally {
        if (client) await client.close().catch(() => {});
        fs.writeFileSync(path.join(output, 'results.json'), JSON.stringify({ checkedAt: new Date().toISOString(), executable, unsignedPreview: true, credentialsUsed: false, results }, null, 2));
        console.log('Results: ' + path.join(output, 'results.json'));
    }
})();
