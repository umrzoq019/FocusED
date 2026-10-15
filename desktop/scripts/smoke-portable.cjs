'use strict';
// NSIS launchers do not forward Electron's debugger pipes. Use loopback CDP
// to check the real portable launcher, its extracted bundle and public UI.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const net = require('node:net');
const crypto = require('node:crypto');
const { spawn, execFileSync } = require('node:child_process');
const { chromium } = require(process.env.FOCUSED_PLAYWRIGHT_MODULE || 'playwright');
const asar = require('@electron/asar');
const { PLATFORM_URL, PLATFORM_ORIGIN } = require('../policy.cjs');
const output = path.resolve(__dirname, '../dist/smoke', 'portable-' + new Date().toISOString().replaceAll(':', '-'));
const publicOnly = process.argv.includes('--public-only');
const executable = path.resolve(process.argv.slice(2).find(argument => !argument.startsWith('--')) || path.join(__dirname, '../dist/FocusED-' + require('../package.json').version + '-win-x64.exe'));
fs.mkdirSync(output, { recursive: true });
const results = [];
let launcher, browser, page, bundleReport, publicDeploymentId, screenshotError;
const pause = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));
async function check(name, action) {
    await action();
    results.push({ name, pass: true });
    console.log('PASS ' + name);
}
async function freePort() {
    const server = net.createServer();
    await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
    const port = server.address().port;
    await new Promise(resolve => server.close(resolve));
    return port;
}
(async () => {
    try {
        assert.equal(process.platform, 'win32', 'The portable NSIS launcher requires Windows.');
        assert.ok(fs.existsSync(executable), 'Build the portable executable first.');
        const port = await freePort();
        const endpoint = 'http://127.0.0.1:' + port;
        launcher = spawn(executable, ['--user-data-dir=' + path.join(output, 'profile'), '--remote-debugging-address=127.0.0.1', '--remote-debugging-port=' + port], { windowsHide: true, stdio: 'ignore', env: { ...process.env, FOCUSED_DESKTOP_SMOKE: '1' } });
        let launchError;
        launcher.once('error', error => { launchError = error; });
        const deadline = Date.now() + 120000;
        while (true) {
            if (launchError) throw launchError;
            if (launcher.exitCode !== null) throw new Error('Portable launcher exited before Chromium started: ' + launcher.exitCode);
            try { if ((await fetch(endpoint + '/json/version', { signal: AbortSignal.timeout(1500) })).ok) break; } catch { /* Extraction can take a moment. */ }
            if (Date.now() > deadline) throw new Error('Portable launcher did not expose its loopback debugging endpoint.');
            await pause(500);
        }
        browser = await chromium.connectOverCDP(endpoint, { timeout: 30000 });
        page = browser.contexts()[0].pages()[0];
        assert.ok(page, 'The portable client has a browser window.');
        page.setDefaultTimeout(30000);
        await check('Portable launcher loads the public production platform', async () => {
            await page.waitForURL(url => url.origin === PLATFORM_ORIGIN, { waitUntil: 'domcontentloaded', timeout: 120000 });
            assert.match(await page.title(), /FocusED/i);
            assert.ok((await page.locator('body').innerText()).trim().length > 20);
            // Next's deployment marker can disappear from the hydrated home DOM.
            // Inspect a fresh same-origin public HTML response without a bridge or credentials.
            const publicHTML = await page.evaluate(async () => {
                const response = await fetch('/login', { cache: 'no-store', signal: AbortSignal.timeout(45000) });
                if (!response.ok) throw new Error('The public login document could not be checked.');
                return response.text();
            });
            publicDeploymentId = publicHTML.match(/data-dpl-id="([^"]+)"/)?.[1] || await page.locator('html').getAttribute('data-dpl-id');
            if (process.env.FOCUSED_EXPECTED_DEPLOYMENT_ID) assert.equal(publicDeploymentId, process.env.FOCUSED_EXPECTED_DEPLOYMENT_ID, 'the promoted web deployment is loaded');
        });
        if (!publicOnly) {
        await check('Portable bundle contains the audited desktop source', async () => {
            const query = "Get-CimInstance Win32_Process -Filter \"ParentProcessId=" + launcher.pid + " AND Name='FocusED.exe'\" | Select-Object -ExpandProperty ExecutablePath";
            const runtime = execFileSync('powershell.exe', ['-NoProfile', '-Command', query], { windowsHide: true, encoding: 'utf8' }).trim();
            assert.ok(runtime && fs.existsSync(runtime), 'Locate the runtime extracted by this launcher.');
            const bundle = path.join(path.dirname(runtime), 'resources', 'app.asar');
            bundleReport = { extractedRuntime: runtime, sources: {} };
            for (const file of ['main.cjs', 'policy.cjs']) {
                const packaged = asar.extractFile(bundle, file);
                assert.ok(packaged.equals(fs.readFileSync(path.join(__dirname, '..', file))), file + ' matches source');
                bundleReport.sources[file] = crypto.createHash('sha256').update(packaged).digest('hex');
            }
        });
        await check('Portable renderer has no Node access', async () => {
            assert.deepEqual(await page.evaluate(() => ({ node: typeof window.require, process: typeof window.process })), { node: 'undefined', process: 'undefined' });
        });
        await check('Portable client shows its offline screen after a failed request', async () => {
            await page.route(PLATFORM_ORIGIN + '/**', route => route.abort('failed'));
            await page.goto(PLATFORM_URL, { waitUntil: 'domcontentloaded' }).catch(() => {});
            await page.waitForURL('focused://offline/', { waitUntil: 'domcontentloaded' });
            await page.getByRole('heading', { name: 'Let’s get you reconnected.' }).waitFor();
        });
        await check('Portable Retry reconnects to production', async () => {
            await page.unroute(PLATFORM_ORIGIN + '/**');
            await page.getByRole('link', { name: 'Try again' }).click();
            await page.waitForURL(url => url.origin === PLATFORM_ORIGIN, { waitUntil: 'domcontentloaded', timeout: 120000 });
            assert.match(await page.title(), /FocusED/i);
        });
        }
        try { await page.screenshot({ path: path.join(output, 'public-platform.png'), timeout: 15000 }); }
        catch (error) { screenshotError = error.message; console.warn('Optional screenshot was not captured: ' + error.message.split('\n')[0]); }
    } catch (error) {
        results.push({ name: 'Portable smoke test', pass: false, detail: error.message });
        process.exitCode = 1;
        console.error(error.message);
    } finally {
        if (page) await page.close().catch(() => {});
        if (browser) await browser.close().catch(() => {});
        if (launcher && launcher.exitCode === null) {
            await Promise.race([new Promise(resolve => launcher.once('exit', resolve)), pause(10000)]);
            if (launcher.exitCode === null) { try { execFileSync('taskkill.exe', ['/PID', String(launcher.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' }); } catch { /* It may have just exited. */ } }
        }
        const artifact = fs.existsSync(executable) ? { bytes: fs.statSync(executable).size, sha256: crypto.createHash('sha256').update(fs.readFileSync(executable)).digest('hex') } : undefined;
        fs.writeFileSync(path.join(output, 'results.json'), JSON.stringify({ checkedAt: new Date().toISOString(), executable, artifact, bundle: bundleReport, publicOnly, publicDeploymentId, unsignedPreview: true, credentialsUsed: false, diagnostics: { screenshotCaptured: fs.existsSync(path.join(output, 'public-platform.png')), screenshotError }, results }, null, 2));
        console.log('Results: ' + path.join(output, 'results.json'));
    }
})();
