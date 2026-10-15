/** Capture real FocusED screens. No fabricated UI and no business-data writes. */
import { createRequire } from 'node:module';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const out = path.join(root, 'marketing/video/captures');
await fs.mkdir(out, { recursive: true });
let playwright;
try { playwright = await import('playwright'); }
catch {
  const runtime = process.env.FOCUSED_PLAYWRIGHT_RUNTIME;
  if (!runtime) throw new Error('Install Playwright or set FOCUSED_PLAYWRIGHT_RUNTIME to its runtime package.json.');
  playwright = createRequire(runtime)('playwright');
}
const origin = process.env.FOCUSED_VIDEO_ORIGIN || 'https://focused-edu.vercel.app';
if (!/^https:\/\/focused-edu\.vercel\.app$|^http:\/\/127\.0\.0\.1:\d+$/.test(origin)) throw new Error('Unexpected capture origin.');
const browser = await playwright.chromium.launch({ channel: 'msedge', headless: true });
const context = await browser.newContext({ viewport: { width: 1100, height: 1000 }, deviceScaleFactor: 1 });
await context.addInitScript(() => {
  localStorage.setItem('focused_theme', 'dark');
  localStorage.setItem('focused_lang', 'en');
});
const page = await context.newPage();
const records = [];
async function capture(name, note, clip) {
  await page.screenshot({ path: path.join(out, name + '.png'), ...(clip ? { clip } : {}) });
  records.push({ name, url: page.url(), note, capturedAt: new Date().toISOString() });
  console.log('Captured ' + name);
}
async function topOf(locator) {
  await locator.evaluate(el => el.scrollIntoView({ block: 'start' }));
}
try {
  await page.goto(origin, { waitUntil: 'networkidle', timeout: 60000 });
  await capture('home', 'Public homepage; real deployed interface.');
  const prep = '/exam-prep/ap?subject=focused-international-v1-subject-calculus-ab&unit=focused-international-v1-unit-calculus-ab-limits-continuity&view=study';
  await page.goto(origin + prep, { waitUntil: 'networkidle', timeout: 60000 });
  const resource = page.locator('article').filter({ has: page.getByRole('heading', { name: 'Practice workshop: 1. Limits and Continuity', exact: true }) });
  await resource.locator('summary').first().click();
  const reader = resource.getByRole('article', { name: 'Practice workshop: 1. Limits and Continuity', exact: true });
  await reader.getByRole('button', { name: 'Read lesson', exact: true }).click();
  await topOf(reader);
  await capture('read', 'Real original FocusED AP Calculus AB limits workshop.');
  await reader.getByRole('button', { name: /Examples & models/ }).click();
  await topOf(reader);
  await capture('examples', 'Actual worked examples; no publisher paper text.');
  await reader.getByRole('button', { name: /Recall & practise/ }).first().click();
  const answer = reader.getByRole('textbox', { name: 'Your answer or working' });
  // A visible example answer stays in this isolated guest lesson session.
  await answer.fill('Rationalise the numerator. The limit is 1/6.');
  await topOf(reader);
  await capture('recall-attempt', 'Guest session demonstration answer; never submitted as a grade.');
  await reader.getByRole('button', { name: 'Compare with answer', exact: true }).click();
  await topOf(reader);
  await capture('recall-answer', 'Actual self-check explanation after a visible attempt.');
  await page.goto(origin + prep.replace('view=study', 'view=papers'), { waitUntil: 'networkidle', timeout: 60000 });
  await page.getByRole('heading', { name: 'Official papers', exact: true }).first().scrollIntoViewIfNeeded().catch(() => {});
  await capture('papers', 'Publisher-hosted official resource labels and links; publisher paper contents not opened.');

  const credentialsPath = process.env.FOCUSED_VIDEO_DEMO_CREDENTIALS;
  if (credentialsPath) {
    const accounts = JSON.parse(await fs.readFile(credentialsPath, 'utf8'));
    const account = accounts.student;
    if (!account?.email?.startsWith('focused.qa.student.') || !account.email.endsWith('@example.com')) throw new Error('Only guarded disposable demo accounts may be used.');
    await page.goto(origin + '/login', { waitUntil: 'networkidle', timeout: 60000 });
    await page.getByRole('textbox', { name: 'Username or email', exact: true }).fill(account.email);
    await page.getByLabel('Password', { exact: true }).fill(account.password);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await page.waitForURL(url => !url.pathname.startsWith('/login'), { timeout: 60000 });
    await page.goto(origin + '/exam-creator', { waitUntil: 'networkidle', timeout: 60000 });
    await capture('exam-creator', 'Designated demo account; empty paper builder, no generated or graded records.');
    await page.goto(origin + '/university', { waitUntil: 'networkidle', timeout: 60000 });
    const roadmap = page.getByRole('button', { name: /Admissions roadmap/i }).first();
    await roadmap.waitFor({ state: 'visible', timeout: 60000 });
    await roadmap.click();
    await page.getByRole('navigation', { name: 'Admissions phases', exact: true }).waitFor({ state: 'visible', timeout: 60000 });
    await page.waitForFunction(() => !document.body.innerText.includes('Loading your university workspace') && !document.body.innerText.includes('Loading cloud data'), null, { timeout: 60000 });
    await capture('university', 'Designated demo account; admissions planning interface, no private documents.');
  }
  await fs.writeFile(path.join(out, 'manifest.json'), JSON.stringify({ origin, viewport: { width: 1100, height: 1000 }, records }, null, 2));
} finally { await browser.close(); }
