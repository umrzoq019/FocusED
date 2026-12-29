// Independent checks for the original SAT Math modules 9, 10 and 11.
// Numeric answers and numeric multiple-choice options are recomputed from the question data;
// symbolic choices are checked directly against an equivalent expression.
import assert from 'node:assert/strict';
import { satMathModules } from '../content/sat-math-modules.mjs';
import { validateMockExam } from '../app/lib/mock-exam.mjs';
import { mockExams } from '../content/mock-exams.mjs';

const num = text => {
  const t = String(text).replace(/−/g, '-').replace(/[$,]/g, '').trim();
  const fraction = t.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
  return fraction ? Number(fraction[1]) / Number(fraction[2]) : Number(t);
};
const close = (a, b) => Math.abs(a - b) < 1e-9;

const computed = {
  // Module 9
  'sm9-01': 22 + 13 * 24,
  'sm9-02': (12 + 2 * 5 + 3 * 2) / (3 * 3 - 2),
  'sm9-03': 43 - 5 * ((2 * 43 - 44) / (10 - 3)),
  'sm9-04': Math.floor((180 - 35) / 18),
  'sm9-06': 2 + ((8 - 2) / (2 - 5)) * (9 - 5),
  'sm9-07': 2 + 1,
  'sm9-09': 240 * 1.25 ** 2,
  'sm9-11': (-8 - 8 + 8) / 2,
  'sm9-13': (-2 + Math.sqrt(4 + 60)) / 2,
  'sm9-14': (1 / 2) ** (24 / 8),
  'sm9-15': 25 / (25 + 45),
  'sm9-16': 84 / (0.75 * 1.4),
  'sm9-17': 18 * (7.5 / 2.5),
  'sm9-19': Math.sqrt((2 + 3) ** 2 + (16 - 4) ** 2),
  'sm9-20': 0.5 * 10 * 14 * Math.sin(Math.PI / 6),
  'sm9-22': 8 ** 2 - 5 ** 2,
  // Module 10
  'sm10-02': 25 * 9 / 5 + 32,
  'sm10-04': (41 + (-13)) / (5 + 2) + (41 - 5 * ((41 + (-13)) / (5 + 2))) / 3,
  'sm10-06': -5 - 3 * 2,
  'sm10-08': (80 / (2 * 2)) * (80 - 2 * (80 / (2 * 2))),
  'sm10-09': (5 - 2) + (-2 - 3),
  'sm10-10': 2 ** (9 / 3),
  'sm10-11': 9 - 3,
  'sm10-13': (5 + 3) / 2,
  'sm10-15': 72 / (72 + 50),
  'sm10-16': 45 * (2 / 60) * 5280,
  'sm10-18': 3 / 25,
  'sm10-19': 6 ** 2 * 8 / 3,
  'sm10-20': Math.sqrt((7 + 5) ** 2 + (17 - 1) ** 2) / 2,
  'sm10-21': Math.sqrt(20 ** 2 - 12 ** 2),
  'sm10-22': 9 / Math.sqrt(9 ** 2 + 40 ** 2),
  // Module 11
  'sm11-01': (30 * 280 - 6840) / (30 - 18),
  'sm11-02': (-2 + 2) / (4 - 3),
  'sm11-03': -2 - (2 / 3) * 1,
  'sm11-04': (1020 - 120) / 18,
  'sm11-06': 7 + (1 / 2) * 2,
  'sm11-07': -(3 / 2) * (0 - 4),
  'sm11-09': 18000 * 0.8 ** 2,
  'sm11-11': 6 ** 2 - 7,
  'sm11-12': (5 + 3) / 4,
  'sm11-13': 2 * -1 * -3,
  'sm11-15': 2.7 * 500 / 1000,
  'sm11-16': (0.25 * 500 - 50) / (1 - 0.25),
  'sm11-18': (12 * 40 - 51) / 11,
  'sm11-19': Math.cbrt(288 * 3 / 4),
  'sm11-20': 40 * 360 / (10 * 10),
  'sm11-21': (125 - 25) / 2,
  'sm11-22': Math.sqrt(180 / 5),
};

