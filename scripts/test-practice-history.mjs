import test from 'node:test';
import assert from 'node:assert/strict';
import { clearResults, countResults, describeResult, parseResult, practiceResultKey, readResult, saveResult } from '../app/lib/practice-history.mjs';

const memory = () => { const map = new Map(); return { map, getItem: key => map.has(key) ? map.get(key) : null, setItem: (key, value) => map.set(key, String(value)), removeItem: key => map.delete(key), key: index => [...map.keys()][index] ?? null, get length() { return map.size; } }; };
const noon = (month, day, year = 2026) => new Date(year, month - 1, day, 12).getTime();

test('a saved result is read back, and the best score only counts attempts at the same size', () => {
  const storage = memory();
  assert.deepEqual(saveResult(storage, 'u1', 'sat-rw-module-2', { correct: 19, total: 27, mode: 'timed' }, noon(12, 3)), { correct: 19, total: 27, best: 19, at: noon(12, 3), mode: 'timed' });
  assert.equal(saveResult(storage, 'u1', 'sat-rw-module-2', { correct: 15, total: 27, mode: 'untimed' }, noon(12, 4)).best, 19);
  assert.equal(saveResult(storage, 'u1', 'sat-rw-module-2', { correct: 22, total: 27, mode: 'untimed' }, noon(12, 5)).best, 22);
  const resized = saveResult(storage, 'u1', 'sat-rw-module-2', { correct: 10, total: 20, mode: 'untimed' }, noon(12, 6));
  assert.equal(resized.best, 10, 'a different module size does not inherit the old best');
  assert.deepEqual(readResult(storage, 'u1', 'sat-rw-module-2'), resized);
  assert.equal(readResult(storage, 'u2', 'sat-rw-module-2'), null, 'another account on the same device sees nothing');
});

test('results are kept apart per account and clearing removes only that account', () => {
  const storage = memory();
  saveResult(storage, 'u1', 'sat-math-module-2', { correct: 5, total: 22, mode: 'timed' });
  saveResult(storage, 'u1', 'sat-bank-math', { correct: 9, total: 22, mode: 'timed' });
  saveResult(storage, 'u2', 'sat-math-module-2', { correct: 7, total: 22, mode: 'timed' });
  storage.setItem('focused:something-else', 'keep');
  assert.equal(countResults(storage, 'u1'), 2);
  assert.equal(clearResults(storage, 'u1'), 2);
  assert.equal(countResults(storage, 'u1'), 0);
  assert.equal(countResults(storage, 'u2'), 1);
  assert.equal(storage.getItem('focused:something-else'), 'keep');
  assert.equal(storage.getItem(practiceResultKey('u2', 'sat-math-module-2')) !== null, true);
});

test('invalid input, damaged records and unavailable storage never throw or produce a result', () => {
  const storage = memory();
  for (const bad of [{ correct: 28, total: 27 }, { correct: -1, total: 27 }, { correct: 1.5, total: 27 }, { correct: 0, total: 0 }, { correct: 'a', total: 27 }]) assert.equal(saveResult(storage, 'u1', 'sat-rw-module-2', bad), null);
  assert.equal(saveResult(storage, '', 'sat-rw-module-2', { correct: 1, total: 2 }), null);
  assert.equal(saveResult(storage, 'u:1', 'sat-rw-module-2', { correct: 1, total: 2 }), null, 'actor ids cannot contain the key separator');
  assert.equal(saveResult(storage, 'u1', '../etc', { correct: 1, total: 2 }), null);
  assert.equal(storage.length, 0);
  for (const raw of ['', 'null', '{', '[]', '{"correct":5,"total":3,"best":5,"at":1}', '{"correct":2,"total":3,"best":1,"at":1}', '{"correct":2,"total":3,"best":3,"at":0}', '{"correct":2,"total":3,"best":3,"at":"x"}']) assert.equal(parseResult(raw), null, raw);
  assert.equal(parseResult('{"correct":2,"total":3,"best":3,"at":5,"mode":"weird"}').mode, 'untimed');
  const blocked = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('full'); }, removeItem() { throw new Error('blocked'); }, key() { throw new Error('blocked'); }, get length() { throw new Error('blocked'); } };
  assert.equal(readResult(blocked, 'u1', 'sat-rw-module-2'), null);
  assert.equal(saveResult(blocked, 'u1', 'sat-rw-module-2', { correct: 1, total: 2 }), null);
  assert.equal(countResults(blocked, 'u1'), 0);
  assert.equal(clearResults(blocked, 'u1'), 0);
});

test('the summary line is short, honest about the best score and dated plainly', () => {
  const now = noon(12, 4);
  const base = { correct: 19, total: 27, best: 19, mode: 'timed' };
  assert.equal(describeResult({ ...base, at: noon(12, 4) }, now), 'Last 19 / 27 · today');
  assert.equal(describeResult({ ...base, at: noon(12, 3) }, now), 'Last 19 / 27 · yesterday');
  assert.equal(describeResult({ ...base, best: 24, at: noon(11, 20) }, now), 'Last 19 / 27 · best 24 / 27 · 20 Nov');
  assert.equal(describeResult({ ...base, at: noon(12, 30, 2025) }, now), 'Last 19 / 27 · 30 Dec 2025');
});
