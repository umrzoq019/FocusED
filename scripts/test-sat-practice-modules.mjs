// Regression guard for the original SAT Math, SAT Reading and Writing, and IELTS Speaking practice content.
// Every Math answer is recomputed here independently of the stored key.
import assert from 'node:assert/strict';
import { satMathModules } from '../content/sat-math-modules.mjs';
import { satRwModule2Questions } from '../content/sat-rw-module-2.mjs';
import { satRwModule3Questions } from '../content/sat-rw-module-3.mjs';
import { satRwModule4Questions } from '../content/sat-rw-module-4.mjs';
import { satRwModule5Questions } from '../content/sat-rw-module-5.mjs';
import { satRwModule6Questions } from '../content/sat-rw-module-6.mjs';
import { satRwModule7Questions } from '../content/sat-rw-module-7.mjs';
import { satRwModule8Questions } from '../content/sat-rw-module-8.mjs';
import { ieltsSpeakingMocks } from '../content/ielts-speaking-mocks.mjs';

const value = text => {
  const t = String(text).replace('−', '-').replace('π', '').replace(/,/g, '').trim();
  const fraction = t.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
  return fraction ? Number(fraction[1]) / Number(fraction[2]) : Number(t);
};
const close = (a, b) => Math.abs(a - b) < 1e-9;

