import assert from 'node:assert/strict';
import { filterByPaper, paperFromText, paperLabel, subjectPapers, unitPapers } from '../app/lib/exam-papers.mjs';

assert.deepEqual(unitPapers({ papers: ['2', '1', '1', 'x', 4] }), ['1', '2', '4']);
assert.deepEqual(unitPapers({}), []);
const units = [{ id: 'a', papers: ['1', '2'] }, { id: 'b', papers: ['4'] }, { id: 'c' }];
assert.deepEqual(subjectPapers(units), ['1', '2', '4']);
assert.deepEqual(filterByPaper(units, '4').map(u => u.id), ['b']);
assert.equal(filterByPaper(units, '').length, 3);
assert.equal(paperLabel('sub_alevel_phys', '1'), 'Paper 1 · Multiple choice');
assert.equal(paperLabel('unknown', '3'), 'Paper 3');
assert.equal(paperLabel('sub_alevel_phys', '4', { short: true }), 'P4');
assert.equal(paperFromText('physics paper 4'), '4');
assert.equal(paperFromText('chemistry p2'), '2');
assert.equal(paperFromText('physics 4'), '');
console.log('Exam papers: 12 checks passed.');
