import test from 'node:test';
import assert from 'node:assert/strict';
import { FURTHER_MATH_SUBJECT, FURTHER_MATH_SYLLABUS_UNITS } from '../content/cambridge-further-mathematics.mjs';
import { INTERNATIONAL_TABLE_ORDER } from './lib/international-prep-import.mjs';
import { previousStudyOrderTables, studyOrderTables, studyOrderChanges, planStudyOrderRelease, studyOrderSql, unchangedFingerprint } from './release-further-math-study-order.mjs';

test('Hodder first-introduction sequence keeps all 24 original domains and their syllabus references', () => {
  assert.deepEqual(FURTHER_MATH_SUBJECT.units.slice(0, 7).map(row => row.key), ['fp1-matrices', 'fp1-summation', 'fp1-induction', 'fp1-polynomial-roots', 'fp1-rational-graphs', 'fp1-polar', 'fp1-vectors']);
  assert.deepEqual(FURTHER_MATH_SUBJECT.units.map(row => row.order), Array.from({ length: 24 }, (_, i) => i + 1));
  assert.deepEqual(FURTHER_MATH_SUBJECT.units.slice(7), FURTHER_MATH_SYLLABUS_UNITS.slice(7));
  for (const row of FURTHER_MATH_SUBJECT.units) {
    const previous = FURTHER_MATH_SYLLABUS_UNITS.find(unit => unit.key === row.key);
    assert.deepEqual({ ...row, order: previous.order }, previous);
  }
});

test('the course and preparation library retain every ID and original parent association', () => {
  for (const table of INTERNATIONAL_TABLE_ORDER) {
    const previous = new Map(previousStudyOrderTables[table].map(row => [row.id, row]));
    assert.equal(studyOrderTables[table].length, previous.size);
    for (const row of studyOrderTables[table]) {
      const old = previous.get(row.id);
      assert.ok(old);
      for (const field of ['course_id', 'subtopic_id', 'unit_id', 'subject_id', 'user_id']) assert.equal(row[field], old[field]);
    }
  }
  assert.equal(studyOrderChanges.length, 16);
  assert.equal(studyOrderChanges.filter(row => row.field === 'ord').length, 14);
  assert.equal(studyOrderChanges.filter(row => row.field !== 'ord').length, 2);
  assert.ok(studyOrderChanges.filter(row => row.field !== 'ord').every(change => studyOrderTables[change.table].find(row => row.id === change.id).title === 'Start here: syllabus, scope and study order'));
});

test('the overview distinguishes consolidated units from book chapters and preserves the original parent', () => {
  const overview = studyOrderTables.course_lectures.find(row => row.ord === 0);
  assert.equal(overview.subtopic_id, previousStudyOrderTables.course_lectures.find(row => row.ord === 0).subtopic_id);
  assert.match(overview.content, /chapters 1 and 6/);
  assert.match(overview.content, /remain separate FocusED units/);
  assert.match(overview.content, /official syllabus references/);
  assert.ok(overview.content.indexOf('Paper 1 · 1.4 Matrices') < overview.content.indexOf('Paper 1 · 1.1 Roots'));
});

test('release preflight is idempotent and refuses administrator order or overview changes before any writes', () => {
  assert.equal(planStudyOrderRelease(previousStudyOrderTables).length, 16);
  assert.equal(planStudyOrderRelease(studyOrderTables).length, 0);
  for (const change of studyOrderChanges) {
    const edited = structuredClone(previousStudyOrderTables);
    edited[change.table].find(row => row.id === change.id)[change.field] = change.field === 'ord' ? 99 : 'Administrator edited this overview.';
    assert.throws(() => planStudyOrderRelease(edited), /administrator changed/);
  }
  const moved = structuredClone(previousStudyOrderTables);
  moved.prep_units[0].subject_id = 'another-subject';
  assert.throws(() => planStudyOrderRelease(moved), /administrator moved/);
  const missing = structuredClone(previousStudyOrderTables);
  missing.prep_questions.pop();
  assert.throws(() => planStudyOrderRelease(missing), /cannot insert or delete/);
  const renamedCode = structuredClone(previousStudyOrderTables);
  renamedCode.courses[0].code = 'A-DIFFERENT-COURSE';
  assert.throws(() => planStudyOrderRelease(renamedCode), /course code changed/);
});

test('unrelated administrator content edits remain valid and can be checked unchanged after the release', () => {
  const edited = structuredClone(previousStudyOrderTables);
  edited.course_lectures.find(row => row.ord === 10).content = 'Administrator updated original teaching.';
  edited.prep_questions[0].answer = 'Administrator corrected the answer.';
  edited.prep_units[0].name = 'Administrator topic title';
  assert.equal(planStudyOrderRelease(edited).length, 16);
  const fingerprint = unchangedFingerprint(edited);
  for (const change of studyOrderChanges) edited[change.table].find(row => row.id === change.id)[change.field] = change.next;
  assert.equal(planStudyOrderRelease(edited).length, 0);
  assert.equal(unchangedFingerprint(edited), fingerprint);
  edited.prep_questions[0].answer = 'A different answer';
  assert.notEqual(unchangedFingerprint(edited), fingerprint);
});

test('SQL is one guarded transaction and changes only order and original overview fields', () => {
  const sql = studyOrderSql();
  assert.match(sql, /^--[\s\S]+\nbegin;\n/);
  assert.match(sql, /commit;\n$/);
  assert.equal((sql.match(/for update;/g) || []).length, 16);
  assert.equal((sql.match(/update public\./g) || []).length, 16);
  assert.doesNotMatch(sql, /\b(delete|insert|truncate|alter|create policy|auth\.users|profiles|enrollments)\b/i);
  assert.ok(sql.indexOf("raise exception 'Study-order source") < sql.indexOf('  update public.'));
  assert.match(sql, /lock_timeout = '5s'/);
});
