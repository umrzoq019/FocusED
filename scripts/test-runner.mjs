import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { discoverTests } from './run-tests.mjs';

test('finds test files by name, sorted, and ignores other scripts', () => {
    const folder = mkdtempSync(path.join(tmpdir(), 'runner-'));
    for (const name of ['test-b.mjs', 'test-a.mjs', 'verify-x.mjs', 'test-notes.txt', 'helper.mjs']) writeFileSync(path.join(folder, name), 'export {}');
    assert.deepEqual(discoverTests(folder), { run: ['test-a.mjs', 'test-b.mjs'], skipped: [] });
});

test('browser tests are skipped rather than run in the plain test command', () => {
    const folder = mkdtempSync(path.join(tmpdir(), 'runner-'));
    writeFileSync(path.join(folder, 'test-plain.mjs'), 'export {}');
    writeFileSync(path.join(folder, 'test-ui.mjs'), "import { chromium } from 'playwright';");
    assert.deepEqual(discoverTests(folder), { run: ['test-plain.mjs'], skipped: ['test-ui.mjs'] });
});

test('every real test file is either run or deliberately skipped', () => {
    const { run, skipped } = discoverTests();
    const real = readdirSync(path.dirname(new URL(import.meta.url).pathname)).filter(name => /^test-.+\.mjs$/.test(name));
    assert.equal(run.length + skipped.length, real.length);
    assert.ok(run.includes('test-runner.mjs'));
});
