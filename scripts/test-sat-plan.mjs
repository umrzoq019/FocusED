import test from 'node:test';
import assert from 'node:assert/strict';
import { skillsMap } from '../app/lib/skill-progress.mjs';
import { clearPlan, daysUntil, normalizePlan, parseTestDate, phaseAdvice, planKey, planPhase, rankDomains, readPlan, savePlan, sessionsLeft, weekPlan, weekStart } from '../app/lib/sat-plan.mjs';

const at = (y, m, d, h = 12) => new Date(y, m - 1, d, h, 0, 0);
const NOW = at(2026, 12, 8); // Tuesday
const memory = () => { const data = new Map(); return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), removeItem: key => data.delete(key), data }; };
const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('full'); }, removeItem() { throw new Error('blocked'); } };
const attempts = (correct, total) => [{ correct, total }];
const mapsFrom = (math = {}, rw = {}) => ({ math: skillsMap('math', math), rw: skillsMap('rw', rw) });
const drills = { math: { algebra: 3, 'advanced-math': 2, 'problem-solving-data': 3, 'geometry-trigonometry': 2 }, rw: { 'craft-structure': 3, 'information-ideas': 3, 'standard-english': 2, 'expression-ideas': 3 } };
const nextSet = (kind, unit, count, skip) => { for (let n = 1; n <= count; n++) if (!skip.includes(n)) return n; return 1; };

test('test dates are real calendar dates', () => {
    assert.notEqual(parseTestDate('2027-03-13'), null);
    for (const bad of ['2027-02-30', '2027-13-01', '2027-3-1', '13/03/2027', '', null, undefined, 'soon', '2027-03-13T10:00']) assert.equal(parseTestDate(bad), null, String(bad));
    assert.notEqual(parseTestDate('2028-02-29'), null);
    assert.equal(parseTestDate('2027-02-29'), null);
});

test('days until the test ignore the time of day', () => {
    assert.equal(daysUntil('2026-12-08', at(2026, 12, 8, 0)), 0);
    assert.equal(daysUntil('2026-12-08', at(2026, 12, 8, 23)), 0);
    assert.equal(daysUntil('2026-12-09', at(2026, 12, 8, 23)), 1);
    assert.equal(daysUntil('2026-12-07', NOW), -1);
    assert.equal(daysUntil('2027-01-08', NOW), 31);
    assert.equal(daysUntil('nonsense', NOW), null);
});

test('days count whole calendar days across a clock change', () => {
    assert.equal(daysUntil('2027-03-29', at(2027, 3, 26, 23)), 3);
    assert.equal(daysUntil('2026-11-02', at(2026, 10, 30, 1)), 3);
});

test('the phase follows the days left', () => {
    assert.equal(planPhase(null), 'open');
    assert.equal(planPhase(-1), 'past');
    assert.equal(planPhase(0), 'final');
    assert.equal(planPhase(7), 'final');
    assert.equal(planPhase(8), 'build');
    assert.equal(planPhase(28), 'build');
    assert.equal(planPhase(29), 'steady');
    for (const phase of ['open', 'steady', 'build', 'final', 'past']) assert.ok(phaseAdvice(phase).length > 20, phase);
});

test('a week starts on Monday at midnight', () => {
    const monday = new Date(2026, 11, 7).getTime();
    assert.equal(weekStart(at(2026, 12, 8)), monday);
    assert.equal(weekStart(at(2026, 12, 7, 0)), monday);
    assert.equal(weekStart(at(2026, 12, 13, 23)), monday);
    assert.equal(weekStart(at(2026, 12, 14, 0)), new Date(2026, 11, 14).getTime());
});

test('a plan needs 1 to 7 whole sessions and a sensible date', () => {
    assert.deepEqual(normalizePlan({ testDate: '2027-03-13', sessions: 3 }, NOW), { testDate: '2027-03-13', sessions: 3 });
    assert.deepEqual(normalizePlan({ testDate: '', sessions: '4' }, NOW), { testDate: null, sessions: 4 });
    assert.deepEqual(normalizePlan({ sessions: 2 }, NOW), { testDate: null, sessions: 2 });
    for (const sessions of [0, 8, 2.5, -1, 'many', null, NaN]) assert.equal(normalizePlan({ testDate: null, sessions }, NOW), null, String(sessions));
    assert.equal(normalizePlan({ testDate: '2031-01-01', sessions: 3 }, NOW), null, 'more than two years ahead');
    assert.equal(normalizePlan({ testDate: '2027-02-31', sessions: 3 }, NOW), null);
    assert.equal(normalizePlan('x', NOW), null);
    assert.equal(normalizePlan(null, NOW), null);
});

