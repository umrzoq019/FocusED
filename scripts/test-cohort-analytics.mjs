import test from 'node:test';
import assert from 'node:assert/strict';
import { cohortOverview, inviteMessage, orderedSummatives } from '../app/lib/cohort-analytics.mjs';

const students = [{ userId: 'a', name: 'Aziza' }, { userId: 'b', name: 'Bek' }, { userId: 'c', name: 'Dilnoza' }];
const paper = mark => ({ mark, is_submitted: true });
const tests = [
    { id: 't2', name: 'Unit 2', totalMarks: 20, createdAt: '2026-11-10', studentPapers: { a: paper(16), b: paper(8) } },
    { id: 't1', name: 'Unit 1', totalMarks: 20, createdAt: '2026-10-10', studentPapers: { a: paper(14), b: paper(12), c: paper(10) } },
    { id: 't3', name: 'Unit 3', totalMarks: 20, createdAt: '2026-12-10', studentPapers: { a: paper(18), b: paper(7) } },
];

test('tests run oldest first with class average and completion', () => {
    assert.deepEqual(orderedSummatives(tests).map(row => row.id), ['t1', 't2', 't3']);
    const overview = cohortOverview(tests, students, { practice: { a: { thisWeek: 12, lastWeek: 3 } } });
    assert.deepEqual(overview.tests.map(row => [row.id, row.average, row.completion]), [['t1', 60, 100], ['t2', 60, 67], ['t3', 63, 67]]);
    assert.equal(overview.latestAverage, 63);
    assert.equal(overview.classChange, 3);
    assert.equal(overview.completion, 78);
    assert.equal(overview.practising, 1);
});

test('students who fall, score low or miss the last two tests need attention', () => {
    const overview = cohortOverview(tests, students);
    const rows = Object.fromEntries(overview.rows.map(row => [row.id, row]));
    assert.deepEqual(rows.a.scores, [70, 80, 90]);
    assert.equal(rows.a.change, 10);
    assert.deepEqual(rows.a.reasons, []);
    assert.deepEqual(rows.b.reasons, ['Latest score 35%']);
    assert.deepEqual(rows.c.reasons, ['Missed the last two tests']);
    assert.deepEqual(overview.attention.map(row => row.id).sort(), ['b', 'c']);
    const empty = cohortOverview([], []);
    assert.equal(empty.latestAverage, null);
    assert.equal(empty.completion, null);
});

test('the invite message carries a join link and the code', () => {
    const text = inviteMessage({ className: '11B Maths', code: 'AB12CD', origin: 'https://focused-edu.vercel.app' });
    assert.match(text, /https:\/\/focused-edu\.vercel\.app\/classes\?join=AB12CD/);
    assert.match(text, /code AB12CD/);
});
