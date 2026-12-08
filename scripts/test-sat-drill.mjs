import assert from 'node:assert/strict';
import test from 'node:test';
import { mockExams } from '../content/mock-exams.mjs';
import { SAT_DOMAINS } from '../app/lib/sat-study-links.mjs';
import { validateMockExam } from '../app/lib/mock-exam.mjs';
import { DRILL_SIZE, allDrills, buildDrill, drillChunks, drillHref, drillPool, drillSetCount, drillSlug } from '../app/lib/sat-drill.mjs';

const fake = (slug, kind, domains) => ({ slug, kind, passages: [], questions: domains.map((domain, i) => ({ id: slug + '-' + i, domain })) });

test('the pool takes turns between modules so each set mixes them', () => {
  const pool = drillPool([fake('a', 'math', ['X', 'X', 'X']), fake('b', 'math', ['X', 'X']), fake('c', 'rw', ['X'])], 'math', 'X');
  assert.deepEqual(pool.map(item => item.question.id), ['a-0', 'b-0', 'a-1', 'b-1', 'a-2']);
});

test('sets hold eight questions and a short leftover joins the previous set', () => {
  const pool = n => Array.from({ length: n }, (_, i) => i);
  assert.deepEqual(drillChunks(pool(16)).map(c => c.length), [8, 8]);
  assert.deepEqual(drillChunks(pool(18)).map(c => c.length), [8, 10], 'two leftover questions are folded in');
  assert.deepEqual(drillChunks(pool(20)).map(c => c.length), [8, 8, 4]);
  assert.deepEqual(drillChunks(pool(5)).map(c => c.length), [5]);
  assert.deepEqual(drillChunks([]), []);
  assert.equal(DRILL_SIZE, 8);
});

test('every official domain has at least one drill and every drill is a valid, uniquely named practice set', () => {
  const drills = allDrills(mockExams);
  const slugs = new Set();
  for (const kind of ['math', 'rw']) for (const row of SAT_DOMAINS[kind]) assert.ok(drillSetCount(mockExams, kind, row.domain) >= 1, `${kind} ${row.domain} has no drill`);
  assert.ok(drills.length >= 8);
  for (const { kind, unit, set } of drills) {
    const exam = buildDrill(mockExams, kind, unit, set);
    assert.deepEqual(validateMockExam(exam), [], exam?.slug);
    assert.equal(exam.slug, drillSlug(kind, unit, set));
    assert.ok(!slugs.has(exam.slug)); slugs.add(exam.slug);
    assert.ok(exam.questions.length >= 4 && exam.questions.length <= 11);
    const domain = SAT_DOMAINS[kind].find(row => row.unit === unit).domain;
    assert.ok(exam.questions.every(question => question.domain === domain), 'only the chosen domain');
  }
});

test('no question appears in two sets of the same domain, and sets draw from more than one module', () => {
  for (const kind of ['math', 'rw']) for (const row of SAT_DOMAINS[kind]) {
    const ids = [];
    for (let set = 1; set <= drillSetCount(mockExams, kind, row.domain); set++) ids.push(...buildDrill(mockExams, kind, row.unit, set).questions.map(q => q.id));
    assert.equal(new Set(ids).size, ids.length);
    const prefixes = new Set(buildDrill(mockExams, kind, row.unit, 1).questions.map(q => q.id.split('-')[0]));
    assert.ok(prefixes.size > 1, `${row.domain} set 1 mixes modules`);
  }
});

test('reading drills carry only the passages their questions use', () => {
  const exam = buildDrill(mockExams, 'rw', 'craft-structure', 1);
  assert.equal(exam.passages.length, exam.questions.length);
  assert.ok(exam.questions.every(question => exam.passages.some(passage => passage.id === question.passageId)));
});

test('unknown sections, domains and set numbers are rejected', () => {
  assert.equal(buildDrill(mockExams, 'math', 'algebra', 99), null);
  assert.equal(buildDrill(mockExams, 'math', 'algebra', 0), null);
  assert.equal(buildDrill(mockExams, 'math', 'algebra', 'x'), null);
  assert.equal(buildDrill(mockExams, 'math', 'poetry', 1), null);
  assert.equal(buildDrill(mockExams, 'science', 'algebra', 1), null);
  assert.equal(drillHref('rw', 'craft-structure', 2), '/mock-exams/drill/reading-writing/craft-structure/2');
});