test('the plan is saved per account and survives blocked storage', () => {
    const storage = memory();
    assert.equal(readPlan(storage, 'u1', NOW), null);
    assert.deepEqual(savePlan(storage, 'u1', { testDate: '2027-03-13', sessions: 3 }, NOW), { testDate: '2027-03-13', sessions: 3 });
    assert.deepEqual(readPlan(storage, 'u1', NOW), { testDate: '2027-03-13', sessions: 3 });
    assert.equal(readPlan(storage, 'u2', NOW), null);
    assert.equal(savePlan(storage, 'u1', { testDate: 'bad', sessions: 3 }, NOW), null);
    assert.deepEqual(readPlan(storage, 'u1', NOW), { testDate: '2027-03-13', sessions: 3 }, 'a rejected save keeps the old plan');
    storage.data.set(planKey('u3'), '{not json');
    assert.equal(readPlan(storage, 'u3', NOW), null);
    assert.equal(clearPlan(storage, 'u1'), true);
    assert.equal(readPlan(storage, 'u1', NOW), null);
    assert.equal(readPlan(broken, 'u1', NOW), null);
    assert.equal(savePlan(broken, 'u1', { testDate: null, sessions: 2 }, NOW), null);
    assert.equal(clearPlan(broken, 'u1'), false);
    for (const actor of ['', 'a:b', null, 'x'.repeat(81)]) { assert.equal(savePlan(storage, actor, { testDate: null, sessions: 2 }, NOW), null); assert.equal(readPlan(storage, actor, NOW), null); }
});

test('weak domains come first, then untouched ones, then the rest', () => {
    const maps = mapsFrom({ Algebra: attempts(3, 10), 'Advanced math': attempts(9, 10) }, { 'Craft and structure': attempts(5, 10) });
    const ranked = rankDomains(maps);
    assert.deepEqual(ranked.slice(0, 2).map(row => [row.domain, row.why]), [['Algebra', 'weak'], ['Craft and structure', 'weak']]);
    assert.ok(ranked.slice(2, 8).every(row => row.why === 'fresh' || row.why === 'keep'));
    assert.equal(ranked.at(-1).domain, 'Advanced math');
    assert.equal(ranked.length, 8);
    assert.deepEqual(rankDomains({}), []);
});

test('a week is as many sessions as chosen, none repeated, weakest first', () => {
    const maps = mapsFrom({ Algebra: attempts(3, 10) }, { 'Craft and structure': attempts(5, 10) });
    const plan = weekPlan({ maps, drills, sessions: 4, phase: 'steady', nextSet });
    assert.equal(plan.todo.length, 4);
    assert.equal(plan.todo[0].domain, 'Algebra'); assert.equal(plan.todo[1].domain, 'Craft and structure');
    assert.equal(new Set(plan.todo.map(item => item.href)).size, 4);
    assert.ok(plan.todo.every(item => item.type === 'drill' && item.href.startsWith('/mock-exams/drill/')));
});

test('finished sessions count toward the week and shrink what is left', () => {
    const maps = mapsFrom();
    const done = [{ type: 'drill', label: 'Algebra · drill set 1 of 3', href: '/mock-exams/drill/math/algebra/1' }];
    const plan = weekPlan({ maps, drills, sessions: 3, phase: 'steady', done, nextSet });
    assert.equal(plan.left, 2); assert.equal(plan.todo.length, 2); assert.equal(plan.done.length, 1);
    const finished = weekPlan({ maps, drills, sessions: 1, phase: 'steady', done, nextSet });
    assert.equal(finished.left, 0); assert.deepEqual(finished.todo, []);
    const over = weekPlan({ maps, drills, sessions: 1, phase: 'steady', done: [...done, ...done], nextSet });
    assert.equal(over.left, 0);
});

