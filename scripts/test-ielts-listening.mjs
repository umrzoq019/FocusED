import * as practiceRecall from '../app/lib/practice-recall.mjs';
import * as examLayout from '../app/lib/ielts-exam-layout.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import * as content from '../content/ielts-listening-practice.mjs';
import * as helpers from '../app/lib/ielts-listening.mjs';
import { buildIeltsListeningTables, planIeltsListeningImport } from './lib/ielts-listening-import.mjs';

test('The listening bank contains eighteen distinct original questions in one existing unit', () => {
    const tables = buildIeltsListeningTables();
    assert.equal(tables.prep_questions.length, 18); assert.equal(tables.prep_materials.length, 3); assert.equal(tables.course_lectures.length, 3);
    assert.equal(new Set(tables.prep_questions.map(row => row.id)).size, 18);
    assert.ok(tables.prep_questions.every(row => row.unit_id === content.IELTS_LISTENING_UNIT));
    for (const set of content.IELTS_LISTENING_SETS) {
        const questions = helpers.parseListeningBank(set, tables.prep_questions.filter(row => row.id.startsWith(content.IELTS_LISTENING_VERSION + '-' + set.key + '-')));
        assert.equal(questions.length, 6); assert.ok(set.transcript.split(/\s+/).length > 200);
        const answers = Object.fromEntries(questions.map(question => [question.key, question.answers[0].toUpperCase()]));
        assert.equal(helpers.scoreListening(questions, answers).filter(row => row.correct).length, 6);
        assert.equal(helpers.scoreListening(questions, {}).filter(row => row.correct).length, 0);
    }
    assert.equal(content.IELTS_LISTENING_SETS[1].locations.length, 6);
});

test('Published administrator corrections are read; missing/malformed records fail closed', () => {
    const set = content.IELTS_LISTENING_SETS[0], rows = content.listeningQuestionRows().slice(0, 6);
    const changed = rows.map((row, index) => index ? row : { ...row, question: set.title + '\n' + set.instructions + '\n\nChanged prompt ____', answer: 'Answer: corrected\n\nAdministrator explanation of the revised answer.' });
    const result = helpers.parseListeningBank(set, changed);
    assert.equal(result[0].prompt, 'Changed prompt ____'); assert.deepEqual(result[0].answers, ['corrected']);
    assert.throws(() => helpers.parseListeningBank(set, rows.slice(1)), /unavailable/);
    assert.throws(() => helpers.parseListeningBank(set, rows.map((row, i) => i ? row : { ...row, unit_id: 'elsewhere' })), /unavailable/);
    assert.throws(() => helpers.parseListeningBank(set, rows.map((row, i) => i ? row : { ...row, answer: 'Broken answer' })), /format/);
    const tables = buildIeltsListeningTables(), edited = { ...tables.prep_questions[0], question: 'Admin edit', answer: 'Admin key' };
    assert.equal(planIeltsListeningImport(tables, { prep_questions: [edited] })[0].preservedRows, 1);
    assert.throws(() => planIeltsListeningImport(tables, { prep_questions: [{ ...edited, unit_id: 'moved' }] }), /moved/);
});

test('Deadline arithmetic closes at zero and answer normalisation keeps meaningful differences', () => {
    assert.equal(helpers.listeningRemaining(2000, 1000), 1); assert.equal(helpers.listeningRemaining(2000, 2001), 0);
    assert.equal(helpers.listeningClock(120), '2:00'); assert.equal(helpers.listeningClock(9), '0:09');
    assert.equal(helpers.normaliseListeningAnswer('  Willow. '), 'willow');
    assert.notEqual(helpers.normaliseListeningAnswer('notebooks'), helpers.normaliseListeningAnswer('notebook'));
});

