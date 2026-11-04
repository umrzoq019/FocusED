import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSE_CHECKPOINTS, courseCheckpointBody } from '../content/interactive-course-checkpoints.mjs';
import { SAT_IELTS_SUBJECTS } from '../content/sat-ielts-curriculum.mjs';
import { AP_SUBJECTS } from '../content/ap-curriculum.mjs';
import { CAMBRIDGE_COMPUTER_SCIENCE_SUBJECTS } from '../content/cambridge-computer-science.mjs';
import { parseLessonActivity } from '../app/lib/lesson-activity.mjs';
import { parseLessonContent } from '../app/lib/lesson-reading.mjs';
import { buildInteractiveCourseTables, assertCheckpointParents } from './seed-interactive-course-checkpoints.mjs';
import { planInternationalImport } from './lib/international-prep-import.mjs';

test('checks refer to existing units and render with valid feedback', () => {
  const subjects = [...SAT_IELTS_SUBJECTS, ...AP_SUBJECTS, ...CAMBRIDGE_COMPUTER_SCIENCE_SUBJECTS];
  assert.equal(COURSE_CHECKPOINTS.length, 5);
  assert.equal(new Set(COURSE_CHECKPOINTS.map(item => `${item.subject}/${item.unit}`)).size, 5);
  for (const item of COURSE_CHECKPOINTS) {
    const subject = subjects.find(subject => subject.key === item.subject);
    assert.equal(subject?.examType, item.examType);
    assert.ok(subject.units.some(unit => unit.key === item.unit), item.unit);
    assert.equal(item.activities.length, 2);
    assert.equal(parseLessonContent(courseCheckpointBody(item)).blocks.filter(block => block.type === 'activity').length, 2);
    for (const activity of item.activities) assert.ok(parseLessonActivity(JSON.stringify(activity)), item.title);
  }
});

test('numeric checks and lesson explanations have independently verified answers', () => {
  const answer = (subject, index) => { const activity = COURSE_CHECKPOINTS.find(item => item.subject === subject).activities[index]; return activity.options[activity.correctIndex]; };
  assert.equal(answer('sat-mathematics', 1), String((19 - 4) / 2.5));
  assert.equal(answer('calculus-ab', 1), String(2 * 3));
  assert.equal(answer('calculus-bc', 1), '2e²');
  assert.equal(Number(answer('cambridge-9618-information-representation', 0).replace('−', '-')), -128 + 64 + 32 + 16 + 8 + 2);
  assert.match(answer('ielts-academic-writing', 1), /10 million, in opposite directions/);
});

test('the import adds only new records and preserves edited records or rejects moved records', () => {
  const tables = buildInteractiveCourseTables();
  assert.equal(tables.prep_materials.length, 5);
  assert.equal(tables.course_lectures.length, 5);
  assert.ok(Object.entries(tables).filter(([name]) => !['prep_materials', 'course_lectures'].includes(name)).every(([, rows]) => rows.length === 0));
  const existing = structuredClone(tables);
  existing.prep_materials[0].url = 'An administrator edited this resource';
  existing.course_lectures[0].content = 'An administrator edited this lesson';
  const plan = planInternationalImport(tables, existing);
  assert.ok(plan.every(row => row.missingRows.length === 0 && row.updates.length === 0));
  existing.course_lectures[0].subtopic_id = 'another-parent';
  assert.throws(() => planInternationalImport(tables, existing), /administrator moved/);
});

test('missing or moved parents abort before a write can be attempted', async () => {
  const calls = [];
  const db = { from(table) { calls.push(table); return { select() { return { in: async () => ({ data: [], error: null }) }; } }; } };
  await assert.rejects(assertCheckpointParents(db), /missing or moved; no writes started/);
  assert.deepEqual(calls, ['prep_subjects']);
});
