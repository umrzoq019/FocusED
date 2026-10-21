import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { randomBytes, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config({ path: '.env.local', quiet: true });
const args = process.argv.slice(2);
const mode = args[0];
if (!['--run-app-ready', '--cleanup'].includes(mode) || args.length > 2) {
    console.log('Run only after the new app is ready and no other browser QA is running: node scripts/verify-university-catalog.mjs --run-app-ready http://127.0.0.1:3000');
    console.log('Interrupted fixture cleanup: node scripts/verify-university-catalog.mjs --cleanup');
    process.exit(0);
}
const baseUrl = args[1] || 'http://127.0.0.1:3000';
if (!['http://127.0.0.1:3000', 'http://localhost:3000', 'https://focused-edu.vercel.app'].includes(baseUrl)) throw new Error('Only the verified local or production FocusED origin is allowed.');
const databaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
assert.equal(new URL(databaseUrl).hostname, 'ibizdudgcrimzqmhzpui.supabase.co');
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(databaseUrl, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY, options);
const ledgerPath = '.codex-temp/university-catalog-qa-ledger.json';
const evidenceScope = baseUrl.startsWith('https:') ? 'production' : 'local';
const reportPath = `.codex-temp/university-catalog-${evidenceScope}-native-results.json`;
const profileColumns = 'id,auth_user_id,email,username,role,admin_permissions,first_name,surname,disabled_at';
const report = { baseUrl, checkedAt: new Date().toISOString(), checks: [], originalProfilesPreserved: false, fixtureCleaned: false, screenshots: [] };
if (baseUrl === 'https://focused-edu.vercel.app' && args[0] === '--run-app-ready') {
    assert.match(process.env.FOCUSED_EXPECTED_DEPLOYMENT || '', /^dpl_[a-zA-Z0-9]+$/, 'Set the expected deployment before creating a production QA fixture.');
    const html = await (await fetch(baseUrl, { cache: 'no-store', signal: AbortSignal.timeout(30000) })).text();
    assert.ok(html.includes(`data-dpl-id="${process.env.FOCUSED_EXPECTED_DEPLOYMENT}"`), 'Production deployment does not match the intended source.');
    report.deployment = process.env.FOCUSED_EXPECTED_DEPLOYMENT;
}
let browser, fixture;
mkdirSync('.codex-temp', { recursive: true });
const saveLedger = () => writeFileSync(ledgerPath, JSON.stringify(fixture, null, 2), { mode: 0o600 });
async function checked(query, message) {
    const result = await query;
    if (result.error) throw new Error(message || 'A guarded university QA query failed.');
    return result.data;
}
async function test(name, action) {
    await action(); report.checks.push({ name, passed: true }); console.log('PASS ' + name);
}
async function validateIdentity() {
    if (!fixture || fixture.kind !== 'focused-university-catalog-qa' || !/^[a-f0-9]{12}$/.test(fixture.suffix) || fixture.email !== `focused.qa.university.${fixture.suffix}@example.com` || fixture.username !== `qa_uni_${fixture.suffix}` || !Array.isArray(fixture.originalProfiles)) throw new Error('Cleanup refused: the exact university fixture ledger is invalid.');
    assert.match(fixture.nonce, /^[a-f0-9-]{36}$/);
    if (!fixture.authUserId) {
        if (fixture.nativeCreateAttempted) throw new Error('Cleanup needs review: native creation was attempted without a recorded Auth ID. The ledger is retained.');
        return { profile: null, native: null };
    }
    assert.match(fixture.authUserId, /^[a-f0-9-]{36}$/);
    assert.equal(fixture.profileId, fixture.authUserId);
    if (fixture.originalProfiles.some(row => row.id === fixture.profileId || row.auth_user_id === fixture.authUserId)) throw new Error('Cleanup refused: the fixture overlaps an original member.');
    const profile = await checked(admin.from('users').select('id,email,username,auth_user_id,role').eq('id', fixture.profileId).maybeSingle(), 'The fixture profile identity could not be read.');
    if (profile && (profile.email !== fixture.email || profile.username !== fixture.username || profile.auth_user_id !== fixture.authUserId || profile.role !== 'student')) throw new Error('Cleanup refused: the exact fixture profile no longer matches its ledger.');
    const nativeResult = await admin.auth.admin.getUserById(fixture.authUserId);
    if (nativeResult.error && nativeResult.error.status !== 404) throw new Error('The fixture native identity could not be verified.');
    const native = nativeResult.data?.user;
    if (native && (native.email !== fixture.email || native.user_metadata?.focused_qa_nonce !== fixture.nonce)) throw new Error('Cleanup refused: the fixture native identity does not match its ledger.');
    return { profile, native };
}
async function preserveOriginalProfiles() {
    for (let offset = 0; offset < fixture.originalProfiles.length; offset += 100) {
        const before = fixture.originalProfiles.slice(offset, offset + 100);
        const after = await checked(admin.from('users').select(profileColumns).in('id', before.map(row => row.id)), 'Existing member identities could not be checked.');
        const byId = new Map(after.map(row => [row.id, row]));
        if (before.some(row => JSON.stringify(byId.get(row.id)) !== JSON.stringify(row))) throw new Error('An existing member identity or access record changed during QA; manual review is required.');
    }
    report.originalProfilesPreserved = true;
}
async function prepareFixture() {
    if (existsSync(ledgerPath)) throw new Error('An earlier university fixture ledger remains. Run --cleanup before another native test.');
    const snapshot = await admin.from('users').select(profileColumns, { count: 'exact' }).limit(2000);
    if (snapshot.error || snapshot.count !== snapshot.data?.length) throw new Error('The original member snapshot could not be read completely.');
    const suffix = randomBytes(6).toString('hex');
    fixture = { kind: 'focused-university-catalog-qa', suffix, email: `focused.qa.university.${suffix}@example.com`, username: `qa_uni_${suffix}`, password: `FocusQA9!${randomBytes(24).toString('base64url')}`, nonce: randomUUID(), createdAt: new Date().toISOString(), originalProfiles: snapshot.data.filter(row => !/^focused\.qa\./i.test(row.email || '')) };
    saveLedger();
    await checked(admin.from('auth_account_links').insert({ token: fixture.nonce, email: fixture.email, approved_role: 'student' }), 'The dedicated student fixture could not be prepared.');
    fixture.nativeCreateAttempted = true; saveLedger();
    const result = await admin.auth.admin.createUser({ email: fixture.email, password: fixture.password, email_confirm: true, user_metadata: { first_name: 'FocusED', surname: 'University QA', username: fixture.username, account_link_token: fixture.nonce, focused_qa_nonce: fixture.nonce } });
    if (result.error || !result.data?.user?.id) throw new Error('The dedicated native student fixture could not be created.');
    fixture.authUserId = result.data.user.id; fixture.profileId = result.data.user.id; saveLedger();
    const verified = await validateIdentity();
    if (!verified.profile || !verified.native) throw new Error('The dedicated student fixture did not acquire its linked student profile.');
    for (const table of ['applicant_workspaces', 'uni_journeys']) {
        const prior = await checked(admin.from(table).select('user_id').eq('user_id', fixture.profileId), 'The new fixture workspace state could not be checked.');
        if (prior.length) throw new Error('The fresh fixture already has university records; no records were overwritten.');
    }
}
async function cleanupFixture() {
    const { profile, native } = await validateIdentity();
    if (profile) {
        const linkedScopes = [['class_students','user_id'],['student_papers','student_id'],['classes','teacher_id'],['courses','teacher_id'],['uni_posts','author_id'],['post_comments','author_id'],['community_messages','author_id'],['community_notices','author_id'],['community_spaces','creator_id'],['community_groups','owner_id']];
        for (const [table, column] of linkedScopes) {
            const result = await admin.from(table).select('*', { count: 'exact', head: true }).eq(column, fixture.profileId);
            if (result.error || result.count) throw new Error('Cleanup refused: the university-only fixture has unexpected shared records.');
        }
        for (const [table, columns] of [['messages',['from_id','to_id']],['parent_student_links',['parent_id','student_id']]]) {
            const result = await admin.from(table).select('*', { count: 'exact', head: true }).or(columns.map(column => `${column}.eq.${fixture.profileId}`).join(','));
            if (result.error || result.count) throw new Error('Cleanup refused: the university-only fixture has unexpected account relationships.');
        }
        await checked(admin.from('users').update({ disabled_at: new Date().toISOString() }).eq('id', fixture.profileId).eq('email', fixture.email).eq('auth_user_id', fixture.authUserId), 'The fixture could not be restricted before cleanup.');
        const client = createClient(databaseUrl, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, options);
        const session = await client.auth.signInWithPassword({ email: fixture.email, password: fixture.password });
        if (session.data?.session?.access_token) await admin.auth.admin.signOut(session.data.session.access_token, 'global');
        for (const table of ['applicant_workspaces', 'uni_journeys']) await checked(admin.from(table).delete().eq('user_id', fixture.profileId), 'The exact disposable university workspace could not be removed.');
        await checked(admin.from('users').delete().eq('id', fixture.profileId).eq('email', fixture.email).eq('auth_user_id', fixture.authUserId), 'The exact disposable student profile could not be removed.');
    }
    if (native) {
        const removed = await admin.auth.admin.deleteUser(fixture.authUserId);
        if (removed.error && removed.error.status !== 404) throw new Error('The exact disposable native student could not be removed.');
    }
    await checked(admin.from('auth_account_links').delete().eq('token', fixture.nonce).eq('email', fixture.email), 'The disposable account-link nonce could not be removed.');
    if (fixture.profileId) {
        for (const table of ['users','applicant_workspaces','uni_journeys','user_credits']) {
            const key = table === 'users' ? 'id' : 'user_id';
            const rows = await checked(admin.from(table).select(key).eq(key, fixture.profileId), 'Disposable university cleanup could not be verified.');
            if (rows.length) throw new Error('Disposable university rows remain after cleanup.');
        }
        const result = await admin.auth.admin.getUserById(fixture.authUserId);
        if (result.data?.user || result.error?.status !== 404) throw new Error('Disposable native account removal could not be confirmed.');
    }
    await preserveOriginalProfiles();
    report.fixtureCleaned = true;
    unlinkSync(ledgerPath);
}
async function nativeBrowser() {
    let playwright;
    try { playwright = await import('playwright'); }
    catch { playwright = createRequire('C:/Users/Talaba/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/package.json')('playwright'); }
    browser = await playwright.chromium.launch({ channel: 'msedge', headless: true });
    const context = await browser.newContext({ viewport: { width: 1366, height: 900 }, locale: 'en-US' });
    const page = await context.newPage();
    let runtimeErrors = 0;
    page.on('pageerror', () => { runtimeErrors++; });
    page.setDefaultTimeout(30000);
    await page.goto(`${baseUrl}/login?next=/university`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => ['#login-identifier','#login-password','form button[type="submit"]'].every(selector => { const node = document.querySelector(selector); return node && Object.keys(node).some(key => key.startsWith('__reactProps')); }));
    await page.locator('#login-identifier').fill(fixture.username);
    await page.locator('#login-password').fill(fixture.password);
    if (await page.locator('#login-identifier').inputValue() !== fixture.username || await page.locator('#login-password').inputValue() !== fixture.password) throw new Error('The hydrated sign-in inputs did not retain the disposable fixture values.');
    const loginResponse = page.waitForResponse(response => response.url().endsWith('/api/auth/login') && response.request().method() === 'POST');
    await page.locator('form button[type="submit"]').click();
    const response = await loginResponse;
    const loginBody = await response.json().catch(() => ({}));
    report.login = { status: response.status(), nativeSessionReturned: Boolean(loginBody.session?.access_token), error: typeof loginBody.error === 'string' ? loginBody.error.slice(0,200) : '' };
    if (!response.ok()) throw new Error(`Disposable university sign-in returned HTTP ${response.status()}: ${report.login.error || 'No safe error text was returned.'}`);
    try { await page.waitForURL(url => !url.pathname.startsWith('/login'), { timeout: 45000 }); }
    catch {
        report.login.path = new URL(page.url()).pathname;
        report.login.visibleError = (await page.locator('.form-error').allTextContents()).join(' ').slice(0,200);
        await page.screenshot({ path: '.codex-temp/university-login-diagnostic.png' });
        report.screenshots.push('.codex-temp/university-login-diagnostic.png');
        throw new Error('The disposable university sign-in returned a response but did not leave the sign-in page.');
    }
    await page.goto(`${baseUrl}/university`, { waitUntil: 'domcontentloaded' });
    const heading = page.getByRole('heading', { name: 'Find a university that fits you', exact: true });
    await heading.waitFor();
    const catalog = page.locator('section').filter({ has: heading }).first();
    const cards = () => catalog.locator('article').filter({ has: page.getByRole('button', { name: /^(Add to shortlist|In your shortlist)$/ }) });
    const ready = () => page.waitForFunction(() => [...document.querySelectorAll('p')].some(node => /results ·.*universities in the directory · Page/.test(node.textContent || '')), null, { timeout: 45000 });
    await ready();
    await test('Refreshed logo, installed icons and compact research header appear in the built app',async()=>{
        const mark=page.locator('svg[viewBox="0 0 48 48"]').first();
        assert.match(await mark.locator('path').getAttribute('d'),/^M10 13c5/);
        const manifest=await (await page.request.get(`${baseUrl}/manifest.webmanifest`)).json();
        assert.equal(manifest.name,'FocusED');assert.ok(manifest.icons.every(icon=>icon.src.includes('v=20261021')));
        const bounds=await cards().first().boundingBox();assert.ok(bounds && bounds.y<820,'The first research result should begin inside the desktop viewport');
    });
    const first = await (await fetch(`${baseUrl}/api/universities`)).json();
    assert.equal(first.success,true);assert.ok(first.catalogTotal>=Number(process.env.FOCUSED_EXPECTED_UNIVERSITIES || 1960));assert.equal(first.universities.length,12);
    const liveUniversities = await checked(admin.from('universities').select('id,name,description,requirements,tuition,scholarship').in('id',['uni_imperial']));
    const liveFacts = await checked(admin.from('university_facts').select('*').eq('published',true).eq('university_id','uni_imperial'));
    const rankingKey = JSON.stringify(['QS World University Rankings', '2027']);
    await catalog.getByRole('combobox', { name: /^Ranking provider and edition/ }).selectOption(rankingKey);
    await ready();
    await test('Native desktop pages rank by a single edition with 102 sourced QS profiles', async () => {
        assert.deepEqual(await cards().locator('h3').allTextContents(),first.universities.map(row=>row.name));
        const qs=first.facets.rankingTables.find(row=>row.provider==='QS World University Rankings'&&row.period==='2027');assert.equal(qs.count,102);
        const the=first.facets.rankingTables.find(row=>row.provider==='Times Higher Education World University Rankings'&&row.period==='2027');assert.equal(the.count,15);
        assert.ok((await cards().first().innerText()).includes('QS World University Rankings · 2027'));
    });
    await test('Pagination loads another bounded page and preserves a comparison from the first page',async()=>{
        const name=first.universities[0].name;
        await cards().first().getByRole('button',{name:'Compare',exact:true}).click();
        const loaded=page.waitForResponse(response=>response.url().includes('/api/universities?')&&new URL(response.url()).searchParams.get('page')==='2');
        await catalog.getByRole('button',{name:'Next page',exact:true}).click();
        assert.equal((await loaded).status(),200);await ready();
        const comparison=catalog.locator('section').filter({has:page.getByRole('heading',{name:/Compare your choices/})}).last();
        assert.ok((await comparison.innerText()).includes(name));
        await catalog.getByRole('button',{name:'Clear comparison',exact:true}).click();
    });
    await test('THE 2027 is selectable independently of QS',async()=>{
        const loaded=page.waitForResponse(response=>response.url().includes('/api/universities?')&&new URL(response.url()).searchParams.get('rankingTable')===JSON.stringify(['Times Higher Education World University Rankings','2027']));
        await catalog.getByRole('combobox',{name:/^Ranking provider and edition/}).selectOption(JSON.stringify(['Times Higher Education World University Rankings','2027']));
        const data=await (await loaded).json();await ready();
        assert.equal(data.universities[0].id,'uni_oxford');assert.equal(await cards().first().locator('h3').innerText(),'Oxford University');
    });
    await test('Name sorting works across the entire catalog', async () => {
        const loaded=page.waitForResponse(response=>response.url().includes('/api/universities?')&&new URL(response.url()).searchParams.get('sort')==='name');
        await catalog.getByRole('combobox', { name: /^Sort by/ }).selectOption('name');
        const data=await (await loaded).json();await ready();
        assert.deepEqual(await cards().locator('h3').allTextContents(),data.universities.map(row=>row.name));
    });
    await test('New international and U.S. profiles show their correct source and measurement periods',async()=>{
        for(const [name,expected]of [['Monash University','2026-06-18'],['Johns Hopkins University','2025–26']]){
            await catalog.getByLabel('Search',{exact:true}).fill(name);
            const card=cards().filter({has:page.getByRole('heading',{name,exact:true})});await card.waitFor();
            await card.getByRole('button',{name:'Details',exact:true}).click();
            const dialog=page.getByRole('dialog',{name:'University details'});assert.ok((await dialog.innerText()).includes(expected));
            assert.ok(await dialog.getByRole('link',{name:/Official data source/}).count());await page.keyboard.press('Escape');
        }
    });
    const target = liveUniversities.find(row => row.id === 'uni_imperial');
    if (!target) throw new Error('The reviewed university import must be applied before native catalog verification.');
    await test('University details display the imported guidance and official source links', async () => {
        await catalog.getByLabel('Search', { exact: true }).fill(target.name);
        await cards().filter({has:page.getByRole('heading',{name:target.name,exact:true})}).waitFor();
        await cards().filter({has:page.getByRole('heading',{name:target.name,exact:true})}).getByRole('button', { name: 'Details', exact: true }).click();
        const dialog = page.getByRole('dialog', { name: 'University details' });
        for (const key of ['description','requirements','tuition','scholarship']) assert.ok((await dialog.innerText()).includes(target[key]));
        const source = liveFacts.find(row => row.university_id === target.id && row.metric === 'admissions_url');
        assert.ok(source && await dialog.locator(`a[href="${source.source_url}"]`).count());
        await page.keyboard.press('Escape');
    });
    await test('Major suggestions expose selected interests and save only the fixture preferences', async () => {
        await catalog.getByLabel('Search', { exact: true }).fill('');
        await catalog.locator('summary').filter({ hasText: 'Not sure what to study?' }).click();
        await catalog.getByLabel('Build software and work with data', { exact: true }).check();
        await catalog.getByLabel('Solve mathematical problems', { exact: true }).check();
        const field = catalog.locator('article').filter({ has: page.getByRole('heading', { name: 'Computer science', exact: true }) });
        const content = await field.innerText();
        assert.ok(content.includes('Connected interests:') && content.includes('Build software and work with data') && content.includes('Solve mathematical problems'));
        await field.getByRole('button', { name: 'Use Computer science as my subject', exact: true }).click();
        await catalog.locator('summary').filter({ hasText: 'Your matching preferences' }).click();
        await catalog.getByLabel('Countries, separated by commas', { exact: true }).fill('US, UK');
        const responsePromise = page.waitForResponse(response => response.url().endsWith('/api/applicant-workspace') && response.request().method() === 'PATCH');
        await catalog.getByRole('button', { name: 'Save matching preferences', exact: true }).click();
        const response = await responsePromise;
        assert.equal(response.status(), 200);
        const saved = await checked(admin.from('applicant_workspaces').select('user_id,payload').eq('user_id', fixture.profileId).single());
        assert.equal(saved.user_id, fixture.profileId); assert.equal(saved.payload.preferences.subject, 'Computer science'); assert.equal(saved.payload.preferences.countries, 'US, UK');
    });
    await test('Preference and shortlist changes survive a real page refresh', async () => {
        await page.reload({ waitUntil: 'domcontentloaded' });
        await heading.waitFor();
        await catalog.locator('summary').filter({ hasText: 'Your matching preferences' }).click();
        await page.waitForFunction(() => document.querySelector('input[placeholder="Computer science"]')?.value === 'Computer science');
        assert.equal(await catalog.getByLabel('Subject or degree area', { exact: true }).inputValue(), 'Computer science');
        assert.equal(await catalog.getByLabel('Countries, separated by commas', { exact: true }).inputValue(), 'US, UK');
        await catalog.getByLabel('Search', { exact: true }).fill(target.name);
        await cards().filter({has:page.getByRole('heading',{name:target.name,exact:true})}).waitFor();
        await cards().filter({has:page.getByRole('heading',{name:target.name,exact:true})}).getByRole('button', { name: 'Add to shortlist', exact: true }).click();
        const responsePromise = page.waitForResponse(response => response.url().endsWith('/api/applicant-workspace') && response.request().method() === 'PATCH');
        await catalog.getByRole('button', { name: 'Save shortlist', exact: true }).click();
        assert.equal((await responsePromise).status(), 200);
        await page.reload({ waitUntil: 'domcontentloaded' }); await heading.waitFor();
        await catalog.getByLabel('Search', { exact: true }).fill(target.name);
        await cards().filter({has:page.getByRole('heading',{name:target.name,exact:true})}).waitFor();
        await cards().first().getByRole('button', { name: 'In your shortlist', exact: true }).waitFor();
        const saved = await checked(admin.from('applicant_workspaces').select('user_id,payload').eq('user_id', fixture.profileId).single());
        assert.equal(saved.payload.shortlist.length,1); assert.equal(saved.payload.shortlist[0].universityId,target.id);
        await heading.scrollIntoViewIfNeeded();
        await page.screenshot({ path: `.codex-temp/university-${evidenceScope}-desktop.png` }); report.screenshots.push(`.codex-temp/university-${evidenceScope}-desktop.png`);
    });
    await test('Signed-in mobile catalog and details remain usable without horizontal overflow', async () => {
        await page.setViewportSize({ width:390, height:844 });
        await catalog.getByRole('button', { name:'Details', exact:true }).click();
        const dialog = page.getByRole('dialog', { name:'University details' });
        await dialog.waitFor(); assert.ok((await dialog.innerText()).includes(target.requirements));
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
        await page.keyboard.press('Escape');
        await heading.scrollIntoViewIfNeeded();
        await page.screenshot({ path:`.codex-temp/university-${evidenceScope}-mobile.png` }); report.screenshots.push(`.codex-temp/university-${evidenceScope}-mobile.png`);
        assert.equal(runtimeErrors,0);
    });
    report.runtimeErrors = runtimeErrors;
}
try {
    if (mode === '--cleanup') {
        fixture = JSON.parse(readFileSync(ledgerPath, 'utf8'));
        await cleanupFixture();
    } else {
        await prepareFixture();
        await nativeBrowser();
    }
} catch (error) {
    report.checks.push({ name:'University native verification', passed:false, error:error.message.split('\n')[0].slice(0,220) });
    process.exitCode = 1;
} finally {
    if (browser) await browser.close();
    if (fixture && !report.fixtureCleaned) {
        try { await cleanupFixture(); }
        catch (error) { report.checks.push({ name:'Guarded university fixture cleanup', passed:false, error:error.message.split('\n')[0].slice(0,220) }); process.exitCode = 1; }
    }
    writeFileSync(reportPath, JSON.stringify(report,null,2));
    console.log(JSON.stringify({ passed:report.checks.filter(row=>row.passed).length,total:report.checks.length,originalProfilesPreserved:report.originalProfilesPreserved,fixtureCleaned:report.fixtureCleaned,report:reportPath,failures:report.checks.filter(row=>!row.passed) },null,2));
}