test('the last week starts with one timed module, and only one', () => {
    const maps = mapsFrom({ Algebra: attempts(2, 10) });
    const plan = weekPlan({ maps, drills, sessions: 3, phase: 'final', nextSet });
    assert.equal(plan.todo[0].type, 'module'); assert.equal(plan.todo[0].kind, 'math');
    assert.equal(plan.todo.filter(item => item.type === 'module').length, 1);
    const after = weekPlan({ maps, drills, sessions: 3, phase: 'final', done: [{ type: 'module', label: 'Timed Math module', href: '/x' }], nextSet });
    assert.equal(after.todo.filter(item => item.type === 'module').length, 0);
});

test('a timed module joins the build weeks only with four or more sessions, on the other section', () => {
    const maps = mapsFrom({ Algebra: attempts(2, 10) });
    assert.equal(weekPlan({ maps, drills, sessions: 3, phase: 'build', nextSet }).todo.some(item => item.type === 'module'), false);
    const four = weekPlan({ maps, drills, sessions: 4, phase: 'build', nextSet });
    assert.equal(four.todo.filter(item => item.type === 'module').length, 1);
    assert.equal(four.todo[0].kind, 'rw');
});

test('seven sessions never repeat a drill set while sets remain, and fall back to lessons without drills', () => {
    const plan = weekPlan({ maps: mapsFrom(), drills, sessions: 7, phase: 'steady', nextSet });
    assert.equal(plan.todo.length, 7); assert.equal(new Set(plan.todo.map(item => item.href)).size, 7);
    const noDrills = weekPlan({ maps: mapsFrom({ Algebra: attempts(2, 10) }), drills: {}, sessions: 2, phase: 'steady', nextSet });
    assert.ok(noDrills.todo.every(item => item.type === 'lesson' && item.href.includes('/exam-prep/')));
});

test('an empty map or a silly session count cannot crash the plan', () => {
    assert.deepEqual(weekPlan({ maps: {}, drills, sessions: 3, phase: 'steady', nextSet }).todo, []);
    assert.equal(weekPlan({ maps: mapsFrom(), drills, sessions: 99, phase: 'steady', nextSet }).todo.length, 7);
    assert.equal(weekPlan({ maps: mapsFrom(), drills, sessions: 'x', phase: 'steady', nextSet }).target, 1);
});

test('sessions left before the test are counted in whole weeks', () => {
    assert.equal(sessionsLeft('2026-12-15', 3, NOW), 3);
    assert.equal(sessionsLeft('2026-12-16', 3, NOW), 6);
    assert.equal(sessionsLeft('2026-12-08', 3, NOW), 0);
    assert.equal(sessionsLeft('2026-12-01', 3, NOW), null);
    assert.equal(sessionsLeft(null, 3, NOW), null);
});

test('a mistakes review joins the week once a section has enough saved mistakes, and only one', () => {
    const maps = mapsFrom({ Algebra: attempts(2, 10) });
    const none = weekPlan({ maps, drills, sessions: 3, phase: 'steady', nextSet, mistakes: { math: 3, rw: 0 } });
    assert.equal(none.todo.some(item => item.type === 'review'), false, 'under four is not enough');
    const plan = weekPlan({ maps, drills, sessions: 3, phase: 'steady', nextSet, mistakes: { math: 5, rw: 9 } });
    assert.equal(plan.todo.length, 3);
    assert.equal(plan.todo.filter(item => item.type === 'review').length, 1);
    const review = plan.todo.find(item => item.type === 'review');
    assert.equal(review.kind, 'rw', 'the section with more mistakes');
    assert.equal(review.href, '/mock-exams/mistakes/reading-writing');
});

test('a finished review is not offered again this week, and the last week keeps to the module and drills', () => {
    const maps = mapsFrom({ Algebra: attempts(2, 10) });
    const done = [{ type: 'review', label: 'Math · mistakes review', href: '/mock-exams/mistakes/math' }];
    assert.equal(weekPlan({ maps, drills, sessions: 3, phase: 'steady', done, nextSet, mistakes: { math: 6 } }).todo.some(item => item.type === 'review'), false);
    assert.equal(weekPlan({ maps, drills, sessions: 3, phase: 'final', nextSet, mistakes: { math: 6 } }).todo.some(item => item.type === 'review'), false);
});

test('the plan is unchanged when no mistakes are passed', () => {
    const maps = mapsFrom({ Algebra: attempts(2, 10) });
    assert.deepEqual(weekPlan({ maps, drills, sessions: 3, phase: 'steady', nextSet }), weekPlan({ maps, drills, sessions: 3, phase: 'steady', nextSet, mistakes: {} }));
});
