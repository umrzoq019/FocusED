import test from 'node:test';
import assert from 'node:assert/strict';
import { CAMBRIDGE_COMPUTER_SCIENCE_SUBJECTS } from '../content/cambridge-computer-science.mjs';
import { buildInternationalTables } from './lib/international-prep-import.mjs';
const [subject] = CAMBRIDGE_COMPUTER_SCIENCE_SUBJECTS;
test('Computer Science publishes the declared first chapter with complete original teaching and linked practice', () => {
  const tables = buildInternationalTables([subject]);
  assert.deepEqual(subject.units.map(row => row.name.slice(0, 3)), ['1.1', '1.2', '1.3']);
  assert.equal(tables.prep_units.length, 3); assert.equal(tables.prep_questions.length, 24);
  assert.equal(tables.prep_flashcards.length, 15); assert.equal(tables.course_lectures.length, 6);
  assert.match(subject.scope, /Chapter 1 only, not a complete AS or A Level/);
  assert.equal(subject.units.flatMap(row => row.lessons).length, 5);
  for (const row of tables.prep_questions) assert.ok(row.answer.length > 70);
});
test('Independent arithmetic checks agree with worked conversions and signed overflow examples', () => {
  assert.equal(parseInt('11010110', 2), 214); assert.equal((685).toString(16).toUpperCase(), '2AD');
  assert.equal(parseInt('11100110', 2) - 256, -26); assert.equal(parseInt('11110000', 2) - 256, 45 - 61);
  assert.equal((90 + 70) & 255, parseInt('10100000', 2)); assert.ok(90 + 70 > 127);
  assert.equal(1024 * 768 * 24 / 8 / 1024 ** 2, 2.25);
  assert.equal(48000 * 90 * 16 * 2 / 8, 17280000);
  assert.equal((2400 - 900) / 2400 * 100, 62.5);
  assert.equal(5 * 1024 ** 2, 5242880);
});
test('RLE count limits, ordering and expansion are checked against independent encoding and decoding', () => {
  const encode = source => {
    const runs = [];
    for (const symbol of source) {
      const last = runs.at(-1);
      if (last && last[1] === symbol && last[0] < 255) last[0]++;
      else runs.push([1, symbol]);
    }
    return runs;
  };
  const decode = runs => runs.map(([count, symbol]) => symbol.repeat(count)).join('');
  for (const value of ['AAAABBBBAA', 'ABABABAB', 'Z'.repeat(600), 'XXYXXX']) assert.equal(decode(encode(value)), value);
  assert.deepEqual(encode('Z'.repeat(600)).map(row => row[0]), [255, 255, 90]);
  assert.equal(encode('AAAABBBBAA').length * 2, 6); assert.equal(encode('ABABABAB').length * 2, 16);
});
