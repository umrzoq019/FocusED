import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { FULL_IELTS_LISTENING as exam, fullListeningQuestions } from '../content/ielts-listening-full.mjs';
import { createFullListeningAttempt, endFullListeningAudio, finishFullListeningChecking, fullListeningCanAnswer, fullListeningClock, fullListeningResult, fullListeningRevision, fullListeningStorageKey, interruptFullListeningAttempt, restoreFullListeningAttempt, saveFullListeningAttempt, startFullListeningAttempt, tickFullListeningAttempt, updateFullListeningAnswer } from '../app/lib/full-listening.mjs';

const duration = exam.audioDurationSeconds, start = 1_000_000;
const playing = () => startFullListeningAttempt({ ...createFullListeningAttempt(), phase: 'starting' }, duration, start);
const audioEnd = start + Math.ceil(duration * 1000);
const checking = () => endFullListeningAudio(playing(), audioEnd);

test('Full paper has four ordered parts, forty unique questions, supported groups and literal script evidence', () => {
    assert.equal(exam.parts.length, 4); assert.equal(fullListeningQuestions.length, 40); assert.equal(exam.checkSeconds, 120);
    assert.deepEqual(fullListeningQuestions.map(q => q.number), Array.from({ length: 40 }, (_, i) => i + 1));
    assert.equal(new Set(fullListeningQuestions.map(q => q.id)).size, 40);
    exam.parts.forEach((part, index) => {
        assert.equal(part.number, index + 1); assert.equal(part.questions.length, 10);
        const spoken = part.script.map(segment => segment.text).join('\n');
        const covered = part.questionGroups.flatMap(group => part.questions.filter(q => q.number >= group.from && q.number <= group.to).map(q => q.number));
        assert.deepEqual(covered, part.questions.map(q => q.number));
        for (const q of part.questions) {
            assert.ok(['text', 'choice', 'match'].includes(q.type));
            assert.ok(q.answers.length > 0 && q.answers.every(a => typeof a === 'string' && a.trim()));
            assert.ok(spoken.includes(q.evidence), `${q.id}: evidence must occur in the audible script`);
            if (q.type !== 'text') assert.ok(q.answers.every(a => /^[A-F]$/.test(a)));
        }
    });
});

test('Published MP3 is the complete original recording and every spoken segment matches the audio manifest', () => {
    const file = 'public' + exam.audio, audio = readFileSync(file);
    const manifest = JSON.parse(readFileSync('public/audio/ielts-listening-full/manifest.json'));
    assert.equal(createHash('sha256').update(audio).digest('hex'), '4d57d4d7c42f7433d05489176817bd9ae45df25b623b2fc7b3113643fdfc5e85');
    assert.equal(manifest.sha256, createHash('sha256').update(audio).digest('hex'));
    assert.equal(audio.length, manifest.bytes); assert.equal(audio.length, 14234478);
    assert.ok(manifest.seconds >= 25 * 60 && manifest.seconds <= 35 * 60); assert.equal(exam.audioDurationSeconds, manifest.seconds);
    const spoken = [...exam.introduction, ...exam.parts.flatMap(part => part.script.map(segment => ({ ...segment, part: part.number })))];
    assert.equal(spoken.length, manifest.segments.length);
    spoken.forEach((segment, index) => {
        assert.equal(manifest.segments[index].textSha256, createHash('sha256').update(segment.text).digest('hex'));
        assert.equal(manifest.segments[index].pauseSeconds, segment.pauseAfter || 0);
        assert.equal(manifest.segments[index].voice, segment.speaker === 'adviser' ? 'cori' : 'alba');
        assert.ok(manifest.segments[index].spokenSeconds > 0);
    });
    assert.equal(spoken.reduce((sum, s) => sum + s.text.trim().split(/\s+/).length, 0), 4708);
    assert.equal(manifest.spokenWords, 4708); assert.equal(manifest.intentionalPauseSeconds, 255);
    assert.deepEqual(exam.partAudioStarts, exam.parts.map(part => manifest.segments.find(segment => segment.part === part.number).start));
    const attribution = readFileSync('public' + exam.credits, 'utf8');
    for (const required of ['synthetic', 'en_GB-cori-medium', 'en_GB-alba-medium', 'University of Edinburgh', 'Attribution 4.0', 'public domain']) assert.ok(attribution.includes(required));
});

