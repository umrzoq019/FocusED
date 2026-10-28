import test from 'node:test';
import assert from 'node:assert/strict';
import { FURTHER_MATH_SUBJECT } from '../content/cambridge-further-mathematics.mjs';
import { FURTHER_MATH_CHECKPOINTS, checkpointBody } from '../content/further-math-checkpoints.mjs';
import { buildCheckpointTables } from './seed-further-math-checkpoints.mjs';
import { planInternationalImport } from './lib/international-prep-import.mjs';
import { parseLessonActivity } from '../app/lib/lesson-activity.mjs';
import { parseLessonContent } from '../app/lib/lesson-reading.mjs';

test('each 9231 unit has an original, bounded interactive checkpoint with feedback', () => {
  const units = FURTHER_MATH_SUBJECT.units;
  assert.deepEqual(Object.keys(FURTHER_MATH_CHECKPOINTS).sort(), units.map(unit => unit.key).sort());
  const positions = new Set();
  for (const unit of units) {
    const activities = FURTHER_MATH_CHECKPOINTS[unit.key];
    assert.ok(activities.length >= 1);
    for (const item of activities) {
      assert.equal(item.type, 'mcq');
      assert.ok(item.question.length >= 20 && item.question.length <= 500);
      assert.ok(item.explanation.length >= 30 && item.explanation.length <= 1000);
      assert.ok(item.options.length >= 2 && item.options.length <= 5);
      assert.equal(new Set(item.options).size, item.options.length);
      assert.ok(item.options.every(option => option.length > 0 && option.length <= 300));
      assert.ok(Number.isInteger(item.correctIndex) && item.correctIndex >= 0 && item.correctIndex < item.options.length);
      positions.add(item.correctIndex);
      assert.ok(checkpointBody(unit.key).includes(JSON.stringify(item)));
      assert.ok(parseLessonActivity(JSON.stringify(item)), unit.key);
    }
    assert.equal(parseLessonContent(checkpointBody(unit.key)).blocks.filter(block => block.type === 'activity').length, activities.length, unit.key);
  }
  assert.equal(positions.size, 4);
  assert.throws(() => checkpointBody('unknown-unit'), /No checkpoint/);
});

test('numerical examples have independently calculated answers', () => {
  const answer = key => { const item = FURTHER_MATH_CHECKPOINTS[key][0]; return item.options[item.correctIndex]; };
  assert.equal(answer('fp1-polynomial-roots'), String(5 ** 2 - 2 * 6));
  assert.equal(answer('mechanics-circular'), `${2 * 3 ** 2 / 3} N`);
  assert.equal(answer('mechanics-elasticity'), `${12 * .5 / 2} N`);
  assert.equal(answer('statistics-chi-square'), String((3 - 1) * (4 - 1)));
  assert.equal(answer('statistics-pgf'), String(0 * .25 + 1 * .5 + 2 * .25));
});

test('new checkpoint records are additive and preserve administrator edits', () => {
  const source = buildCheckpointTables();
  assert.equal(source.prep_materials.length, 24);
  assert.equal(source.course_lectures.length, 24);
  assert.ok(Object.entries(source).filter(([table]) => !['prep_materials', 'course_lectures'].includes(table)).every(([, rows]) => rows.length === 0));
  const edited = structuredClone(source);
  edited.prep_materials[0].url = 'An administrator changed this resource.';
  edited.course_lectures[0].content = 'An administrator changed this lesson.';
  const plan = planInternationalImport(source, edited);
  assert.ok(plan.every(row => row.missingRows.length === 0 && row.updates.length === 0));
  edited.course_lectures[0].subtopic_id = 'another-parent';
  assert.throws(() => planInternationalImport(source, edited), /administrator moved/);
});