test('Late answer callbacks cannot extend an expired attempt while its old UI is still rendered', () => {
    const previous = { date: '19' }, staleReview = { mode: 'exam', phase: 'review', deadline: 2000, now: 2000 };
    assert.equal(helpers.updateListeningAnswer(previous, 'date', '18', staleReview), previous);
    assert.equal(helpers.listeningActionAllowed(staleReview, 'finish'), false);
    assert.equal(helpers.listeningDeadlineExpired(staleReview), true);
    assert.equal(helpers.updateListeningAnswer(previous, 'date', '18', { ...staleReview, now: 5000 }), previous);
    const beforeDeadline = { ...staleReview, now: 1999 };
    assert.equal(helpers.updateListeningAnswer(previous, 'date', '18', beforeDeadline).date, '18');
    assert.equal(helpers.listeningActionAllowed(beforeDeadline, 'finish'), true);
    // A queued callback must inspect the current clock again inside the updater.
    const queued = context => helpers.updateListeningAnswer(previous, 'date', '18', context);
    assert.equal(queued({ ...beforeDeadline, now: 2001 }), previous);
    for (const phase of ['ready', 'starting', 'interrupted', 'finished', 'disposed']) {
        const context = { ...beforeDeadline, phase, audioPlaying: true };
        assert.equal(helpers.updateListeningAnswer(previous, 'date', '18', context), previous);
        assert.equal(helpers.listeningActionAllowed(context, 'finish'), false);
    }
    assert.equal(helpers.updateListeningAnswer(previous, 'date', '18', { ...beforeDeadline, phase: 'playing', audioPlaying: false }), previous);
    assert.equal(helpers.updateListeningAnswer(previous, 'date', '18', { ...beforeDeadline, phase: 'playing', audioPlaying: true }).date, '18');
    assert.equal(helpers.updateListeningAnswer(previous, 'date', '18', { ...staleReview, mode: 'study', phase: 'ready' }).date, '18');
    assert.equal(helpers.updateListeningAnswer(previous, 'date', '18', { ...staleReview, mode: 'study', phase: 'finished' }), previous);
    const ui = readFileSync(new URL('../app/components/IeltsListeningPractice.js', import.meta.url), 'utf8');
    assert.equal((ui.match(/onChange=\{event => changeAnswer\(item.key, event.target.value\)\}/g) || []).length, 3);
    assert.ok(ui.includes("onClick={finish}") && ui.includes('updateListeningAnswer(previous, key, value, attemptContext())'));
});

test('Real audio manifests match playable MP3 assets and the authored transcript', () => {
    const manifestPath = new URL('../public/audio/ielts-listening/manifest.json', import.meta.url);
    assert.ok(existsSync(manifestPath), 'Render the original audio before releasing the listening lab.');
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
    assert.equal(manifest.tracks.length, 3);
    for (const set of content.IELTS_LISTENING_SETS) {
        const track = manifest.tracks.find(row => row.key === set.key), bytes = readFileSync(new URL('../public' + set.audio, import.meta.url));
        assert.ok(track.seconds > 60 && track.seconds < 360); assert.ok(bytes.length > 100000);
        assert.equal(createHash('sha256').update(bytes).digest('hex'), track.sha256);
        assert.equal(createHash('sha256').update(set.transcript).digest('hex'), track.transcriptSha256);
        assert.ok(bytes.subarray(0, 3).toString() === 'ID3' || bytes[0] === 255);
    }
});

test('Listening UI starts with explicit scope, a native player and no visible answer key', async () => {
    const require = createRequire(import.meta.url), swc = require('next/dist/build/swc'); await swc.loadBindings();
    const { code } = await swc.transform(readFileSync(new URL('../app/components/IeltsListeningPractice.js', import.meta.url), 'utf8'), { filename: 'IeltsListeningPractice.js', jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } }, module: { type: 'commonjs' } });
    const module = { exports: {} };
    vm.runInNewContext(code, { module, exports: module.exports, require: name => name.endsWith('practice-recall.mjs') ? practiceRecall : name.endsWith('useExamRoom') ? { __esModule: true, default: () => {} } : name.endsWith('PracticeReportButton') ? { __esModule: true, default: () => null } : name.endsWith('practice-report.mjs') ? { listeningReportItems: () => [] } : name.endsWith('ielts-exam-layout.mjs') ? examLayout : name.endsWith('supabase') ? { supabase: {} } : name.endsWith('ielts-listening-practice.mjs') ? content : name.endsWith('ielts-listening.mjs') ? helpers : name.endsWith('.module.css') ? { __esModule: true, default: new Proxy({}, { get: (_, key) => String(key) }) } : require(name) });
    const React = require('react'), { renderToStaticMarkup } = require('react-dom/server');
    const html = renderToStaticMarkup(React.createElement(module.exports.default, { actor: 'test-actor' }));
    assert.ok(html.includes('<audio') && html.includes('preload="metadata"') && html.includes('visitor-booking.mp3'));
    assert.ok(html.includes('do not form a full IELTS Listening paper') && html.includes('Once-only timed practice'));
    assert.ok(!html.includes('Accepted answer:') && !html.includes('band 9'));
});