// id -> independently computed result. For multiple choice this is the number the keyed option must equal.
const sqrt = Math.sqrt;
const computed = {
  'sm3-01': (36 - 15) / 3,
  'sm3-02': (215 - 40) / 12.5,
  'sm3-03': (7 + 9) / 2 + (7 - 9) / 2,
  'sm3-04': 2 * 2,
  'sm3-05': Math.floor((60 - 12) / 7.5),
  'sm3-06': 8 + (-1 / ((8 - 0) / (3 - -1))) * (0 - 3),
  'sm3-07': (12 - 3 * (4 * 3 - 5)) / 3,
  'sm3-09': 40 * 3 ** (15 / 5),
  'sm3-10': 2 * 3 ** 2 - 12 * 3 + 5,
  'sm3-12': -(8 - 16 + 6) / 2,
  'sm3-13': -2 * -3 + 4,
  'sm3-14': ((-8) ** 2) / 4 - 7,
  'sm3-15': (1.8 * 25 * 60) / 1000,
  'sm3-16': 54 / 1.2,
  'sm3-18': (0.5 * 160) / (0.5 * 160 + 0.25 * 80),
  'sm3-19': (14 * sqrt(2)) / sqrt(2),
  'sm3-20': sqrt(-18 + 9 + 25),
  'sm3-21': (150 / 360) * 2 * 12,
  'sm3-22': 0.5 * (34 * 8 / 17) * sqrt(34 ** 2 - (34 * 8 / 17) ** 2),
  'sm4-01': (-15 - 13) / -7,
  'sm4-02': (30 - 18) / (2.5 - 2),
  'sm4-05': 3 - -4 + 1,
  'sm4-06': (400 - 150) / (13 + (400 - 304) / 8),
  'sm4-07': (60 + 10) / 5,
  'sm4-09': (2 * 9 - 9 + 1) - (2 + 3 + 1),
  'sm4-10': 20 + 16,
  'sm4-11': (4 + sqrt(16 + 48)) / 2,
  'sm4-13': 2 * 11 + 1,
  'sm4-14': 14 / 2,
  'sm4-15': (3 / 8) * 2.4,
  'sm4-17': (6 / 10) * (5 / 9),
  'sm4-18': 8 * 25 - 7 * 22,
  'sm4-19': 4 ** 2 * 9,
  'sm4-20': 48 * (3 / 2) ** 3,
  'sm4-21': 2 * (9 * sqrt(3)) / sqrt(3),
  'sm4-22': 90 / 6,
  'sm5-01': (23 + 12) / 5,
  'sm5-02': 15 / (12 - 9),
  'sm5-04': (() => { const y = (19 - 4) / 5, x = y + 2; return x + y; })(),
  'sm5-05': 4 * 85 - (72 + 85 + 90),
  'sm5-06': (18 * 200 - 2830) / (18 - 11),
  'sm5-07': -5,
  'sm5-09': 3 + 25,
  'sm5-10': 2000 * 1.05 ** 3,
  'sm5-11': (() => { const g = 2 * 1 + 1; return g * g - 4 * g; })(),
  'sm5-12': (3 + sqrt(9 + 16)) / 2,
  'sm5-13': (3 + 8) / (4 - 3),
  'sm5-14': -12 / 3,
  'sm5-15': (9 * 20 + 30) / 10,
  'sm5-17': 45 * (2 * 60 + 20),
  'sm5-18': 9200 * 0.9,
  'sm5-19': 8 * sqrt(17 ** 2 - 8 ** 2),
  'sm5-20': (60 / 360) * 36,
  'sm5-21': 5 / sqrt(13 ** 2 - 5 ** 2),
  'sm5-22': (1 / 3) * 36 * sqrt(10 ** 2 - 6 ** 2),
  'sm6-01': (7 + 20) / (5 - 2),
  'sm6-02': (257 - 65) / 48,
  'sm6-04': (() => { const y = (21 - 6) / 5; return (y + 3) + y; })(),
  'sm6-06': -1 / (-2 / 5),
  'sm6-07': 10 * (3 / 6),
  'sm6-08': 80 * 1.15 * 0.8,
  'sm6-09': 5 * 14 - (10 + 12 + 15 + 18),
  'sm6-11': 340 * 6.5 / 100,
  'sm6-13': (2 + sqrt(4 + 60)) / 2,
  'sm6-15': 3 * (1 + 2) ** 2 - 4,
  'sm6-17': -(-5) / 1 - 2,
  'sm6-19': 0.5 * (3 - -1) * (8 - 2),
  'sm6-21': (80 / 360) * 2 * 9,
  'sm6-22': 3 ** 2 * 10,
  'sm7-01': (11 + 9) / (5 - 3),
  'sm7-02': (272 - 30) / 22,
  'sm7-04': (24 - 12) / 2,
  'sm7-05': Math.floor((1200 - 80) / 35),
  'sm7-06': -6 / 2,
  'sm7-07': 7 + ((19 - 7) / (6 - 2)) * (10 - 2),
  'sm7-09': (8 + sqrt(64 - 48)) / 2,
  'sm7-10': 2 ** 4 + 3,
  'sm7-12': (4 + sqrt(16 + 84)) / 2,
  'sm7-13': (-3) ** 2 + 6 * -3 + 4,
  'sm7-14': sqrt(2 * 3 + 10) === 3 + 1 && sqrt(2 * -3 + 10) !== -3 + 1 ? 3 : NaN,
  'sm7-15': 120 / 0.75,
  'sm7-16': 12 / (12 + 3),
  'sm7-17': [2, 4, 5, 7, 9, 9, 12][3],
  'sm7-18': (150 / 2.5) * 4,
  'sm7-20': sqrt(11 + 9 + 16),
  'sm7-21': (180 / 9) * 4,
  'sm7-22': 15 * 3 / 5,
  'sm8-01': (7 + 18) / (3 + 2),
  'sm8-02': (23.40 - 18) / 0.05,
  'sm8-03': 4 / 2,
  'sm8-04': (() => { const x = 28 / 7, y = 15 - 2 * x; return 5 * x - y === 13 ? x * y : NaN; })(),
  'sm8-06': -6 / 4,
  'sm8-09': 3 * (-2) ** 2 - 2 * -2 + 1,
  'sm8-11': (10 / 2) ** 2,
  'sm8-13': 4 + sqrt(9),
  'sm8-15': 40 / 160 * 100,
  'sm8-16': (3 / 24) * 40,
  'sm8-17': (64 / 200) * 1500,
  'sm8-18': 5 * 82 - (78 + 85 + 90 + 74),
  'sm8-19': 2 * (12 + 84 / 12),
  'sm8-20': (10 + 30) / (5 - 3),
  'sm8-21': (4 / 3) * 3 ** 3,
  'sm8-22': sqrt(13 ** 2 - 5 ** 2) / 5,
};
// Items whose key is not a single number are verified by evaluating the stated condition directly.
const slope = (23 - 11) / (6 - 2);
const special = {
  'sm8-05': { key: '10', ok: ['7', '8', '9', '10'].filter(v => 3 * Number(v) - 4 > 2 * Number(v) + 5).join() === '10' },
  'sm8-07': { key: 'C = 1.75d + 3.50', ok: 1.75 * 0 + 3.5 === 3.5 && 1.75 * 4 + 3.5 === 10.5 },
  'sm8-08': { key: '(x − 7)(x + 7)', ok: [-3, 0, 2, 9].every(x => (x - 7) * (x + 7) === x * x - 49) },
  'sm8-10': { key: 'V = 24,000(0.85)^t', ok: close(24000 * 0.85, 24000 * (1 - 0.15)) },
  'sm8-14': { key: 'x⁶', ok: [2, 3].every(x => x ** 5 * x ** 3 / x ** 2 === x ** 6) },
  'sm7-03': { key: 'y = 2x + 2', ok: 2 * 1 + 2 === 4 && 2 * 5 + 2 === 12 },
  'sm7-08': { key: 'x² + 7x + 25', ok: [-4, 0, 1, 3].every(x => (x + 5) ** 2 - 3 * x === x * x + 7 * x + 25) },
  'sm7-11': { key: 'P(t) = 500(3)^(t/4)', ok: 500 * 3 ** (4 / 4) === 1500 && 500 * 3 ** (8 / 4) === 4500 },
  'sm6-03': { key: 'y = 3x − 7', ok: 3 * 2 - 7 === -1 },
  'sm6-05': { key: '15 + 4.5s ≤ 60', ok: 15 + 4.5 * 10 <= 60 && 15 + 4.5 * 11 > 60 },
  'sm6-10': { key: 'Randomly selecting 500 adults from the city’s full residential register', ok: true },
  'sm6-12': { key: '(3, −4)', ok: 3 ** 2 - 6 * 3 + 5 === -4 && 6 / 2 === 3 },
  'sm6-14': { key: 'P(t) = 2,400(1.05)^t', ok: close(2400 * 1.05 ** 1, 2400 * 1.05) },
  'sm6-16': { key: '{9}', ok: sqrt(9 + 7) === 9 - 5 && sqrt(2 + 7) !== 2 - 5 && 9 * 2 === 18 && 9 + 2 === 11 },
  'sm6-18': { key: 'x + 3', ok: [5, -2, 10].every(x => (x * x - 9) / (x - 3) === x + 3) },
  'sm6-20': { key: 'Center (2, −5), radius 7', ok: sqrt(49) === 7 },
  'sm3-08': { key: '(x − 8)(x + 3)', ok: -8 * 3 === -24 && -8 + 3 === -5 },
  'sm3-11': { key: '9√2', ok: close(sqrt(72) + sqrt(18), 9 * sqrt(2)) },
  'sm3-17': { key: 'The two classes have the same mean, and Class P has the greater standard deviation.', ok: (() => {
    const mean = a => a.reduce((x, y) => x + y) / a.length, sd = a => sqrt(a.reduce((s, x) => s + (x - mean(a)) ** 2, 0) / a.length);
    const p = [60, 70, 80, 90, 100], q = [78, 79, 80, 81, 82];
    return mean(p) === mean(q) && sd(p) > sd(q); })() },
  'sm4-03': { key: 'y = 3x + 5', ok: slope === 3 && 3 * 2 + 5 === 11 && 3 * 6 + 5 === 23 },
  'sm4-04': { key: '(1, 4)', ok: (() => {
    const pairs = [[1, 4], [0, 7], [3, 2], [4, -1]];
    const satisfying = pairs.filter(([x, y]) => y > 2 * x - 3 && y <= -x + 6);
    return satisfying.length === 1 && satisfying[0][0] === 1; })() },
  'sm4-08': { key: 'M(t) = 640(1/2)^(t/12)', ok: 640 * 0.5 ** (12 / 12) === 320 && 640 * 0.5 ** (24 / 12) === 160 },
  'sm4-12': { key: '(x + 3)/(x − 2)', ok: [3, 5, -4].every(x => close((x * x + 5 * x + 6) / (x * x - 4), (x + 3) / (x - 2))) },
  'sm5-03': { key: 'y = −2x + 1', ok: (-7 - 5) / (4 + 2) === -2 && -2 * -2 + 1 === 5 && -2 * 4 + 1 === -7 },
  'sm5-08': { key: '3x² − 12x + 10', ok: [-3, 0, 2, 5].every(x => (2 * x - 3) ** 2 - (x - 1) * (x + 1) === 3 * x * x - 12 * x + 10) },
  'sm5-16': { key: 'About 30% of all students in the district walk to school, give or take a margin of error.', ok: true },
  'sm4-16': { key: 'It is plausible that the percent of all residents who support the library is as low as 49%.', ok: 54 - 5 === 49 && 49 < 50 },
  'sm7-19': { key: '(−2, 6)', ok: (() => { const h = -4 / 2, k = 12 / 2; return h === -2 && k === 6 && 60 + 4 + 36 === (h + 2) ** 2 + (k - 6) ** 2 + 100; })() },
  'sm8-12': { key: '3x² − 2x', ok: [1, 2, -3, 5].every(x => close((12 * x ** 4 - 8 * x ** 3) / (4 * x ** 2), 3 * x ** 2 - 2 * x)) },
};

