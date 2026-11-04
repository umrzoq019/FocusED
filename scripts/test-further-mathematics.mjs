import test from 'node:test';
import assert from 'node:assert/strict';
import { FURTHER_MATH_SUBJECT, FURTHER_MATH_PAPERS, FURTHER_MATH_FIGURES } from '../content/cambridge-further-mathematics.mjs';
import { CAMBRIDGE_SUBJECTS } from '../content/cambridge-curriculum.mjs';
import { buildInternationalTables, planInternationalImport, curriculumUUID } from './lib/international-prep-import.mjs';
import { COURSE_PREP_LINKS } from '../app/lib/prep-course-links.mjs';
import { PREP_LESSON_ORDER } from '../app/lib/prep-lesson-order.mjs';
import { parseLessonDiagram } from '../app/lib/lesson-diagrams.mjs';
import './test-further-math-study-order.mjs';

const subject = FURTHER_MATH_SUBJECT;
const tables = buildInternationalTables([subject]);
const close = (actual, expected, tolerance = 1e-10) => assert.ok(Math.abs(actual - expected) < tolerance, `${actual} differs from ${expected}`);

test('9231 is one distinct course with all 24 ordered topic domains and its own native content', () => {
  assert.equal(CAMBRIDGE_SUBJECTS.filter(row => row.key === subject.key).length, 1);
  assert.deepEqual(subject.units.map(row => row.order), Array.from({ length: 24 }, (_, i) => i + 1));
  assert.deepEqual(FURTHER_MATH_PAPERS.map(row => row.topics), [7, 6, 6, 5]);
  assert.deepEqual(FURTHER_MATH_PAPERS.map(row => [row.minutes, row.marks]), [[120,75],[120,75],[90,50],[90,50]]);
  assert.equal(FURTHER_MATH_PAPERS.reduce((n, row) => n + row.aLevelWeight, 0), 100);
  assert.equal(FURTHER_MATH_PAPERS[1].asWeight, null);
  assert.match(subject.scope, /AS candidates take Paper 1 with either Paper 3 or Paper 4/);
  assert.match(subject.scope, /not exhaustive/);
  assert.equal(tables.prep_questions.length, 96);
  assert.equal(tables.prep_flashcards.length, 72);
  assert.equal(tables.course_lectures.length, 25);
  for (const unit of subject.units) {
    assert.equal(unit.questions.length, 4);
    assert.equal(unit.flashcards.length, 3);
    assert.ok(unit.lessons[0].body.split(/\s+/).length >= 650);
    assert.match(unit.lessons[0].body, /Worked example 1/);
    assert.match(unit.lessons[0].body, /Worked example 2/);
    assert.ok(unit.questions.every(row => row.question.length > 20 && row.answer.length > 30));
  }
});

test('course, topic practice and authored lesson order use generated stable native links', () => {
  const courseId = curriculumUUID('course', subject.key);
  const link = COURSE_PREP_LINKS[courseId];
  assert.equal(link?.type, 'a-level');
  assert.equal(link?.subjectId, 'focused-international-v1-subject-' + subject.key);
  for (const unit of subject.units) {
    const key = subject.key + '-' + unit.key;
    const subtopic = curriculumUUID('unit', key);
    assert.equal(link.units[subtopic], 'focused-international-v1-unit-' + key);
    assert.equal(PREP_LESSON_ORDER['focused-international-v1-lesson-' + key + '-' + unit.lessons[0].key], 10);
  }
});

test('the additive import preserves existing administrator changes and rejects moved parents', () => {
  const edited = structuredClone(tables);
  edited.courses[0].description = 'Administrator course description';
  edited.course_lectures[1].content = 'Administrator revised lesson';
  edited.prep_questions[0].answer = 'Administrator revised worked answer';
  const plan = planInternationalImport(tables, edited);
  assert.ok(plan.every(row => row.missingRows.length === 0 && row.updates.length === 0));
  edited.prep_units[0].subject_id = 'another-subject';
  assert.throws(() => planInternationalImport(tables, edited), /administrator moved/);
  const noOriginalRows = planInternationalImport(tables, {});
  assert.ok(noOriginalRows.every(row => row.missingRows.every(record => tables[row.table].some(source => source.id === record.id))));
});