test('All accepted keys earn forty raw marks; omissions, wrong distractors and bad time variants earn none', () => {
    const answers = Object.fromEntries(fullListeningQuestions.map(q => [q.id, q.answers[0]]));
    assert.equal(fullListeningResult(exam, answers).correct, 40);
    assert.equal(fullListeningResult(exam, {}).correct, 0);
    for (const q of fullListeningQuestions) assert.equal(fullListeningResult(exam, { [q.id]: 'a deliberately incorrect answer' }).correct, 0);
    for (const answer of ['9:20', '9.20', '09:20', '9:20am', '9:20 am', '9:20 a.m.']) assert.equal(fullListeningResult(exam, { 'fl1-7': answer }).correct, 1, answer);
    for (const answer of ['9:10', '9:20 pm', '9:30']) assert.equal(fullListeningResult(exam, { 'fl1-7': answer }).correct, 0, answer);
    assert.equal(fullListeningResult(exam, { 'fl1-29': 'meter' }).correct, 1);
    assert.equal(fullListeningResult(exam, { 'fl1-29': 'metre' }).correct, 0);
});

test('An exam starts only after valid complete audio metadata and uses its original duration plus two minutes', () => {
    const ready = createFullListeningAttempt();
    assert.equal(startFullListeningAttempt(ready, duration, start), ready);
    for (const invalid of [NaN, Infinity, -1, 60, 2500]) {
        const starting = { ...ready, phase: 'starting' };
        assert.equal(startFullListeningAttempt(starting, invalid, start), starting);
    }
    const attempt = playing();
    assert.equal(attempt.startedAt, start); assert.equal(attempt.deadline, audioEnd + 120000);
    assert.equal(fullListeningCanAnswer(attempt, start + 1), true); assert.equal(fullListeningClock(119), '1:59');
});

test('Recording end cannot manufacture completion early or extend final checking time after buffering', () => {
    assert.equal(endFullListeningAudio(playing(), start + 1000).phase, 'interrupted');
    const bufferedEnd = endFullListeningAudio(playing(), audioEnd + 45_000);
    assert.equal(bufferedEnd.phase, 'checking'); assert.equal(bufferedEnd.heardFull, true);
    assert.equal(bufferedEnd.deadline, audioEnd + 120000);
    assert.equal(tickFullListeningAttempt(bufferedEnd, bufferedEnd.deadline - 1).phase, 'checking');
    const expired = tickFullListeningAttempt(bufferedEnd, bufferedEnd.deadline);
    assert.equal(expired.phase, 'finished'); assert.equal(expired.endedAt, bufferedEnd.deadline);
    assert.equal(tickFullListeningAttempt(playing(), audioEnd + 120000).phase, 'interrupted');
});

test('Pause/seek/rate interruptions retain responses but never become a completed once-only result', () => {
    const a = { ...playing(), answers: { 'fl1-1': 'Friday' }, flags: { 'fl1-1': true }, notes: { [exam.parts[0].id]: 'My note' } };
    const interrupted = interruptFullListeningAttempt(a, 'Playback moved.');
    assert.equal(interrupted.phase, 'interrupted'); assert.deepEqual(interrupted.answers, a.answers); assert.deepEqual(interrupted.notes, a.notes);
    assert.equal(fullListeningCanAnswer(interrupted), false); assert.equal(finishFullListeningChecking(interrupted), interrupted);
    assert.equal(interruptFullListeningAttempt(createFullListeningAttempt('study')).phase, 'study');
});