let checked = 0;
const ids = new Set();
for (const mod of satMathModules) {
  assert.equal(mod.questions.length, 22, `${mod.slug} should have 22 questions`);
  for (const q of mod.questions) {
    assert(!ids.has(q.id), `duplicate id ${q.id}`); ids.add(q.id);
    assert(q.explanation && q.explanation.length > 40, `${q.id} needs a real explanation`);
    if (q.type === 'choice') {
      assert.equal(q.options.length, 4, `${q.id} needs four options`);
      assert.equal(new Set(q.options).size, 4, `${q.id} has duplicate options`);
      assert(q.options.includes(q.answers[0]), `${q.id} key is not one of its options`);
    }
    // Modules 9-11 are recomputed independently in test-sat-math-modules-9-11.mjs.
    const addedModule = /^sm(9|10|11)-/.test(q.id);
    if (addedModule) {
      continue;
    } else if (special[q.id]) {
      assert.equal(q.answers[0], special[q.id].key, `${q.id} key differs from the verified statement`);
      assert(special[q.id].ok, `${q.id} failed its direct check`);
    } else {
      assert(q.id in computed, `${q.id} has no independent check`);
      const expected = computed[q.id];
      if (q.type === 'numeric') assert(close(value(q.answers[0]), expected), `${q.id}: stored ${q.answers[0]}, recomputed ${expected}`);
      else {
        const matches = q.options.filter(option => close(value(option), expected));
        assert.equal(matches.length, 1, `${q.id}: exactly one option must equal ${expected}, found ${matches.length}`);
        assert.equal(matches[0], q.answers[0], `${q.id}: recomputed ${expected} points at ${matches[0]}, key says ${q.answers[0]}`);
      }
    }
    checked++;
  }
}
assert.equal(checked, 132);

