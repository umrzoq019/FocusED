import assert from 'node:assert/strict';
import test from 'node:test';
import { LEVEL_LABEL, clearSkills, countSkills, masteryLevel, nextStep, normalizeDomain, parseSkills, readSkills, recordSkills, skillsMap } from '../app/lib/skill-progress.mjs';

const memory = () => { const data = new Map(); return { getItem: key => data.has(key) ? data.get(key) : null, setItem: (key, value) => data.set(key, String(value)), removeItem: key => data.delete(key), key: index => [...data.keys()][index] ?? null, get length() { return data.size; } }; };
const attempt = (correct, total, at = 1) => ({ correct, total, at });

test('domain names and lesson-unit slugs map to the official domain, others are rejected', () => {
  assert.equal(normalizeDomain('math', 'Algebra'), 'Algebra');
  assert.equal(normalizeDomain('math', 'advanced-math'), 'Advanced math');
  assert.equal(normalizeDomain('rw', 'standard-english'), 'Standard English conventions');
  assert.equal(normalizeDomain('rw', 'Algebra'), null);
  assert.equal(normalizeDomain('science', 'Algebra'), null);
  assert.equal(normalizeDomain('math', 42), null);
});

test('levels follow the published rules', () => {
  assert.equal(masteryLevel([]), 'notStarted');
  assert.equal(masteryLevel([attempt(3, 5)]), 'attempted');
  assert.equal(masteryLevel([attempt(3, 8)]), 'familiar');
  assert.equal(masteryLevel([attempt(5, 8)]), 'proficient');
  assert.equal(masteryLevel([attempt(8, 8)]), 'proficient', 'one perfect module is not mastery');
  assert.equal(masteryLevel([attempt(8, 8), attempt(7, 8)]), 'mastered');
  assert.equal(masteryLevel([attempt(8, 8), attempt(6, 8)]), 'mastered', '14 of 16 is 87.5%');
  assert.equal(masteryLevel([attempt(8, 8), attempt(5, 8)]), 'proficient', '13 of 16 is 81%');
  assert.equal(masteryLevel([attempt(15, 16)]), 'proficient', 'a single module never reaches mastery');
});

test('recording keeps the newest six attempts per domain and ignores unknown or invalid groups', () => {
  const storage = memory();
  for (let i = 1; i <= 8; i++) recordSkills(storage, 'u1', 'math', { algebra: { correct: i % 5, total: 5 } }, i);
  const record = readSkills(storage, 'u1', 'math');
  assert.equal(record.Algebra.length, 6);
  assert.deepEqual(record.Algebra.map(item => item.at), [3, 4, 5, 6, 7, 8]);
  assert.equal(recordSkills(storage, 'u1', 'math', { Poetry: { correct: 1, total: 2 }, Algebra: { correct: 3, total: 2 }, 'Advanced math': { correct: 0, total: 0 } }), null);
  assert.equal(recordSkills(storage, 'u1', 'physics', { algebra: { correct: 1, total: 2 } }), null);
  assert.equal(recordSkills(storage, 'a:b', 'math', { algebra: { correct: 1, total: 2 } }), null);
});

test('accounts and sections are kept apart, and clearing only removes the chosen account', () => {
  const storage = memory();
  recordSkills(storage, 'u1', 'math', { Algebra: { correct: 4, total: 5 } });
  recordSkills(storage, 'u1', 'rw', { 'Craft and structure': { correct: 2, total: 5 } });
  recordSkills(storage, 'u2', 'math', { Algebra: { correct: 1, total: 5 } });
  assert.equal(countSkills(storage, 'u1'), 2);
  assert.equal(readSkills(storage, 'u2', 'math').Algebra[0].correct, 1);
  assert.equal(clearSkills(storage, 'u1'), 2);
  assert.equal(countSkills(storage, 'u1'), 0);
  assert.equal(countSkills(storage, 'u2'), 1);
});

test('corrupt or tampered storage is treated as empty', () => {
  assert.deepEqual(parseSkills('not json'), {});
  assert.deepEqual(parseSkills('[1,2]'), {});
  assert.deepEqual(parseSkills(JSON.stringify({ Algebra: [{ correct: 9, total: 3, at: 1 }, { correct: 'x', total: 3, at: 1 }, { correct: 1, total: 3, at: 0 }] })), {});
  const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('full'); } };
  assert.deepEqual(readSkills(broken, 'u1', 'math'), {});
  assert.equal(recordSkills(broken, 'u1', 'math', { Algebra: { correct: 1, total: 2 } }), null);
});

test('the map lists the four official domains in order with study links and accuracy', () => {
  const rows = skillsMap('math', { Algebra: [attempt(9, 10), attempt(8, 10)], 'Geometry and trigonometry': [attempt(2, 4)] });
  assert.deepEqual(rows.map(row => row.domain), ['Algebra', 'Advanced math', 'Problem-solving and data analysis', 'Geometry and trigonometry']);
  assert.deepEqual(rows.map(row => row.level), ['mastered', 'notStarted', 'notStarted', 'attempted']);
  assert.equal(rows[0].accuracy, 85);
  assert.equal(rows[1].accuracy, null);
  assert.match(rows[3].href, /unit-sat-mathematics-geometry-trigonometry/);
  assert.equal(LEVEL_LABEL.proficient, 'Proficient');
});

test('the next step points at the weakest tried domain, then an untouched one, then a timed module', () => {
  const none = { math: skillsMap('math', {}), rw: skillsMap('rw', {}) };
  assert.deepEqual([nextStep(none).type, nextStep(none).domain], ['start', 'Algebra']);
  const weak = { math: skillsMap('math', { Algebra: [attempt(9, 10)], 'Advanced math': [attempt(3, 10)] }), rw: skillsMap('rw', {}) };
  assert.deepEqual([nextStep(weak).type, nextStep(weak).domain], ['study', 'Advanced math']);
  const strong = { math: skillsMap('math', { Algebra: [attempt(9, 10)] }), rw: skillsMap('rw', {}) };
  assert.equal(nextStep(strong).type, 'start');
  const everything = kind => Object.fromEntries(skillsMap(kind, {}).map(row => [row.domain, [attempt(9, 10), attempt(9, 10)]]));
  assert.equal(nextStep({ math: skillsMap('math', everything('math')), rw: skillsMap('rw', everything('rw')) }).type, 'timed');
  assert.equal(nextStep({}), null);
});