test('Answer events enforce the wall-clock deadline even before a timer render and reject foreign/invalid answers', () => {
    const a = playing();
    assert.equal(updateFullListeningAnswer(a, 'foreign-id', 'x', exam, start + 1), a);
    assert.equal(updateFullListeningAnswer(a, 'fl1-1', 'x'.repeat(101), exam, start + 1), a);
    const choice = fullListeningQuestions.find(q => q.type === 'choice');
    assert.equal(updateFullListeningAnswer(a, choice.id, 'Z', exam, start + 1), a);
    const written = updateFullListeningAnswer(a, 'fl1-1', 'Friday', exam, start + 1);
    assert.equal(written.answers['fl1-1'], 'Friday');
    const expired = updateFullListeningAnswer(checking(), 'fl1-1', 'late', exam, audioEnd + 120000);
    assert.equal(expired.phase, 'finished'); assert.equal(expired.answers['fl1-1'], undefined);
});

test('Refresh during playback is an interrupted attempt, while checking recovery preserves its original deadline', () => {
    const a = { ...playing(), answers: { 'fl1-1': 'Friday' } };
    const resumed = restoreFullListeningAttempt(saveFullListeningAttempt(exam, a, start + 5000), exam, start + 6000);
    assert.equal(resumed.phase, 'interrupted'); assert.equal(resumed.answers['fl1-1'], 'Friday');
    const check = checking(), raw = saveFullListeningAttempt(exam, check, audioEnd + 1000);
    assert.equal(restoreFullListeningAttempt(raw, exam, audioEnd + 2000).deadline, check.deadline);
    assert.equal(restoreFullListeningAttempt(raw, exam, check.deadline).phase, 'finished');
    assert.equal(restoreFullListeningAttempt(saveFullListeningAttempt(exam, { ...createFullListeningAttempt(), phase: 'starting' }, start), exam, start + 1).phase, 'interrupted');
});

test('Untrusted, stale, wrong-bank or fabricated early-finished drafts cannot restore valid exams', () => {
    const a = checking(), raw = saveFullListeningAttempt(exam, a, audioEnd + 1000);
    assert.equal(restoreFullListeningAttempt('{broken', exam, audioEnd + 2000), null);
    assert.equal(restoreFullListeningAttempt(raw, exam, audioEnd + 86400001 + 1000), null);
    for (const mutate of [s => { s.revision = 'changed'; }, s => { s.attempt.deadline++; }, s => { s.attempt.part = 4; }, s => { s.attempt.answers['fl1-1'] = 7; }, s => { s.attempt.notes[exam.parts[0].id] = 'x'.repeat(4001); }]) {
        const value = JSON.parse(raw); mutate(value); assert.equal(restoreFullListeningAttempt(JSON.stringify(value), exam, audioEnd + 2000), null);
    }
    const fake = { ...a, phase: 'finished', endedAt: start + 10000 };
    assert.equal(restoreFullListeningAttempt(saveFullListeningAttempt(exam, fake, audioEnd + 1000), exam, audioEnd + 2000), null);
    const updated = structuredClone(exam); updated.parts[0].questions[0].prompt += ' Edited';
    assert.notEqual(fullListeningRevision(updated), fullListeningRevision(exam)); assert.equal(restoreFullListeningAttempt(raw, updated, audioEnd + 2000), null);
    assert.notEqual(fullListeningStorageKey('teacher-a'), fullListeningStorageKey('teacher-b'));
    assert.equal(fullListeningStorageKey(null), null);
});

test('Study review supports replay/editing without deadlines and restart does not retain old answers', () => {
    const a = updateFullListeningAnswer(createFullListeningAttempt('study'), 'fl1-1', 'Friday', exam, start);
    const review = finishFullListeningChecking(a, start);
    assert.equal(review.phase, 'study-review'); assert.equal(fullListeningCanAnswer(review, start + 99_000_000), true);
    const restored = restoreFullListeningAttempt(saveFullListeningAttempt(exam, review, start), exam, start + 1000);
    assert.equal(restored.mode, 'study'); assert.equal(restored.answers['fl1-1'], 'Friday'); assert.equal(restored.deadline, null);
    assert.deepEqual(createFullListeningAttempt().answers, {});
});
