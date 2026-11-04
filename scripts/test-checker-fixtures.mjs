import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import sharp from 'sharp';
import { CHECKER_QUESTIONS, CHECKER_SCHEME, CHECKER_TYPED_ANSWER, checkerImageFixtures } from './fixtures/checker-paper.mjs';
import { normalizeExam, validateAttachments } from '../app/lib/exam-validation.mjs';
import { assertCheckerRequestsSettled, checkerReviewOutcome } from './lib/checker-qa-guard.mjs';

test('Original QA paper has two independently checkable algebra marking points', () => {
    const paper = normalizeExam({ questions: CHECKER_QUESTIONS, markScheme: CHECKER_SCHEME }, { requireCriteria: true });
    assert.equal(paper.totalMarks, 2);
    const x = (11 - 3) / 2;
    assert.equal(x, 4); assert.equal(2 * x + 3, 11);
    assert.match(CHECKER_TYPED_ANSWER, /2x = 8\nx = 4$/);
    assert.equal(paper.markScheme[0].criteria.reduce((sum, row) => sum + row.marks, 0), 2);
});

test('Synthetic pen-stroke image and blank negative are valid bounded original PNGs', async () => {
    const first = await checkerImageFixtures(), second = await checkerImageFixtures();
    assert.deepEqual(first, second, 'Fixture bytes must remain deterministic.');
    const files = validateAttachments(Object.values(first));
    for (const file of files) {
        const bytes = Buffer.from(file.base64, 'base64');
        assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
        const metadata = await sharp(bytes).metadata();
        assert.equal(metadata.width, 1000); assert.equal(metadata.height, 650);
        assert.ok(bytes.length < 100_000);
    }
    const blank = await sharp(Buffer.from(first.unreadable.base64, 'base64')).stats();
    assert.ok(blank.channels.slice(0, 3).every(channel => channel.min === 250 && channel.max === 250), 'Negative fixture must contain no answer strokes.');
    const written = await sharp(Buffer.from(first.handwriting.base64, 'base64')).stats();
    assert.ok(written.channels.some(channel => channel.min < 100 && channel.max > 240));
});

test('Native checker verifier defaults to help and cannot create a fixture without explicit run approval', () => {
    const env = { ...process.env }; delete env.FOCUSED_RUN_CHECKER_AI_QA;
    const help = spawnSync(process.execPath, ['scripts/verify-exam-checker.mjs'], { encoding: 'utf8', env, timeout: 30_000 });
    assert.equal(help.status, 0); assert.match(help.stdout, /THREE grading requests maximum/);
    const before = existsSync('.codex-temp/exam-checker-qa-ledger.json');
    const denied = spawnSync(process.execPath, ['scripts/verify-exam-checker.mjs', '--run-app-ready', 'https://focused-edu.vercel.app'], { encoding: 'utf8', env, timeout: 30_000 });
    assert.notEqual(denied.status, 0); assert.match(denied.stderr, /Root approval is required/);
    assert.equal(existsSync('.codex-temp/exam-checker-qa-ledger.json'), before);
});

test('Cleanup retains identity during uncertain extraction even before a quota row exists', () => {
    const now = Date.parse('2026-10-29T10:00:00Z');
    const row = { label: 'typed', startedAt: new Date(now - 60_000).toISOString(), requestFingerprint: 'a'.repeat(64) };
    assert.throws(() => assertCheckerRequestsSettled([row], now), /may still be running/);
    assert.throws(() => assertCheckerRequestsSettled([{ ...row, finishedAt: new Date(now).toISOString(), transportFailed: true }], now), /may still be running/);
    assert.doesNotThrow(() => assertCheckerRequestsSettled([{ ...row, startedAt: new Date(now - 180_000).toISOString(), transportFailed: true }], now));
    assert.doesNotThrow(() => assertCheckerRequestsSettled([{ ...row, finishedAt: new Date(now).toISOString() }], now));
    assert.throws(() => assertCheckerRequestsSettled([{ ...row, startedAt: 'invalid' }], now), /Invalid checker request start/);
    assert.throws(() => assertCheckerRequestsSettled([row, row], now), /Duplicate/);
});

test('Conservative synthetic-image review stays distinct from automatic handwriting marks', () => {
    assert.equal(checkerReviewOutcome('synthetic-handwriting', 200, { requiresTranscriptionReview: true }), true);
    assert.equal(checkerReviewOutcome('synthetic-handwriting', 422, { error: 'The work is unreadable.' }), true);
    assert.equal(checkerReviewOutcome('synthetic-handwriting', 502, { error: 'Unreadable provider response.' }), false);
    assert.equal(checkerReviewOutcome('synthetic-handwriting', 422, { error: 'Invalid total.' }), false);
    assert.equal(checkerReviewOutcome('typed', 200, { requiresTranscriptionReview: true }), false);
    assert.equal(checkerReviewOutcome('synthetic-handwriting', 200, { totalAwarded: 2 }), false);
    assert.equal(checkerReviewOutcome('unreadable', 200, { requiresTranscriptionReview: true }, true), true);
});
