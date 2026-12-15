// Run by .github/workflows/announce-update.yml after a push to main. If the
// merged pull request carries a telegram-announce block, screenshot the page
// on production and send it to /api/telegram/announce with a GitHub OIDC token.
import { readFileSync } from 'node:fs';
import { parseAnnounceBlock } from './lib/announce-block.mjs';

const ORIGIN = 'https://focused-edu.vercel.app';
const block = parseAnnounceBlock(readFileSync(process.env.PR_BODY_FILE, 'utf8'));
if (!block) { console.log('No telegram-announce block; nothing to post.'); process.exit(0); }

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
await page.goto(ORIGIN + block.path, { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(1500);
const image = await page.screenshot({ type: 'jpeg', quality: 85 });
await browser.close();

const tokenResponse = await fetch(process.env.ACTIONS_ID_TOKEN_REQUEST_URL + '&audience=focused-telegram-announce', { headers: { Authorization: 'bearer ' + process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN } });
const { value: oidc } = await tokenResponse.json();
const form = new FormData();
form.set('caption', block.caption);
form.set('path', block.path);
form.set('sha', process.env.GITHUB_SHA);
form.set('image', new Blob([image], { type: 'image/jpeg' }), 'update.jpg');
const response = await fetch(ORIGIN + '/api/telegram/announce', { method: 'POST', headers: { Authorization: 'Bearer ' + oidc }, body: form });
const result = await response.json().catch(() => ({}));
console.log(response.status, JSON.stringify(result));
if (!response.ok) process.exit(1);