test('every teaching figure is bounded native data, with numerical values checked against the mathematical model', () => {
  assert.equal(Object.keys(FURTHER_MATH_FIGURES).length, 10);
  for (const [key, diagram] of Object.entries(FURTHER_MATH_FIGURES)) {
    assert.ok(subject.units.some(unit => unit.key === key));
    assert.ok(parseLessonDiagram(JSON.stringify(diagram)), key);
    assert.doesNotMatch(JSON.stringify(diagram), /<script|https?:\/\//i);
  }
  const rational = FURTHER_MATH_FIGURES['fp1-rational-graphs'];
  rational.categories.forEach((x, i) => close(rational.series[0].values[i], +x + 1/+x));
  const projectile = FURTHER_MATH_FIGURES['mechanics-projectiles'];
  projectile.categories.forEach((t, i) => close(projectile.series[0].values[i], 14*(+t) - 4.9*(+t)**2));
  const elasticity = FURTHER_MATH_FIGURES['mechanics-elasticity'];
  elasticity.categories.forEach((x, i) => close(elasticity.series[0].values[i], 15.68*(+x)/.8));
  const cdf = FURTHER_MATH_FIGURES['statistics-continuous'];
  cdf.categories.forEach((x, i) => close(cdf.series[0].values[i], (+x)**2/4));
  close(FURTHER_MATH_FIGURES['statistics-pgf'].series[0].values.reduce((a,b) => a+b, 0), 1);
});

test('independently check worked algebra, vector and differential-equation examples', () => {
  const roots = [-1,2,3];
  roots.forEach(x => close(x**3-4*x*x+x+6, 0));
  roots.map(x => x+2).forEach(y => close(y**3-10*y*y+29*y-20, 0));
  const a = [1,2,0], b = [0,1,3], cross = [6,-3,1];
  close(a.reduce((s,x,i) => s+x*cross[i],0), 0);
  close(b.reduce((s,x,i) => s+x*cross[i],0), 0);
  for (const x of [-1,0,.5,2]) {
    const y = Math.exp(x)/3+2*Math.exp(-2*x)/3;
    const dy = Math.exp(x)/3-4*Math.exp(-2*x)/3;
    close(dy+2*y, Math.exp(x));
  }
  close(3*Math.cosh(Math.log(2))-Math.sinh(Math.log(2)), 3);
});

test('worked mechanics conserves the right quantities and respects physical constraints', () => {
  // Direct collision: 2 kg at 5 m/s into 3 kg at rest, restitution 1/2.
  close(2*.5+3*3, 2*5);
  close((3-.5)/(5-0), .5);
  close(.5*2*5**2-(.5*2*.5**2+.5*3*3**2), 11.25);
  // Vertical string: limiting bottom speed squared 5gr yields zero top tension.
  const g=9.8, r=2, m=.4, bottomSquared=5*g*r, topSquared=bottomSquared-4*g*r;
  close(m*topSquared/r-m*g, 0);
  // Natural-length release: nonzero turning extension balances gravity and elastic energy.
  const l=1, modulus=19.6, mass=.5, extension=2*mass*g*l/modulus;
  close(mass*g*extension, modulus*extension**2/(2*l));
});

test('worked statistical results use correct probabilities, degrees of freedom and moments', () => {
  const expected=25, observed=[18,22,27,33];
  close(observed.reduce((sum,x) => sum+(x-expected)**2/expected,0), 5.04);
  close(1/2**8, .00390625);
  const probability=[1/6,1/3,1/2];
  const mean=probability.reduce((s,p,x)=>s+x*p,0);
  const second=probability.reduce((s,p,x)=>s+x*x*p,0);
  close(mean,4/3); close(second-mean**2,5/9);
  close((9*4+14*9)/23,162/23);
  close(Math.sqrt((162/23)*(1/10+1/15)),Math.sqrt(27/23));
});
