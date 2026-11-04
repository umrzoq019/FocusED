// Guarded native QA. Run only after an explicit app-ready signal and with an exclusive browser slot.
// Creates one disposable student, performs no AI requests or study/cloud writes, then removes that exact fixture.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { COURSE_PREP_LINKS } from '../app/lib/prep-course-links.mjs';
import { prepHref } from '../app/lib/prep-navigation.mjs';
import { orderedStudyMaterials } from '../app/lib/study-materials.mjs';
import { officialPaperCatalog } from '../content/official-paper-catalog.mjs';
import { officialResourceURL, papersForScope } from '../app/lib/official-papers.mjs';
import { focusCourses } from '../app/lib/workspace-focus.mjs';

const args = process.argv.slice(2), mode = args[0];
if (!(mode === '--cleanup' && args.length === 1 || mode === '--run-app-ready' && args.length === 2)) {
    console.log('After app-ready, one browser run at a time: node scripts/verify-study-entry.mjs --run-app-ready http://127.0.0.1:3000');
    console.log('Production requires FOCUSED_EXPECTED_DEPLOYMENT=dpl_ID before: node scripts/verify-study-entry.mjs --run-app-ready https://focused-edu.vercel.app');
    console.log('Interrupted fixture cleanup: node scripts/verify-study-entry.mjs --cleanup');
    process.exit(0);
}
const origin = args[1] || 'http://127.0.0.1:3000';
assert.ok(['http://127.0.0.1:3000', 'http://localhost:3000', 'https://focused-edu.vercel.app'].includes(origin), 'Unexpected verification origin.');
const production = origin.startsWith('https:'), deployment = production ? process.env.FOCUSED_EXPECTED_DEPLOYMENT : null;
if (production && mode !== '--cleanup') assert.match(deployment || '', /^dpl_[A-Za-z0-9]+$/, 'Production requires the exact expected deployment before any fixture is created.');
dotenv.config({ path: '.env.local', quiet: true });
const databaseURL = process.env.NEXT_PUBLIC_SUPABASE_URL;
assert.equal(new URL(databaseURL).hostname, 'ibizdudgcrimzqmhzpui.supabase.co', 'Unexpected verification database.');
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(databaseURL, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY, options);
const publicDB = createClient(databaseURL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, options);
const ledgerPath = '.codex-temp/study-entry-qa-ledger.json';
const prefix = `.codex-temp/study-entry-${mode === '--cleanup' ? 'cleanup' : production ? 'production' : 'local'}`;
const profileColumns = 'id,auth_user_id,email,username,role,admin_permissions,first_name,surname,disabled_at';
const report = { origin, deployment: deployment || null, checkedAt: new Date().toISOString(), checks: [], screenshots: [], runtimeErrors: [], serverErrors: [], blockedWrites: [], aiRequests: 0, originalProfilesPreserved: false, originalEnrollmentsPreserved: false, fixtureCleaned: false };
let fixture, browser, page, accessToken, nativeScope;
const normalize = value => String(value || '').replace(/\s+/g, ' ').trim();
const escape = value => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const canonical = value => Array.isArray(value) ? value.map(canonical) : value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])])) : value;
const digest = value => createHash('sha256').update(JSON.stringify(canonical(value))).digest('hex');
mkdirSync('.codex-temp', { recursive: true });
const saveLedger = () => writeFileSync(ledgerPath, JSON.stringify(fixture, null, 2), { mode: 0o600 });
async function checked(query, message = 'A guarded study-entry query failed.') { const result = await query; if (result.error) throw new Error(message); return result.data; }
async function check(name, action) {
    try { await action(); report.checks.push({ name, passed: true }); console.log('PASS ' + name); }
    catch (error) {
        report.checks.push({ name, passed: false, error: error.message.split('\n')[0].slice(0, 220) });
        if (page && !page.isClosed()) {
            report.failedPath = new URL(page.url()).pathname;
            try { await screenshot('failed'); } catch {}
            writeFileSync(prefix+'-failure.txt', error.message);
        }
        throw error;
    }
}
async function until(name, predicate, timeout = 30000) {
    const start = Date.now();
    while (Date.now() - start < timeout) { if (await predicate()) return; await new Promise(resolve => setTimeout(resolve, 100)); }
    throw new Error(name + ' did not settle.');
}
async function verifyDeployment() {
    const response = await fetch(origin + '/exam-prep/a-level', { cache: 'no-store', signal: AbortSignal.timeout(30000) });
    assert.equal(response.status, 200, 'The application HTML is unavailable.');
    const observed = (await response.text()).match(/data-dpl-id="([^"]+)"/)?.[1] || null;
    if (deployment) assert.equal(observed, deployment, 'The live deployment does not match the expected source.');
    report.observedDeployment = observed;
}
async function enrollmentSnapshot() {
    const rows = [];
    for (let offset = 0; offset < 20000; offset += 500) {
        const page = await checked(admin.from('user_courses').select('*').order('user_id').order('course_id').range(offset, offset + 499), 'Original enrollment rows could not be read.');
        rows.push(...page); if (page.length < 500) return { count: rows.length, sha256: digest(rows) };
    }
    throw new Error('Enrollment snapshot exceeds the reviewed read boundary.');
}
async function preserveOriginals() {
    for (let offset = 0; offset < fixture.originalProfiles.length; offset += 100) {
        const before = fixture.originalProfiles.slice(offset, offset + 100);
        const after = await checked(admin.from('users').select(profileColumns).in('id', before.map(row => row.id)), 'Original identities/access could not be checked.');
        const byId = new Map(after.map(row => [row.id, row]));
        for (const row of before) assert.deepEqual(byId.get(row.id), row, 'An original user identity/access record changed; manual review is required.');
    }
    report.originalProfilesPreserved = true;
    assert.deepEqual(await enrollmentSnapshot(), fixture.originalEnrollments, 'Original enrollment records changed; no original row was overwritten by QA.');
    report.originalEnrollmentsPreserved = true;
}
async function validateFixture() {
    assert.ok(fixture && fixture.kind === 'focused-study-entry-qa' && /^[a-f0-9]{12}$/.test(fixture.suffix), 'Cleanup refused: invalid fixture ledger.');
    assert.equal(fixture.email, `focused.qa.studyentry.${fixture.suffix}@example.com`);
    assert.equal(fixture.username, `qa_se_${fixture.suffix}`);
    assert.match(fixture.nonce, /^[a-f0-9-]{36}$/);
    assert.ok(Array.isArray(fixture.originalProfiles) && Number.isInteger(fixture.originalEnrollments?.count) && /^[a-f0-9]{64}$/.test(fixture.originalEnrollments?.sha256 || ''), 'Cleanup refused: incomplete original-record proof.');
    if (!fixture.authUserId) { if (fixture.nativeCreateAttempted) throw new Error('An Auth creation was attempted without a recorded ID; retain this ledger for review.'); return { profile: null, native: null }; }
    assert.match(fixture.authUserId, /^[a-f0-9-]{36}$/); assert.equal(fixture.profileId, fixture.authUserId);
    assert.ok(!fixture.originalProfiles.some(row => row.id === fixture.profileId || row.auth_user_id === fixture.authUserId), 'Cleanup refused: fixture overlaps an original account.');
    const profile = await checked(admin.from('users').select('id,email,username,auth_user_id,role').eq('id', fixture.profileId).maybeSingle());
    if (profile) assert.ok(profile.email === fixture.email && profile.username === fixture.username && profile.auth_user_id === fixture.authUserId && profile.role === 'student', 'Cleanup refused: fixture profile identity changed.');
    const result = await admin.auth.admin.getUserById(fixture.authUserId);
    if (result.error && result.error.status !== 404) throw new Error('Fixture Auth ownership could not be checked.');
    const native = result.data?.user;
    if (native) assert.ok(native.email === fixture.email && native.user_metadata?.focused_qa_nonce === fixture.nonce, 'Cleanup refused: fixture native identity/nonce changed.');
    return { profile, native };
}
async function prepareFixture() {
    assert.equal(existsSync(ledgerPath), false, 'A study-entry ledger remains; use --cleanup before another run.');
    const snapshot = await admin.from('users').select(profileColumns, { count: 'exact' }).order('id').limit(2000);
    assert.ok(!snapshot.error && snapshot.count === snapshot.data?.length, 'Original identity snapshot is incomplete.');
    const suffix = randomBytes(6).toString('hex');
    fixture = { kind: 'focused-study-entry-qa', suffix, nonce: randomUUID(), origin, email: `focused.qa.studyentry.${suffix}@example.com`, username: `qa_se_${suffix}`, password: `FocusQA9!${randomBytes(24).toString('base64url')}`, createdAt: new Date().toISOString(), originalProfiles: snapshot.data, originalEnrollments: await enrollmentSnapshot() };
    saveLedger();
    await checked(admin.from('auth_account_links').insert({ token: fixture.nonce, email: fixture.email, approved_role: 'student' }), 'Student fixture handoff could not be prepared.');
    fixture.nativeCreateAttempted = true; saveLedger();
    const created = await admin.auth.admin.createUser({ email: fixture.email, password: fixture.password, email_confirm: true, user_metadata: { first_name: 'FocusED', surname: 'Study Entry QA', username: fixture.username, account_link_token: fixture.nonce, focused_qa_nonce: fixture.nonce } });
    assert.ok(!created.error && created.data?.user?.id, 'The dedicated student fixture could not be created.');
    fixture.authUserId = created.data.user.id; fixture.profileId = fixture.authUserId; saveLedger();
    const verified = await validateFixture(); assert.ok(verified.profile && verified.native, 'Student fixture profile was not linked.');
    report.originalProfileCount = fixture.originalProfiles.length;
    report.originalEnrollmentCount = fixture.originalEnrollments.count;
}
async function cleanupFixture() {
    const { profile, native } = await validateFixture();
    if (profile) {
        const scopes = [['user_courses','user_id'],['exams','user_id'],['class_students','user_id'],['class_teachers','user_id'],['student_papers','student_id'],['classes','teacher_id'],['courses','teacher_id'],['uni_posts','author_id'],['post_comments','author_id'],['community_messages','author_id'],['community_notices','author_id'],['community_spaces','creator_id'],['community_groups','owner_id'],['bin','owner_id']];
        for (const [table, column] of scopes) { const result = await admin.from(table).select('*', { count: 'exact', head: true }).eq(column, fixture.profileId); assert.ok(!result.error, `Cleanup refused: ${table} ownership could not be read (${result.error?.code || result.status || 'network error'}).`); assert.equal(result.count,0,`Cleanup refused: read-only study fixture acquired ${table} records.`); }
        for (const [table, columns] of [['messages',['from_id','to_id']],['parent_student_links',['parent_id','student_id']]]) { const result = await admin.from(table).select('*', { count: 'exact', head: true }).or(columns.map(column => `${column}.eq.${fixture.profileId}`).join(',')); assert.ok(!result.error && result.count === 0, 'Cleanup refused: fixture acquired unexpected relationships.'); }
        await checked(admin.from('users').update({ disabled_at: new Date().toISOString() }).eq('id', fixture.profileId).eq('email', fixture.email).eq('auth_user_id', fixture.authUserId));
        const client = createClient(databaseURL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, options);
        const session = await client.auth.signInWithPassword({ email: fixture.email, password: fixture.password });
        const token = session.data?.session?.access_token || accessToken;
        if (native && !token) throw new Error('Fixture sessions could not be obtained for global revocation; ledger retained.');
        if (token) { const revoked = await admin.auth.admin.signOut(token, 'global'); assert.ok(!revoked.error || revoked.error.status === 404, 'Fixture sessions could not be revoked.'); }
        await checked(admin.from('user_credits').delete().eq('user_id', fixture.profileId), 'Exact fixture credit cleanup failed.');
        await checked(admin.from('users').delete().eq('id', fixture.profileId).eq('email', fixture.email).eq('auth_user_id', fixture.authUserId), 'Exact fixture student cleanup failed.');
    }
    if (native) { const removed = await admin.auth.admin.deleteUser(fixture.authUserId); assert.ok(!removed.error || removed.error.status === 404, 'Exact native fixture cleanup failed.'); }
    await checked(admin.from('auth_account_links').delete().eq('token', fixture.nonce).eq('email', fixture.email));
    if (fixture.profileId) {
        for (const [table,key] of [['users','id'],['user_credits','user_id'],['user_courses','user_id'],['exams','user_id']]) assert.deepEqual(await checked(admin.from(table).select(key).eq(key,fixture.profileId)), [], 'Disposable fixture rows remain.');
        const removed = await admin.auth.admin.getUserById(fixture.authUserId); assert.ok(!removed.data?.user && removed.error?.status === 404, 'Native fixture deletion could not be confirmed.');
    }
    assert.deepEqual(await checked(admin.from('auth_account_links').select('token').eq('token',fixture.nonce).eq('email',fixture.email)), []);
    await preserveOriginals(); unlinkSync(ledgerPath); report.fixtureCleaned = true;
}
async function probeStudyScope() {
    const [courseId, linked] = Object.entries(COURSE_PREP_LINKS).find(([,row]) => row.type === 'a-level' && row.subjectId.includes('cambridge-9618-')) || [];
    assert.ok(courseId && linked, 'The reviewed Cambridge course mapping is absent.');
    const [chapterId, unitId] = Object.entries(linked.units).find(([,id]) => id.endsWith('-data-representation')) || [];
    const [subject, unit, chapter, materials, questions] = await Promise.all([
        checked(publicDB.from('prep_subjects').select('id,name,exam_type').eq('id',linked.subjectId).single()),
        checked(publicDB.from('prep_units').select('id,subject_id,name').eq('id',unitId).single()),
        checked(publicDB.from('course_subtopics').select('id,course_id,title').eq('id',chapterId).single()),
        checked(publicDB.from('prep_materials').select('*').eq('unit_id',unitId).order('id')),
        checked(publicDB.from('prep_questions').select('id').eq('unit_id',unitId).order('id')),
    ]);
    assert.equal(subject.exam_type,'A-level'); assert.equal(unit.subject_id,subject.id); assert.equal(chapter.course_id,courseId);
    const camel = row => Object.fromEntries(Object.entries(row).map(([key,value]) => [key.replace(/_([a-z])/g,(_,letter)=>letter.toUpperCase()),value]));
    const lessons = orderedStudyMaterials(materials.map(camel)).filter(row => !/^https?:\/\//i.test(row.url || row.content || '') && !/^\s*start here:\s*syllabus/i.test(row.title || ''));
    assert.ok(lessons.length >= 2 && questions.length >= 3, 'The native verification unit needs at least two teaching lessons and three questions.');
    nativeScope = { type:'a-level', subject, unit, courseId, chapter, lessons, questionCount:questions.length, questions };
    const [catalogCourses, catalogSubjects, catalogLinks] = await Promise.all([
        checked(admin.from('courses').select('id,name').order('id')),
        checked(admin.from('prep_subjects').select('id,exam_type').order('id')),
        checked(admin.from('course_prep_subjects').select('course_id,subject_id').order('course_id').order('subject_id')),
    ]);
    const nativeCourses = catalogCourses.map(row=>({id:row.id,title:row.name}));
    nativeScope.focusCourses = Object.fromEntries(['sat','ielts'].map(id=>[id,focusCourses(id,nativeCourses,catalogSubjects.map(camel),catalogLinks.map(camel))]));
    assert.ok(nativeScope.focusCourses.sat.length && nativeScope.focusCourses.ielts.length,'Both qualification catalogs require real native course links.');
    report.content = { subject:subject.name, unit:unit.name, lessonCount:lessons.length, questionCount:questions.length };
}
async function installReadOnlyGuard(context, allowLogin = false) {
    await context.route('**/*', async route => {
        const request = route.request(), url = new URL(request.url());
        if (request.method()==='POST' && /^\/api\/(?:generate-exam|grade-paper|chat|generate-plan)(?:\/|$)/.test(url.pathname)) report.aiRequests++;
        if (['GET','HEAD','OPTIONS'].includes(request.method())) return route.continue();
        let body; try { body=request.postDataJSON(); } catch { body=null; }
        const login = allowLogin && url.origin === origin && url.pathname === '/api/auth/login' && request.method() === 'POST' && body?.identifier === fixture.username && body?.password === fixture.password;
        if (login) return route.continue();
        // This existing POST branch only reads membership and this actor's orders.
        const membershipRead = allowLogin && url.origin === origin && url.pathname === '/api/premium' && request.method() === 'POST' && body?.action === 'status' && Object.keys(body).length === 1;
        if (membershipRead) return route.continue();
        report.blockedWrites.push({ host:url.hostname,path:url.pathname,method:request.method() });
        return route.abort('blockedbyclient');
    });
}
function observe(page) {
    page.setDefaultTimeout(45000);
    page.setDefaultNavigationTimeout(90000);
    page.on('pageerror', error => report.runtimeErrors.push(`${error.name}: ${error.message.slice(0,180)}`));
    page.on('response', response => { const url=new URL(response.url()); if ([new URL(origin).hostname,new URL(databaseURL).hostname].includes(url.hostname) && response.status()>=500) report.serverErrors.push({path:url.pathname,status:response.status()}); });
}
const modes = () => page.getByRole('group',{name:'Unit overview',exact:true});
const picker = () => page.getByRole('navigation',{name:'Choose a lesson',exact:true});
const currentAnswer = () => page.getByRole('article',{name:/^Question \d+$/}).getByRole('textbox',{name:'Your answer and working',exact:true});
const review = () => page.locator('#practice-review-summary');
async function assertUnitLocation(view) {
    await until('Exact topic location',async()=>{const url=new URL(page.url());return url.pathname==='/exam-prep/a-level'&&url.searchParams.get('subject')===nativeScope.subject.id&&url.searchParams.get('unit')===nativeScope.unit.id&&url.searchParams.get('view')===view;});
}
async function screenshot(label) { const file=`${prefix}-${label}.png`; await page.screenshot({path:file}); report.screenshots.push(file); }
function unwrapStudyDestination(href) {
    let url = new URL(href,origin);
    if (url.pathname==='/login') { const next=url.searchParams.get('next'); assert.ok(next?.startsWith('/')&&!next.startsWith('//'),'Study sign-in has an unsafe return destination.'); url=new URL(next,origin); }
    assert.equal(url.origin,origin); assert.equal(url.pathname,'/exam-creator'); return url;
}
async function nativeBrowser() {
    let playwright; try { playwright=await import('playwright'); } catch { playwright=createRequire('C:/Users/Talaba/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/package.json')('playwright'); }
    browser=await playwright.chromium.launch({channel:'msedge',headless:true});
    const context=await browser.newContext({viewport:{width:1366,height:1000},locale:'en-US'});
    await context.addInitScript(()=>localStorage.setItem('focused_lang','en')); await installReadOnlyGuard(context,true);
    page=await context.newPage(); observe(page);
    const subjectHref=prepHref(nativeScope.type,nativeScope.subject.id,null,'study'), studyHref=prepHref(nativeScope.type,nativeScope.subject.id,nativeScope.unit.id,'study');
    const lessonKey=`focused_lesson_v1:${encodeURIComponent(fixture.profileId)}:${encodeURIComponent(nativeScope.unit.id)}`;
    const practiceKey=`focused_practice_v1:${fixture.profileId}:${nativeScope.unit.id}`;
    await page.goto(origin+'/login?next='+encodeURIComponent(subjectHref),{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>['#login-identifier','#login-password','form button[type="submit"]'].every(selector=>{const node=document.querySelector(selector);return node&&Object.keys(node).some(key=>key.startsWith('__reactProps'));}));
    await page.locator('#login-identifier').fill(fixture.username); await page.locator('#login-password').fill(fixture.password);
    const login=page.waitForResponse(response=>new URL(response.url()).pathname==='/api/auth/login'&&response.request().method()==='POST');
    await page.locator('form button[type="submit"]').click(); const loginResponse=await login, loginBody=await loginResponse.json();
    assert.ok(loginResponse.ok()&&loginBody.session?.access_token,'Disposable student sign-in failed.'); accessToken=loginBody.session.access_token;
    await page.waitForURL(url=>url.pathname!=='/login');
    await page.goto(origin+subjectHref,{waitUntil:'domcontentloaded'});
    await check('Topic rows offer distinct study, practice and worksheet actions',async()=>{
        await page.getByRole('button',{name:'Study: '+nativeScope.unit.name,exact:true}).waitFor();
        assert.equal(await page.getByRole('button',{name:'Practise: '+nativeScope.unit.name,exact:true}).count(),1);
        const href=await page.getByRole('link',{name:'Create worksheet: '+nativeScope.unit.name,exact:true}).getAttribute('href');
        const target=unwrapStudyDestination(href);
        assert.equal(target.searchParams.get('studyType'),nativeScope.type); assert.equal(target.searchParams.get('studySubject'),nativeScope.subject.id); assert.equal(target.searchParams.get('studyUnit'),nativeScope.unit.id);
    });
    await check('Direct topic practice and reload retain the exact qualification, subject and unit',async()=>{
        await page.getByRole('button',{name:'Practise: '+nativeScope.unit.name,exact:true}).click();
        await page.getByRole('heading',{name:'Question 1',exact:true}).waitFor(); await assertUnitLocation('practice');
        assert.ok((await page.getByRole('navigation',{name:'Preparation',exact:true}).innerText()).includes(nativeScope.unit.name),'Current unit is absent from the breadcrumb.');
        await page.reload({waitUntil:'domcontentloaded'}); await page.getByRole('heading',{name:'Question 1',exact:true}).waitFor(); await assertUnitLocation('practice');
    });
    await check('Signed-in lesson selection survives reload and a removed saved lesson falls back safely',async()=>{
        await modes().getByRole('button',{name:'Study',exact:true}).click();
        const second=picker().getByRole('button').filter({hasText:nativeScope.lessons[1].title}); await second.click();
        await page.waitForFunction(({key,id})=>JSON.parse(localStorage.getItem(key)||'null')?.lessonId===id,{key:lessonKey,id:nativeScope.lessons[1].id});
        await page.reload({waitUntil:'domcontentloaded'}); await picker().getByRole('button').filter({hasText:nativeScope.lessons[1].title}).waitFor();
        assert.equal(await picker().getByRole('button').filter({hasText:nativeScope.lessons[1].title}).getAttribute('aria-current'),'step');
        await page.evaluate(key=>localStorage.setItem(key,JSON.stringify({version:1,lessonId:'qa-removed-lesson'})),lessonKey);
        await page.reload({waitUntil:'domcontentloaded'}); await picker().getByRole('button').filter({hasText:nativeScope.lessons[0].title}).waitFor();
        assert.equal(await picker().getByRole('button').filter({hasText:nativeScope.lessons[0].title}).getAttribute('aria-current'),'step');
        await picker().getByRole('button').filter({hasText:nativeScope.lessons[1].title}).click();
    });
    const firstDraft='Study entry QA: explain the representation and show the working.',secondDraft='Study entry QA: this partial answer must remain editable.';
    await check('Partial practice review reports honest self-check counts and preserves unfinished answers',async()=>{
        await modes().getByRole('button',{name:'Practise',exact:true}).click(); await currentAnswer().waitFor();
        await currentAnswer().fill(firstDraft); await page.getByRole('button',{name:'Compare with solution',exact:true}).click(); await page.getByRole('button',{name:'↻ Revisit this question',exact:true}).click();
        await page.getByRole('button',{name:'Next question →',exact:true}).click(); await currentAnswer().fill(secondDraft);
        await page.getByRole('button',{name:'Review this practice',exact:true}).click(); await review().getByRole('heading',{name:'Your practice review',exact:true}).waitFor();
        for(const [label,count]of [['Written answers',2],['Not self-reviewed',nativeScope.questionCount-1],['Marked understood',0],['Marked revisit',1]]) assert.equal(normalize(await review().locator('dl > div').filter({has:page.getByText(label,{exact:true})}).locator('dd').innerText()),String(count));
        assert.ok((await review().innerText()).includes('rather than an exam score'));
        await review().getByRole('button',{name:'Continue practice',exact:true}).click(); assert.equal(await currentAnswer().inputValue(),secondDraft);
        await page.waitForFunction(({key,text})=>Object.values(JSON.parse(localStorage.getItem(key)||'{}').entries||{}).some(row=>row.draft===text),{key:practiceKey,text:secondDraft});
        await page.reload({waitUntil:'domcontentloaded'}); await currentAnswer().waitFor(); assert.equal(await currentAnswer().inputValue(),secondDraft);
    });
    await check('Review actions reopen flagged questions and return to the selected teaching lesson',async()=>{
        await page.setViewportSize({width:390,height:844});
        await page.getByRole('button',{name:'Review this practice',exact:true}).click();
        await page.waitForFunction(()=>document.activeElement?.id==='practice-review-title');
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        await screenshot('practice-review-mobile');
        await review().getByRole('button',{name:/^Review flagged questions/}).click(); assert.equal(await currentAnswer().inputValue(),firstDraft);
        await page.getByRole('button',{name:'Review this practice',exact:true}).click(); await review().getByRole('button',{name:'Back to study materials',exact:true}).click();
        await picker().getByRole('button').filter({hasText:nativeScope.lessons[1].title}).waitFor(); assert.equal(await picker().getByRole('button').filter({hasText:nativeScope.lessons[1].title}).getAttribute('aria-current'),'step');
        await page.setViewportSize({width:1365,height:900});
    });
    let worksheetHref;
    await check('A topic worksheet opens one native chapter with maximum-mark controls and no generation',async()=>{
        const worksheet=page.getByRole('link',{name:'Create worksheet',exact:true}); worksheetHref=await worksheet.getAttribute('href'); unwrapStudyDestination(worksheetHref);
        await worksheet.click(); await page.getByRole('combobox',{name:/^Course for question scope/}).waitFor();
        await until('Selected native worksheet course',async()=>await page.getByRole('combobox',{name:/^Course for question scope/}).inputValue()===nativeScope.courseId);
        const scope=page.getByRole('group',{name:'Course and chapter boundaries',exact:true});
        assert.equal(await scope.locator('input[type="checkbox"]:checked').count(),1);
        assert.equal(await scope.getByRole('checkbox',{name:new RegExp(escape(nativeScope.chapter.title))}).isChecked(),true);
        const max=page.getByLabel(/^Total marks \(paper maximum\)/); await max.fill('40'); assert.equal(await max.inputValue(),'40');
        assert.equal(report.aiRequests,0); await screenshot('worksheet-desktop');
        await page.setViewportSize({width:390,height:844});
        const chapter=scope.getByRole('checkbox',{name:new RegExp(escape(nativeScope.chapter.title))});
        await chapter.scrollIntoViewIfNeeded();
        const [box,text]=await Promise.all([chapter.boundingBox(),chapter.locator('..').locator('span').first().boundingBox()]);
        assert.ok(box&&text&&box.width<=24&&box.height<=24&&Math.abs(box.y-text.y)<=8,'Chapter checkbox and label must form a compact row.');
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        assert.equal(await max.inputValue(),'40'); await screenshot('worksheet-mobile');
        await page.setViewportSize({width:1365,height:900});
        const back=page.getByRole('link',{name:'Back to topic',exact:true});
        assert.equal(new URL(await back.getAttribute('href'),origin).pathname,'/exam-prep/a-level'); await back.click(); await picker().waitFor(); await assertUnitLocation('study');
    });
    await check('Paper discovery combines year, session, component and search while pairing exact answers',async()=>{
        const subjectId='focused-international-v1-subject-cambridge-9709-as-mathematics';
        const papers=papersForScope(officialPaperCatalog,{examType:'A-level',subjectId}); assert.ok(papers.length>=3);
        await page.goto(origin+prepHref('a-level',subjectId,null,'study'),{waitUntil:'domcontentloaded'});
        await page.locator('summary').filter({hasText:/Official papers/}).click();
        const panel=page.getByRole('region',{name:'Official papers and samples',exact:true}); await panel.getByRole('searchbox',{name:'Find a paper or sample',exact:true}).waitFor();
        assert.equal(await panel.getByRole('article').count(),papers.length);
        const selected=papers.find(row=>row.year&&row.session&&row.paperCode); assert.ok(selected);
        await panel.getByRole('combobox',{name:'Year',exact:true}).selectOption(String(selected.year));
        await panel.getByRole('combobox',{name:'Session',exact:true}).selectOption(selected.session);
        await panel.getByRole('combobox',{name:'Paper code',exact:true}).selectOption(selected.paperCode);
        await panel.getByRole('searchbox',{name:'Find a paper or sample',exact:true}).fill(selected.paperCode);
        const card=panel.getByRole('article').filter({has:page.getByRole('heading',{name:selected.title,exact:true})}); await card.waitFor();
        assert.equal(await card.getByRole('link',{name:'Open official paper: '+selected.title,exact:true}).getAttribute('href'),officialResourceURL(selected.url));
        assert.equal(await card.getByRole('link',{name:'Mark scheme / answers: '+selected.title,exact:true}).getAttribute('href'),officialResourceURL(selected.markSchemeUrl));
        await panel.getByRole('searchbox',{name:'Find a paper or sample',exact:true}).fill('qa no matching paper '+fixture.suffix);
        await panel.getByText('No official resources match these filters.',{exact:true}).waitFor(); assert.equal(await panel.getByRole('article').count(),0);
        await panel.getByRole('button',{name:'Clear filters',exact:true}).click(); assert.equal(await panel.getByRole('article').count(),papers.length);
        await page.setViewportSize({width:390,height:844}); await panel.scrollIntoViewIfNeeded();
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)); await screenshot('paper-filters-mobile');
    });
    await check('Mobile topic actions remain reachable without horizontal overflow',async()=>{
        await page.goto(origin+subjectHref,{waitUntil:'domcontentloaded'}); await page.getByRole('button',{name:'Practise: '+nativeScope.unit.name,exact:true}).waitFor();
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)); await screenshot('topics-mobile');
    });
    await page.setViewportSize({width:1365,height:900});
    await check('Native qualification catalogs stay scoped and an explicit IELTS course link aligns a saved SAT focus',async()=>{
        await page.goto(origin+'/courses?tab=catalog',{waitUntil:'domcontentloaded'});
        const focus=page.locator('#course-workspace-focus'); await focus.waitFor();
        await page.getByRole('button',{name:'Browse catalog',exact:true}).click();
        for(const id of ['ielts','sat']) {
            await focus.selectOption(id);
            const expected=nativeScope.focusCourses[id].map(row=>normalize(row.title)).sort();
            await until('Only native '+id+' course cards',async()=>digest((await page.locator('article h2').allTextContents()).map(normalize).sort())===digest(expected));
            assert.equal(await page.locator('#workspace-focus').inputValue(),id,'Sidebar and catalog must share one focus preference.');
        }
        const target=nativeScope.focusCourses.ielts[0];
        await page.goto(origin+'/courses?course='+encodeURIComponent(target.id),{waitUntil:'domcontentloaded'});
        await page.getByRole('heading',{level:1,name:target.title,exact:true}).waitFor();
        assert.equal(await page.locator('#course-workspace-focus').inputValue(),'ielts');
        assert.equal(await page.locator('#workspace-focus').inputValue(),'ielts');
        await page.reload({waitUntil:'domcontentloaded'}); await page.getByRole('heading',{level:1,name:target.title,exact:true}).waitFor();
        assert.equal(await page.locator('#course-workspace-focus').inputValue(),'ielts');
        await screenshot('qualification-course-deep-link');
    });
    await check('A student with no enrollments sees no course flashcard decks in either a qualification or All learning',async()=>{
        const native=await fetch(databaseURL+'/rest/v1/prep_flashcards?select=id&user_id=is.null',{headers:{apikey:process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,Authorization:'Bearer '+accessToken},signal:AbortSignal.timeout(30000)});
        assert.equal(native.status,200); assert.deepEqual(await native.json(),[],'Native RLS must withhold shared course cards before enrollment.');
        await page.goto(origin+'/flashcards',{waitUntil:'domcontentloaded'});
        const focus=page.locator('#flashcard-workspace-focus'); await focus.waitFor();
        const empty=page.getByText('Enroll in a course to unlock its flashcard topics. You can create personal cards any time.',{exact:true});
        await empty.waitFor(); assert.equal(await focus.inputValue(),'ielts');
        for(const id of ['all','sat']) {
            await focus.selectOption(id); await empty.waitFor();
            assert.equal(await page.locator('button strong').count(),0,'Unenrolled course deck buttons must remain absent.');
            assert.equal(await page.getByRole('button',{name:/^Open deck/}).count(),1,'The private personal-card entry remains separate.');
        }
        await screenshot('unenrolled-flashcards');
    });
    await check('Classrooms focus removes course navigation and a direct catalog visit offers the classroom destination without course cards',async()=>{
        await page.locator('#workspace-focus').selectOption('classrooms');
        await page.waitForURL(url=>url.pathname==='/classes');
        const sidebar=page.locator('#workspace-sidebar');
        await until('Classrooms navigation boundary',async()=>await page.locator('#workspace-focus').inputValue()==='classrooms'&&await sidebar.locator('a[href="/classes"]').count()===1&&await sidebar.locator('a[href="/courses"]').count()===0);
        assert.equal(await sidebar.locator('a[href="/flashcards"]').count(),0);
        await page.goto(origin+'/courses?tab=catalog',{waitUntil:'domcontentloaded'});
        await page.getByRole('heading',{level:1,name:'Classrooms courses',exact:true}).waitFor();
        assert.equal(await page.locator('#course-workspace-focus').inputValue(),'classrooms');
        await page.getByRole('link',{name:'Open Classrooms',exact:true}).waitFor();
        assert.equal(await page.locator('article h2').count(),0);
        assert.equal(await page.locator('#workspace-sidebar a[href="/courses"]').count(),0);
        await screenshot('classrooms-navigation-boundary');
    });
    await check('Guests do not resume another account lesson and preserve the worksheet sign-in destination',async()=>{
        const guest=await browser.newContext({viewport:{width:390,height:844},locale:'en-US'});
        try {
            await guest.addInitScript(({key,id})=>{localStorage.setItem('focused_lang','en');localStorage.setItem(key,JSON.stringify({version:1,lessonId:id}));},{key:lessonKey,id:nativeScope.lessons[1].id});
            await installReadOnlyGuard(guest); const tab=await guest.newPage(); observe(tab); await tab.goto(origin+studyHref,{waitUntil:'domcontentloaded'});
            const lessons=tab.getByRole('navigation',{name:'Choose a lesson',exact:true}); await lessons.getByRole('button').filter({hasText:nativeScope.lessons[0].title}).waitFor();
            assert.equal(await lessons.getByRole('button').filter({hasText:nativeScope.lessons[0].title}).getAttribute('aria-current'),'step');
            await lessons.getByRole('button').filter({hasText:nativeScope.lessons[1].title}).click(); await tab.reload({waitUntil:'domcontentloaded'});
            await lessons.getByRole('button').filter({hasText:nativeScope.lessons[0].title}).waitFor(); assert.equal(await lessons.getByRole('button').filter({hasText:nativeScope.lessons[0].title}).getAttribute('aria-current'),'step');
            assert.equal(await tab.evaluate(()=>Object.keys(localStorage).filter(key=>key.startsWith('focused_lesson_v1:guest:')).length),0);
            const href=await tab.getByRole('link',{name:'Create worksheet',exact:true}).getAttribute('href');
            assert.equal(unwrapStudyDestination(href).href,unwrapStudyDestination(worksheetHref).href);
            await tab.getByRole('link',{name:'Create worksheet',exact:true}).click();
            await tab.waitForURL(url=>url.pathname==='/login'); const next=new URL(tab.url()).searchParams.get('next'); assert.equal(unwrapStudyDestination(next).href,unwrapStudyDestination(worksheetHref).href);
        } finally { await guest.close(); }
    });
    assert.deepEqual(report.blockedWrites,[],'The read-only browser attempted an unexpected write.');
    assert.equal(report.aiRequests,0,'Study entry must not invoke an AI feature.'); assert.deepEqual(report.runtimeErrors,[]); assert.deepEqual(report.serverErrors,[]);
    await context.close();
}
try {
    if (mode==='--cleanup') { fixture=JSON.parse(readFileSync(ledgerPath,'utf8')); await cleanupFixture(); }
    else { await verifyDeployment(); await check('Native study unit has multiple ordered lessons and an available question bank',probeStudyScope); await prepareFixture(); await nativeBrowser(); }
} catch(error) {
    if(!report.checks.some(row=>!row.passed)) report.checks.push({name:'Study entry native verification',passed:false,error:error.message.split('\n')[0].slice(0,220)});
    process.exitCode=1;
} finally {
    if(browser) await browser.close();
    if(fixture&&!report.fixtureCleaned) try { await cleanupFixture(); } catch(error) { report.checks.push({name:'Guarded study-entry fixture cleanup',passed:false,error:error.message.split('\n')[0].slice(0,220)}); process.exitCode=1; }
    writeFileSync(prefix+'-results.json',JSON.stringify(report,null,2));
    console.log(JSON.stringify({passed:report.checks.filter(row=>row.passed).length,total:report.checks.length,originalProfilesPreserved:report.originalProfilesPreserved,originalEnrollmentsPreserved:report.originalEnrollmentsPreserved,fixtureCleaned:report.fixtureCleaned,aiRequests:report.aiRequests,report:prefix+'-results.json',failures:report.checks.filter(row=>!row.passed)},null,2));
}
