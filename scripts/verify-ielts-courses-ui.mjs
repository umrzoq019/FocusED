// Guest production-browser verification. No accounts, provider calls or cloud writes.
// Remote runs require FOCUSED_EXPECTED_DEPLOYMENT=dpl_... for HTML identity checks.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { ieltsWritingMocks, writingRubric } from '../content/ielts-writing-mocks.mjs';
import { FULL_IELTS_LISTENING } from '../content/ielts-listening-full.mjs';
import { NATIONAL_COURSE_LESSONS } from '../content/national-course-foundations.mjs';
import { nationalCourseCatalog } from '../app/lib/national-course-catalog.mjs';
import { writingStorageKey, writingWordCount } from '../app/lib/ielts-writing.mjs';
import { fullListeningStorageKey } from '../app/lib/full-listening.mjs';

const require = createRequire(import.meta.url), { chromium } = require('playwright');
const origin = process.env.FOCUSED_PUBLIC_TEST_URL || 'http://127.0.0.1:3000';
assert.ok(['http://127.0.0.1:3000', 'https://focused-edu.vercel.app'].includes(origin), 'Use the local production server or the FocusED production domain.');
const deployment = process.env.FOCUSED_EXPECTED_DEPLOYMENT;
if (origin.startsWith('https:')) assert.match(deployment || '', /^dpl_[A-Za-z0-9]+$/, 'Pin remote verification to the expected Vercel deployment.');
const output = '.codex-temp/ielts-courses-ui';
mkdirSync(output, { recursive: true });
const results = [], errors = [], blockedWrites = [], documents = [];
let failure, unauthorizedRequests = 0;
const browser = await chromium.launch({
    executablePath: process.env.FOCUSED_BROWSER_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox'], headless: true,
    proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } : undefined,
});
try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'en-GB', serviceWorkers: 'block' });
    // Block every browser write, including Supabase, app APIs and analytics.
    // The sole deliberately unauthenticated APIRequestContext request below is
    // separately bounded and must fail before any provider or persistence call.
    await context.route('**/*', route => {
        const request = route.request();
        if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method())) {
            blockedWrites.push({ method: request.method(), url: new URL(request.url()).origin + new URL(request.url()).pathname });
            return route.abort();
        }
        return route.continue();
    });
    await context.addInitScript(() => localStorage.setItem('focused_lang', 'en'));
    const page = await context.newPage();
    page.setDefaultTimeout(45_000);
    page.on('pageerror', error => errors.push(error.message));
    const identity = async response => {
        assert.ok(response, 'A document response is required.');
        assert.equal(response.status(), 200, response.url());
        if (deployment) assert.ok((await response.text()).includes(`data-dpl-id="${deployment}"`), 'Document must come from the pinned deployment: ' + response.url());
        documents.push(new URL(response.url()).pathname);
    };
    const visit = async path => identity(await page.goto(origin + path, { waitUntil: 'domcontentloaded', timeout: 90_000 }));
    const refresh = async () => identity(await page.reload({ waitUntil: 'domcontentloaded', timeout: 90_000 }));
    const check = (name, detail = {}) => { results.push({ name, ...detail }); console.log('PASS ' + name); };
    const screenshot = name => page.screenshot({ path: output + '/' + name + '.png', fullPage: true });
    const contained = async label => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), label + ' must fit the viewport.');
    const writingMock = ieltsWritingMocks[0], writingPath = '/mock-exams/writing/' + writingMock.id;
    const writingKey = writingStorageKey('guest', writingMock);
    const listeningKey = fullListeningStorageKey('guest', FULL_IELTS_LISTENING.slug);
    const savedAttempt = key => page.evaluate(key => JSON.parse(sessionStorage.getItem(key))?.attempt, key);

    await visit('/mock-exams/ielts');
    await page.getByRole('navigation', { name: 'Choose an IELTS skill', exact: true }).waitFor();
    const readingLinks = page.locator('#reading h3 a[href^="/mock-exams/ielts-academic-reading-full-"]');
    const writingLinks = page.locator('#writing h3 a[href^="/mock-exams/writing/academic-writing-"]');
    assert.equal(await readingLinks.count(), 3);
    assert.equal(new Set(await readingLinks.evaluateAll(links => links.map(link => link.getAttribute('href')))).size, 3);
    assert.equal(await writingLinks.count(), 3);
    assert.deepEqual(await writingLinks.evaluateAll(links => links.map(link => link.getAttribute('href')).sort()), ieltsWritingMocks.map(mock => '/mock-exams/writing/' + mock.id).sort());
    await page.locator('#speaking').getByText('COMING SOON', { exact: true }).waitFor();
    assert.ok(await page.locator('a[href="/mock-exams/listening-full"]').count());
    check('IELTS centre exposes three full Reading papers, three Writing papers, full Listening and Speaking coming soon.');

    await visit(writingPath);
    await page.getByRole('button', { name: 'Start 60-minute Writing', exact: true }).click();
    const writingRoom = page.locator('[data-writing-status="active"]');
    await writingRoom.waitFor();
    await page.getByRole('img', { name: /Main form of transport to college/ }).waitFor();
    assert.ok(await page.getByRole('table').count(), 'Task 1 has accessible exact chart data.');
    const task1 = 'The chart compares four transport choices among college students in two different years.';
    const task2 = 'Schools should teach practical skills alongside academic subjects because both support independent adult life.';
    const editedTask1 = task1 + ' Cycling increased while bus and car use declined.';
    await page.getByRole('textbox', { name: 'Your response · Task 1', exact: true }).fill(task1);
    await page.getByRole('region', { name: 'Task 1 response', exact: true }).getByText(writingWordCount(task1) + ' words', { exact: true }).waitFor();
    await page.getByRole('navigation', { name: 'Writing tasks', exact: true }).getByRole('button', { name: /^Task 2/ }).click();
    await page.getByRole('textbox', { name: 'Your response · Task 2', exact: true }).fill(task2);
    await page.getByRole('region', { name: 'Task 2 response', exact: true }).getByText(writingWordCount(task2) + ' words', { exact: true }).waitFor();
    await page.getByRole('navigation', { name: 'Writing tasks', exact: true }).getByRole('button', { name: /^Task 1/ }).click();
    assert.equal(await page.getByRole('textbox', { name: 'Your response · Task 1', exact: true }).inputValue(), task1);
    await page.getByRole('textbox', { name: 'Your response · Task 1', exact: true }).fill(editedTask1);
    await page.waitForFunction(({ key, text }) => JSON.parse(sessionStorage.getItem(key))?.attempt.task1 === text, { key: writingKey, text: editedTask1 });
    const originalWriting = await savedAttempt(writingKey);
    assert.equal(originalWriting.deadline - originalWriting.startedAt, 60 * 60_000);
    await refresh();
    await page.getByText('Your responses were recovered in this tab. The original timed deadline continues.', { exact: true }).waitFor();
    assert.equal(await page.getByRole('textbox', { name: 'Your response · Task 1', exact: true }).inputValue(), editedTask1);
    await page.getByRole('timer', { name: 'Writing time remaining', exact: true }).waitFor();
    const recoveredWriting = await savedAttempt(writingKey);
    assert.equal(recoveredWriting.deadline, originalWriting.deadline);
    assert.equal(recoveredWriting.startedAt, originalWriting.startedAt);
    assert.equal(recoveredWriting.task2, task2);
    await screenshot('writing-desktop');
    check('Guest Writing displays Task 1 chart/data, updates both word counts, retains edits and preserves the original timed deadline after refresh.');

    await page.getByRole('button', { name: 'Finish Writing', exact: true }).click();
    await page.getByRole('region', { name: 'Confirm Writing submission', exact: true }).getByRole('button', { name: 'Submit Writing', exact: true }).click();
    await page.locator('[data-writing-status="review"]').waitFor();
    assert.equal(await page.getByRole('textbox', { name: 'Your response · Task 1', exact: true }).getAttribute('readonly'), '');
    for (const criterion of writingRubric) await page.getByRole('heading', { name: criterion.label, exact: true }).waitFor();
    const signIn = page.getByRole('link', { name: 'Sign in for estimated feedback →', exact: true });
    assert.equal(await signIn.getAttribute('href'), '/login?next=' + encodeURIComponent(writingPath + '#review'));
    await page.getByText(/An AI estimate is not an official IELTS band/).waitFor();
    // APIRequestContext intentionally bypasses the browser write blocker. It has
    // no signed-in credentials, is called once, and is expected to return 401.
    unauthorizedRequests++;
    assert.equal(unauthorizedRequests, 1);
    const denied = await context.request.post(origin + '/api/ielts-writing-feedback', { headers: { authorization: '', cookie: '' }, data: { setId: writingMock.id, task1: editedTask1, task2 }, maxRedirects: 0 });
    assert.equal(denied.status(), 401, 'Guest feedback must stop at authentication before AI/provider or credit writes.');
    check('Writing submission becomes read-only, supplies four self-check criteria and provisional feedback/sign-in guidance; the unauthenticated feedback endpoint returns 401.');

    await visit('/mock-exams/listening-full');
    await page.waitForFunction(() => { const audio = document.querySelector('audio'); return audio?.readyState >= 1 && Number.isFinite(audio.duration); }, null, { timeout: 120_000 });
    const audioMetadata = await page.locator('audio').evaluate(audio => ({ duration: audio.duration, src: audio.currentSrc, controls: audio.controls }));
    assert.ok(Math.abs(audioMetadata.duration - 1779.278367) <= 2, 'The actual complete MP3 must contain about 1,779 seconds of audio.');
    assert.equal(new URL(audioMetadata.src).pathname, FULL_IELTS_LISTENING.audio);
    assert.equal(audioMetadata.controls, false, 'Once-only exam mode hides seek/replay controls.');
    await page.getByRole('button', { name: 'Use Study mode', exact: true }).click();
    await page.locator('[data-full-listening-phase="study"]').waitFor();
    assert.equal(await page.locator('audio').evaluate(audio => audio.controls), true);
    const questionNumbers = [];
    for (let part = 1; part <= 4; part++) {
        await page.getByRole('navigation', { name: 'Listening paper parts', exact: true }).getByRole('button', { name: new RegExp('^Part ' + part) }).click();
        const questions = page.getByRole('region', { name: `Part ${part} questions`, exact: true });
        await questions.waitFor();
        const headings = await questions.getByRole('heading', { name: /^Question \d+$/ }).allTextContents();
        assert.equal(headings.length, 10);
        questionNumbers.push(...headings.map(text => Number(text.replace('Question ', ''))));
        const transcript = page.locator('details').filter({ has: page.locator('summary', { hasText: `Part ${part} transcript` }) });
        await transcript.locator('summary').click();
        assert.ok(await transcript.locator('p').count() > 2, 'Study mode exposes the authored transcript for part ' + part);
    }
    assert.deepEqual(questionNumbers, Array.from({ length: 40 }, (_, index) => index + 1));
    await screenshot('listening-study-desktop');
    check('Full Listening loads the actual 1,779-second MP3 and all 40 questions across four parts, with replay controls and complete transcripts in Study mode.', { audioDurationSeconds: audioMetadata.duration });

    await page.getByRole('button', { name: 'Start a new exam', exact: true }).click();
    await page.getByRole('region', { name: 'Confirm Listening restart', exact: true }).getByRole('button', { name: 'Clear and restart', exact: true }).click();
    await page.locator('[data-full-listening-phase="ready"]').waitFor();
    await page.getByRole('button', { name: 'Start full Listening exam', exact: true }).click();
    await page.locator('[data-full-listening-phase="playing"]').waitFor();
    await page.waitForFunction(() => document.querySelector('audio')?.currentTime > .3);
    assert.equal(await page.locator('audio').evaluate(audio => audio.controls), false);
    const answer = page.getByRole('region', { name: 'Part 1 questions', exact: true }).getByRole('textbox', { name: 'Your answer', exact: true }).first();
    await answer.fill('browser guest recovery');
    await page.waitForFunction(key => JSON.parse(sessionStorage.getItem(key))?.attempt.answers['fl1-1'] === 'browser guest recovery', listeningKey);
    const originalListening = await savedAttempt(listeningKey);
    assert.equal(originalListening.heardFull, false);
    await refresh();
    await page.locator('[data-full-listening-phase="interrupted"]').waitFor();
    await page.getByRole('button', { name: 'Keep responses in Study mode', exact: true }).waitFor();
    assert.equal(await answer.inputValue(), 'browser guest recovery');
    const interruptedListening = await savedAttempt(listeningKey);
    assert.equal(interruptedListening.deadline, originalListening.deadline);
    assert.equal(interruptedListening.heardFull, false);
    assert.equal(await page.getByRole('button', { name: 'Start full Listening exam', exact: true }).count(), 0);
    await screenshot('listening-interrupted-desktop');
    check('Listening starts real once-only playback; refreshing retains the answer and original deadline while marking the attempt interrupted, without seeking to the end.');

    await visit('/national-library');
    const cards = page.locator('#tayyorgarlik-kurslari [data-national-course]');
    assert.equal(await cards.count(), 3);
    for (const course of nationalCourseCatalog) {
        const card = page.locator(`[data-national-course="${course.key}"]`);
        await card.getByRole('heading', { name: course.title, exact: true }).waitFor();
        assert.equal(await card.locator('a').filter({ hasText: 'Darsni boshlash' }).getAttribute('href'), course.studyHref);
    }
    const lessonReads = [];
    const readerFor = () => page.getByRole('article').filter({ has: page.getByRole('group', { name: 'Study tools', exact: true }) });
    for (const course of nationalCourseCatalog) {
        for (const lesson of course.lessons) {
            const source = NATIONAL_COURSE_LESSONS.find(source => source.title === lesson.title);
            assert.ok(source, 'Catalog lesson has an authored source.');
            await visit(`/exam-prep/dtm?subject=${course.subjectId}&unit=${lesson.unitId}&view=study`);
            const reader = readerFor();
            await reader.getByRole('group', { name: 'Study tools', exact: true }).waitFor();
            await reader.getByRole('heading', { name: source.body.match(/^## (.+)$/m)[1], exact: true }).waitFor();
            await reader.getByRole('heading', { name: /^Worked example 1:/ }).waitFor();
            assert.ok((await reader.innerText()).length > 1500, 'A published lesson must contain its teaching text and examples, beyond catalog/specification text.');
            lessonReads.push(lesson.unitId);
        }
    }
    assert.equal(new Set(lessonReads).size, 9);
    check('Three national preparation cards link to nine published lessons with actual explanations and worked examples.', { publishedLessonsRead: lessonReads.length });

    const math = nationalCourseCatalog[0];
    await visit(math.studyHref);
    let reader = readerFor();
    await reader.getByRole('group', { name: 'Study tools', exact: true }).waitFor();
    assert.ok(await reader.locator('math mfrac').count() > 0, 'Fractions must be semantic MathML, rather than raw TeX.');
    const originalExample = reader.getByRole('heading', { name: 'Worked example 1: jami miqdorni tiklash', exact: true });
    await originalExample.waitFor();
    await reader.getByRole('button', { name: /^(?:Visual explanation|Vizual tushuntirish)(?:\s*\d+)?$/ }).click();
    const fraction = reader.locator('[data-lesson-visual="fraction"]').first();
    await fraction.waitFor();
    // Authored national visuals can use the lesson's Uzbek labels while the
    // surrounding reader follows the learner's English interface language.
    const numerator = fraction.getByRole('slider', { name: /^(?:Numerator|Surat)(?:\s*\d+)?$/ });
    const initialValue = await numerator.inputValue(), initialFigure = await fraction.getByRole('img').getAttribute('aria-label');
    await numerator.focus();
    await numerator.press(Number(initialValue) < Number(await numerator.getAttribute('max')) ? 'ArrowRight' : 'ArrowLeft');
    assert.notEqual(await numerator.inputValue(), initialValue);
    assert.notEqual(await fraction.getByRole('img').getAttribute('aria-label'), initialFigure, 'Changing the control must change the visual model.');
    assert.equal(await originalExample.isVisible(), false);
    await reader.getByRole('button', { name: /^(?:Full lesson|To[ʻ‘’']liq dars)$/ }).click();
    await originalExample.waitFor();
    assert.ok(await reader.locator('math mfrac').count() > 0);
    await screenshot('national-fractions-desktop');
    await visit(`/exam-prep/dtm?subject=${math.subjectId}&unit=${math.lessons[2].unitId}&view=study`);
    reader = readerFor();
    await reader.getByRole('group', { name: 'Study tools', exact: true }).waitFor();
    assert.ok(await reader.locator('math mi').filter({ hasText: /^θ$/ }).count() > 0, 'Trigonometry uses the actual theta symbol in MathML.');
    await reader.getByRole('button', { name: /^(?:Visual explanation|Vizual tushuntirish)(?:\s*\d+)?$/ }).click();
    const triangle = reader.locator('[data-lesson-visual="right-triangle"]').first();
    await triangle.waitFor();
    assert.ok((await triangle.getByRole('img').textContent()).includes('θ'));
    check('National Maths renders fractions and θ correctly; Visual explanation sliders change the model and Full lesson restores the original worked examples.');

    await page.setViewportSize({ width: 390, height: 844 });
    for (const [name, path, ready] of [
        ['ielts-centre-mobile', '/mock-exams/ielts', () => page.getByRole('navigation', { name: 'Choose an IELTS skill', exact: true })],
        ['writing-mobile', writingPath, () => page.locator('[data-writing-status="review"]')],
        ['listening-mobile', '/mock-exams/listening-full', () => page.locator('[data-full-listening-phase="interrupted"]')],
        ['national-mobile', math.studyHref, () => readerFor().getByRole('group', { name: 'Study tools', exact: true })],
    ]) {
        await visit(path);
        await ready().waitFor();
        await contained(name);
        await screenshot(name);
    }
    assert.deepEqual(errors, [], 'New flows must not produce uncaught browser errors.');
    assert.equal(unauthorizedRequests, 1);
    check('IELTS centre, Writing review, interrupted Listening and the national lesson remain contained at 390px, with no uncaught browser errors.');
} catch (error) {
    failure = { message: error.message, stack: error.stack };
    throw error;
} finally {
    writeFileSync(output + '/results.json', JSON.stringify({ origin, deployment: deployment || null, results, documents, errors, blockedWrites, unauthorizedRequests, failure }, null, 2));
    await browser.close();
}
