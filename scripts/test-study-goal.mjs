import assert from 'node:assert/strict';
import { ATLAS_CONCEPTS, ATLAS_EXAMS, conceptHref, conceptsForExam } from '../content/knowledge-atlas.mjs';
import { publicStudyGuides } from '../content/public-study-guides.mjs';
import { PREP_EXAM_TYPES } from '../app/lib/prep-navigation.mjs';
import { GOAL_EXAMS, PRACTICE_HREF, conceptOfDay, normalizeGoal, readDone, readGoal, readWeek, saveDone, saveGoal, todayPlan } from '../app/lib/study-goal.mjs';
import { TODAY_COPY } from '../app/lib/today-plan-copy.mjs';

// The atlas: unique ids, real lessons, real exam routes, and every exam tests something.
const ids = ATLAS_CONCEPTS.map(concept => concept.id);
assert.equal(new Set(ids).size, ids.length, 'concept ids are unique');
const guides = new Set(publicStudyGuides.map(guide => guide.slug));
for (const concept of ATLAS_CONCEPTS) {
    if (concept.guide) assert.ok(guides.has(concept.guide), concept.id + ' links a missing lesson');
    assert.ok(concept.exams.length > 0 && concept.exams.every(id => GOAL_EXAMS.includes(id)), concept.id + ' has unknown exams');
    assert.ok(concept.can.endsWith('.'), concept.id + ' says what the learner can do');
}
for (const exam of ATLAS_EXAMS) {
    assert.ok(Object.keys(PREP_EXAM_TYPES).includes(exam.id), exam.id + ' has a preparation library');
    assert.equal(exam.href, '/exam-prep/' + exam.id);
    assert.ok(conceptsForExam(exam.id).length >= 5, exam.id + ' tests too little of the atlas');
    assert.ok(PRACTICE_HREF[exam.id], exam.id + ' has a practice route');
}
assert.equal(conceptHref(ATLAS_CONCEPTS.find(concept => concept.id === 'quadratics')), '/learn/ib-aa-quadratic-graphs');
assert.equal(conceptHref(ATLAS_CONCEPTS.find(concept => concept.id === 'integration'), 'ap'), '/exam-prep/ap');

// Goals: invalid input is dropped, bad dates are cleared, minutes fall back.
assert.equal(normalizeGoal({ exam: 'gre' }), null);
assert.deepEqual(normalizeGoal({ exam: 'sat', date: '2027-02-30', minutes: 7 }), { exam: 'sat', date: '', minutes: 40 });
assert.deepEqual(normalizeGoal({ exam: 'ielts', date: '2027-03-13', minutes: '60' }), { exam: 'ielts', date: '2027-03-13', minutes: 60 });

const store = new Map();
const storage = { getItem: key => store.get(key) ?? null, setItem: (key, value) => store.set(key, String(value)), removeItem: key => store.delete(key) };
assert.equal(readGoal(storage, 'a'), null);
saveGoal(storage, 'a', { exam: 'dtm', minutes: 20 });
assert.deepEqual(readGoal(storage, 'a'), { exam: 'dtm', date: '', minutes: 20 });
assert.equal(readGoal(storage, 'b'), null, 'goals are per account');
store.set('focused:study-goal:v1:c', '{broken');
assert.equal(readGoal(storage, 'c'), null);

// Ticks belong to one calendar day.
const monday = new Date(2026, 11, 14, 9), tuesday = new Date(2026, 11, 15, 9);
saveDone(storage, 'a', ['learn', 'learn', 'cards'], monday);
assert.deepEqual(readDone(storage, 'a', monday), ['learn', 'cards']);
assert.deepEqual(readDone(storage, 'a', tuesday), []);

// The concept changes daily, stays within the exam, and is stable within a day.
assert.equal(conceptOfDay('ielts', monday).id, conceptOfDay('ielts', new Date(2026, 11, 14, 23)).id);
assert.notEqual(conceptOfDay('sat', monday).id, conceptOfDay('sat', tuesday).id);
assert.ok(conceptOfDay('ielts', monday).exams.includes('ielts'));

// Today's plan: learn, practise, review; mistakes win over cards; the final week is timed.
const plan = todayPlan({ exam: 'sat', date: '', minutes: 40 }, { now: monday });
assert.deepEqual(plan.map(step => step.key), ['learn', 'practise', 'cards']);
assert.deepEqual(plan.map(step => step.minutes), [15, 15, 10]);
assert.equal(plan[1].href, '/mock-exams/sat');
assert.equal(todayPlan({ exam: 'sat', date: '', minutes: 40 }, { now: monday, reviewCount: 3 })[2].key, 'mistakes');
assert.equal(todayPlan({ exam: 'ib', date: '2026-12-18', minutes: 60 }, { now: monday })[1].key, 'timed');
assert.equal(todayPlan({ exam: 'ib', date: '2027-02-18', minutes: 60 }, { now: monday })[1].key, 'practise');
assert.deepEqual(todayPlan(null), []);

// Every language has every string, with the same placeholders.
const keys = Object.keys(TODAY_COPY.en);
for (const [language, copy] of Object.entries(TODAY_COPY)) {
    assert.deepEqual(Object.keys(copy).sort(), [...keys].sort(), language + ' has different keys');
    for (const key of keys) {
        const holes = text => (text.match(/\{\w+\}/g) || []).sort().join();
        assert.equal(holes(copy[key]), holes(TODAY_COPY.en[key]), language + '.' + key + ' placeholders');
    }
}
console.log('study goal and atlas tests passed');

// The week strip: Monday first, today marked, ticks counted, old days trimmed.
{
    const s2 = new Map();
    const st = { getItem: key => s2.get(key) ?? null, setItem: (key, value) => s2.set(key, String(value)), removeItem: key => s2.delete(key) };
    const wednesday = new Date(2026, 11, 16, 10);
    saveDone(st, 'w', ['learn'], new Date(2026, 11, 14, 8));
    saveDone(st, 'w', ['learn', 'practise', 'cards'], new Date(2026, 11, 15, 8));
    const week = readWeek(st, 'w', wednesday);
    assert.deepEqual(week.map(day => day.date), ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20']);
    assert.deepEqual(week.map(day => day.count), [1, 3, 0, 0, 0, 0, 0]);
    assert.deepEqual(week.map(day => day.today), [false, false, true, false, false, false, false]);
    assert.deepEqual(week.map(day => day.ahead), [false, false, false, true, true, true, true]);
    for (let day = 1; day <= 20; day++) saveDone(st, 'w', ['learn'], new Date(2027, 0, day));
    assert.equal(Object.keys(JSON.parse(s2.get('focused:study-today:v1:w')).days).length, 14);
    s2.set('focused:study-today:v1:old', JSON.stringify({ date: '2026-12-16', done: ['cards'] }));
    assert.deepEqual(readDone(st, 'old', wednesday), ['cards'], 'reads the earlier one-day format');
}
console.log('week strip tests passed');
