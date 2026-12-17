// Official SAT result entry: validation, weakest-first analysis and local history.
import assert from 'node:assert/strict';
import { analyseOfficialResult, checkOfficialResult, readOfficialResults, removeOfficialResult, saveOfficialResult, totalTrend } from '../app/lib/official-sat-results.mjs';

const memory = () => { const map = new Map(); return { getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, String(v)) }; };

assert.ok(checkOfficialResult({}).errors.length >= 2, 'empty form is rejected');
assert.match(checkOfficialResult({ label: 'T', rw: '655' }).errors.join(), /multiple of 10/);
assert.match(checkOfficialResult({ label: 'T', rw: '900' }).errors.join(), /200 to 800/);
assert.match(checkOfficialResult({ label: 'T', domains: { Algebra: { correct: '9', total: '8' } } }).errors.join(), /cannot be more/);
assert.match(checkOfficialResult({ label: 'T', domains: { Algebra: { correct: '5' } } }).errors.join(), /both numbers/);

const { errors, result } = checkOfficialResult({ label: ' Bluebook Practice Test 4 ', date: '2026-12-10', rw: '640', math: '700', domains: {
  Algebra: { correct: '14', total: '15' }, 'Advanced math': { correct: '7', total: '14' }, 'Geometry and trigonometry': { correct: '4', total: '6' },
  'Craft and structure': { correct: '12', total: '14' }, 'Standard English conventions': { correct: '6', total: '13' }, 'Expression of ideas': { correct: '', total: '' } } });
assert.deepEqual(errors, []);
assert.equal(result.label, 'Bluebook Practice Test 4');
assert.equal(result.domains.length, 5, 'blank rows are skipped');

const analysis = analyseOfficialResult(result);
assert.equal(analysis.total, 1340);
assert.deepEqual(analysis.rows.map(row => row.domain), ['Standard English conventions', 'Advanced math', 'Geometry and trigonometry', 'Craft and structure', 'Algebra']);
assert.deepEqual(analysis.rows.map(row => row.level), ['work', 'work', 'review', 'strong', 'strong']);
assert.deepEqual(analysis.focus.map(row => row.domain), ['Standard English conventions', 'Advanced math']);
assert.match(analysis.rows[0].href, /^\/exam-prep\/sat/);
assert.equal(analysis.rows[1].unit, 'advanced-math');

const store = memory();
saveOfficialResult(result, store, 1);
const list = saveOfficialResult({ ...result, label: 'Test 5', rw: 660, math: 720 }, store, 2);
assert.equal(list[0].label, 'Test 5');
assert.equal(totalTrend(list), 40);
assert.equal(readOfficialResults(store).length, 2);
assert.equal(removeOfficialResult('2', store).length, 1);
store.setItem('focused:official-sat-results', '{bad');
assert.deepEqual(readOfficialResults(store), [], 'corrupt storage reads as empty');
console.log('Official SAT result analysis verified');