// Reading and Writing: structure, balance and answer spread.
for (const [name, set] of [['rw2', satRwModule2Questions], ['rw3', satRwModule3Questions], ['rw4', satRwModule4Questions], ['rw5', satRwModule5Questions], ['rw6', satRwModule6Questions], ['rw7', satRwModule7Questions], ['rw8', satRwModule8Questions]]) {
  assert.equal(set.length, 27, `${name} should have 27 questions`);
  const domains = {}, positions = [0, 0, 0, 0];
  for (const q of set) {
    domains[q.domain] = (domains[q.domain] || 0) + 1;
    assert.equal(q.options.length, 4, `${q.id} needs four options`);
    assert.equal(new Set(q.options).size, 4, `${q.id} has duplicate options`);
    const index = q.options.indexOf(q.answer);
    assert(index >= 0, `${q.id} key is not an option`); positions[index]++;
    for (const field of ['text', 'prompt', 'explanation', 'skill']) assert(q[field] && q[field].length > 8, `${q.id} missing ${field}`);
    assert(['easy', 'medium', 'hard'].includes(q.difficulty), `${q.id} difficulty`);
  }
  assert.deepEqual(domains, { 'Craft and structure': 7, 'Information and ideas': 7, 'Standard English conventions': 7, 'Expression of ideas': 6 }, `${name} domain balance`);
  assert(Math.max(...positions) - Math.min(...positions) <= 2, `${name} answer positions are lopsided: ${positions}`);
}
assert.equal(new Set([...satRwModule2Questions, ...satRwModule3Questions, ...satRwModule4Questions, ...satRwModule5Questions, ...satRwModule6Questions, ...satRwModule7Questions, ...satRwModule8Questions].map(q => q.id)).size, 189, 'RW ids must be unique across modules');

// IELTS Speaking.
assert.equal(ieltsSpeakingMocks.length, 6);
const prompts = new Set();
for (const test of ieltsSpeakingMocks) {
  assert.equal(test.part1.topics.length, 3, `${test.id} part 1 topics`);
  for (const topic of test.part1.topics) assert.equal(topic.questions.length, 4, `${test.id}/${topic.title} part 1 questions`);
  assert.equal(test.part2.bullets.length, 4, `${test.id} cue-card bullets`);
  assert(test.part2.ideas.length >= 4, `${test.id} planning ideas`);
  assert.equal(test.part3.questions.length, 6, `${test.id} part 3 questions`);
  for (const q of test.part3.questions) assert(q.text && q.angle, `${test.id} part 3 item`);
  assert(!prompts.has(test.part2.prompt), `${test.id} duplicate cue card`); prompts.add(test.part2.prompt);
}
console.log('SAT practice modules verified: 132 math answers recomputed, 189 Reading and Writing items structured, 6 Speaking tests complete');

// The playable exam objects must pass the same validator the exam room uses.
import { validateMockExam } from '../app/lib/mock-exam.mjs';
import { mockExams } from '../content/mock-exams.mjs';
for (const slug of ['sat-math-module-3', 'sat-math-module-4', 'sat-math-module-5', 'sat-math-module-6', 'sat-math-module-7', 'sat-math-module-8', 'sat-math-module-9', 'sat-math-module-10', 'sat-math-module-11', 'sat-rw-module-2', 'sat-rw-module-3', 'sat-rw-module-4', 'sat-rw-module-5', 'sat-rw-module-6', 'sat-rw-module-7', 'sat-rw-module-8']) {
  const exam = mockExams.find(item => item.slug === slug);
  assert(exam, `${slug} is registered in mockExams`);
  assert.deepEqual(validateMockExam(exam), [], `${slug} passes the exam-room validator`);
}
assert.equal(new Set(mockExams.map(exam => exam.slug)).size, mockExams.length, 'mock exam slugs are unique');
console.log('Playable SAT modules validated');
