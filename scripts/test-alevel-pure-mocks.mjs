// Every Pure 1 answer is recomputed here independently of the stored key.
import assert from 'node:assert/strict';
import { alevelPure1Practice } from '../content/alevel-pure-mocks.mjs';
import { mockExams } from '../content/mock-exams.mjs';
import { validateMockExam, mockNumericValue, mockResults } from '../app/lib/mock-exam.mjs';

const C = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; };
const computed = {
  'p1-01': Math.sqrt(4 * 9),
  'p1-02': 23 - 2 * 3 ** 2,
  'p1-03': (10 + 2) / 3,
  'p1-04': 2 * 3 ** 2 + 1,
  'p1-06': -1 / ((-1 - 7) / (8 - 2)),
  'p1-07': Math.hypot(7 - 1, 10 - 2),
  'p1-08': Math.sqrt(12 + 3 ** 2 + 2 ** 2),
  'p1-09': 8 * 0.75,
  'p1-10': 0.5 * 36 * 1.2,
  'p1-11': 180 - Math.asin(0.5) * 180 / Math.PI,
  'p1-13': 20 / 2 * (2 * 5 + 19 * 3),
  'p1-14': 12 / (1 - 0.5),
  'p1-15': C(6, 2) * 2 ** 2,
  'p1-16': 3 * 2 ** 2 - 8 * 2,
  'p1-17': 1 / Math.sqrt(4),
  'p1-18': 4 * 2 * (2 * 0 + 1) ** 3,
  'p1-19': (27 + 6) - (1 + 2),
  'p1-20': 3 * 36 - 216 / 3,
};
const special = {
  'p1-05': { key: 'f(x) ≥ 3', ok: Math.min(...Array.from({ length: 401 }, (_, i) => (i / 100 - 2) ** 2 + 3)) === 3 },
  'p1-12': { key: '1/cos²θ', ok: [10, 45, 70].every(d => { const t = d * Math.PI / 180; return Math.abs(Math.tan(t) ** 2 + 1 - 1 / Math.cos(t) ** 2) < 1e-9; }) },
};
const exam = alevelPure1Practice;
assert.deepEqual(validateMockExam(exam), []);
assert.ok(mockExams.some(item => item.slug === exam.slug), 'registered in mockExams');
assert.equal(exam.questions.length, 20);
for (const q of exam.questions) {
  assert.ok(q.prompt.length > 25 && q.explanation.length > 50, `${q.id} text quality`);
  if (special[q.id]) { assert.equal(q.answers[0], special[q.id].key); assert.ok(special[q.id].ok, `${q.id} direct check`); continue; }
  assert.ok(q.id in computed, `${q.id} has no independent check`);
  assert.ok(Math.abs(mockNumericValue(q.answers[0]) - computed[q.id]) < 1e-9, `${q.id}: stored ${q.answers[0]}, recomputed ${computed[q.id]}`);
}
assert.equal(new Set(exam.questions.map(q => q.domain)).size, 8, 'covers all eight Pure 1 areas');
const perfect = Object.fromEntries(exam.questions.map(q => [q.id, q.answers[0]]));
assert.equal(mockResults(exam, { answers: perfect, flags: {} }).correct, 20);
assert.equal(mockResults(exam, { answers: { ...perfect, 'p1-06': '0.75', 'p1-17': '1/2' }, flags: {} }).correct, 20, 'equivalent numeric forms are accepted');
console.log('A Level Pure 1 practice: 20 answers recomputed and the set passes the exam-room validator.');