const special = {
  'sm9-05': { key: '5x + 2y = −14', ok: 5 * -4 + 2 * 3 === -14 && (5 / 2) * 2 === 5 && (5 * -4 + 2 * 3) !== 12 },
  'sm9-08': { key: 'x = 3 and x = −3', ok: [3, -3].every(x => x * x - 9 === 0) && (2 * 2 - 9 !== 0) },
  'sm9-10': { key: '(−7, 0) and (1, 0)', ok: [1, -7].every(x => (x + 3) ** 2 - 16 === 0) },
  'sm9-12': { key: 'x⁶/(4y⁴)', ok: [2, 3, 5].every(x => close((2 * x ** -3 * 2 ** 2) ** -2, x ** 6 / (4 * 2 ** 4))) },
  'sm9-18': { key: 'There is an association between eating breakfast and higher grades, but the study does not establish cause and effect.', ok: true },
  'sm9-21': { key: '54√3', ok: close(6 * (Math.sqrt(3) / 4 * 36), 54 * Math.sqrt(3)) },
  'sm10-01': { key: '14f + 85 = 183', ok: 14 * 7 + 85 === 183 },
  'sm10-03': { key: 'y = −(4/3)x + 1', ok: close(-(4 / 3) * -3 + 1, 5) && close((3 / 4) * -(4 / 3), -1) },
  'sm10-05': { key: 'x ≤ −4', ok: 5 - 2 * -4 >= 13 && 5 - 2 * -5 >= 13 && !(5 - 2 * 0 >= 13) },
  'sm10-07': { key: 'd ≤ 80', ok: close(12 / (0.55 - 0.40), 80) && 12 + 0.40 * 80 === 0.55 * 80 },
  'sm10-12': { key: 'g(x) = (x + 4)² + 3', ok: [0, 1, -4].every(x => close((x + 4) ** 2 + 3, x ** 2 + 8 * x + 19)) && (-4 + 4) ** 2 + 3 === 3 },
  'sm10-14': { key: 'x² + 2x + 4', ok: [3, 4, -1].every(x => close((x ** 3 - 8) / (x - 2), x ** 2 + 2 * x + 4)) },
  'sm10-17': { key: 'The mean is greater than the median.', ok: (() => { const d = [12, 15, 18, 20, 22, 24, 25, 28, 31, 95]; const mean = d.reduce((a, b) => a + b, 0) / d.length; return mean === 29 && (d[4] + d[5]) / 2 === 23 && mean > 23; })() },
  'sm11-05': { key: '(5, 15)', ok: (() => { const pairs = [[8, 10], [5, 15], [10, 9], [12, 9]]; const ok = pairs.filter(([t, c]) => t + c <= 20 && 12 * t + 15 * c >= 270); return ok.length === 1 && ok[0][0] === 5 && ok[0][1] === 15; })() },
  'sm11-08': { key: 'x² + 6x + 5', ok: [0, 1, -2, 3].every(x => close((x + 2) ** 2 + 2 * (x + 2) - 3, x ** 2 + 6 * x + 5)) },
  'sm11-10': { key: 'x³ − 9x² + 27x − 27', ok: [0, 1, 2, -3].every(x => close((x - 3) ** 3, x ** 3 - 9 * x ** 2 + 27 * x - 27)) },
  'sm11-14': { key: '2(x − 3)/(x + 3)', ok: [0, 1, 2, -1].every(x => close((2 * x * x - 18) / (x * x + 6 * x + 9), 2 * (x - 3) / (x + 3))) },
  'sm11-17': { key: 'An experiment; because the volunteers were randomly assigned to treatments, a causal conclusion about the new method is reasonable.', ok: true },
};

const wanted = new Set(['sat-math-module-9', 'sat-math-module-10', 'sat-math-module-11']);
const mods = satMathModules.filter(m => wanted.has(m.slug));
assert.equal(mods.length, 3, 'modules 9-11 are exported');
let checked = 0;
const ids = new Set();
for (const mod of mods) {
  assert.equal(mod.questions.length, 22, `${mod.slug} should have 22 questions`);
  for (const q of mod.questions) {
    assert(!ids.has(q.id), `duplicate id ${q.id}`); ids.add(q.id);
    assert(q.explanation && q.explanation.length > 40, `${q.id} needs a real explanation`);
    if (q.type === 'choice') {
      assert.equal(q.options.length, 4, `${q.id} needs four options`);
      assert.equal(new Set(q.options).size, 4, `${q.id} has duplicate options`);
      assert(q.options.includes(q.answers[0]), `${q.id} key is not one of its options`);
    }
    if (q.id in computed) {
      const expected = computed[q.id];
      if (q.type === 'numeric') {
        assert(close(num(q.answers[0]), expected), `${q.id}: stored ${q.answers[0]}, recomputed ${expected}`);
      } else {
        const matches = q.options.filter(option => close(num(option), expected));
        assert.equal(matches.length, 1, `${q.id}: exactly one option must equal ${expected}, found ${matches.length}`);
        assert.equal(matches[0], q.answers[0], `${q.id}: recomputed ${expected} points at ${matches[0]}, key says ${q.answers[0]}`);
      }
    } else if (special[q.id]) {
      assert.equal(q.answers[0], special[q.id].key, `${q.id} key differs from the verified statement`);
      assert(special[q.id].ok, `${q.id} failed its direct check`);
    } else {
      assert.fail(`${q.id} has no independent check`);
    }
    checked++;
  }
  assert.deepEqual(validateMockExam(mockExams.find(exam => exam.slug === mod.slug)), [], `${mod.slug} passes the exam-room validator`);
}
assert.equal(checked, 66, 'all 66 questions were checked');
console.log('SAT Math modules 9-11 verified: 66 original answers independently recomputed or checked');
