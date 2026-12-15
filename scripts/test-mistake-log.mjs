import test from 'node:test';
import assert from 'node:assert/strict';
import { mockExams } from '../content/mock-exams.mjs';
import { validateMockExam } from '../app/lib/mock-exam.mjs';
import { MAX_SAVED, REVIEW_SIZE, buildMistakeReview, clearMistakes, countMistakes, mistakeCounts, mistakesHref, mistakesKey, mistakesKindOf, mistakesSlug, normalizeMistakes, readMistakes, recordMistakes, resolveMistakes } from '../app/lib/mistake-log.mjs';

const memory = () => { const data = new Map(); return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), removeItem: key => data.delete(key), data }; };
const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('full'); }, removeItem() { throw new Error('blocked'); } };
const math = mockExams.find(exam => exam.kind === 'math');
const rw = mockExams.find(exam => exam.kind === 'rw' && exam.questions.some(question => question.passageId));
const wrongAll = () => false, rightAll = () => true;

test('missed and blank questions are saved, with the section and domain', () => {
    const storage = memory();
    const saved = recordMistakes(storage, 'u1', math, wrongAll, 1000);
    assert.equal(saved.length, math.questions.length);
    assert.deepEqual(saved.find(item => item.q === math.questions[0].id), { q: math.questions[0].id, k: 'math', d: math.questions[0].domain, n: 1, at: 1000 });
    assert.equal(countMistakes(storage, 'u1'), math.questions.length);
    assert.equal(countMistakes(storage, 'u2'), 0);
});

test('answering a saved question correctly removes it; missing it again counts the misses', () => {
    const storage = memory();
    recordMistakes(storage, 'u1', math, wrongAll, 1000);
    const first = math.questions[0].id;
    recordMistakes(storage, 'u1', math, question => question.id === first, 2000);
    assert.equal(readMistakes(storage, 'u1').some(item => item.q === first), false);
    assert.equal(readMistakes(storage, 'u1').find(item => item.q === math.questions[1].id).n, 2);
    recordMistakes(storage, 'u1', math, wrongAll, 3000);
    assert.equal(readMistakes(storage, 'u1').find(item => item.q === first).n, 1);
    assert.equal(readMistakes(storage, 'u1').find(item => item.q === math.questions[1].id).n, 3);
    recordMistakes(storage, 'u1', math, rightAll, 4000);
    assert.deepEqual(readMistakes(storage, 'u1'), []);
});

test('written questions and non-SAT exams never join the list', () => {
    const storage = memory();
    const mixed = { ...math, questions: [{ ...math.questions[0], id: 'w1', type: 'written' }, math.questions[1]] };
    assert.deepEqual(recordMistakes(storage, 'u1', mixed, wrongAll, 1).map(item => item.q), [math.questions[1].id]);
    const reading = mockExams.find(exam => exam.kind === 'reading');
    assert.equal(recordMistakes(storage, 'u1', reading, wrongAll, 1), null);
    assert.equal(readMistakes(storage, 'u1').length, 1);
});

test('the list is capped, newest kept, and counts stop at 99', () => {
    const items = Array.from({ length: MAX_SAVED + 20 }, (_, i) => ({ q: 'q' + i, k: 'math', d: 'Algebra', n: 1, at: i }));
    const clean = normalizeMistakes(items);
    assert.equal(clean.length, MAX_SAVED); assert.equal(clean[0].q, 'q' + (MAX_SAVED + 19));
    assert.equal(normalizeMistakes([{ q: 'a', k: 'math', n: 500, at: 1 }])[0].n, 99);
});

test('damaged or hostile saved data is dropped', () => {
    const good = { q: 'ok', k: 'rw', d: 'x', n: 1, at: 5 };
    const bad = [null, 7, 'x', {}, { ...good, q: '' }, { ...good, q: 'x'.repeat(61) }, { ...good, k: 'reading' }, { ...good, n: 0 }, { ...good, n: 1.5 }, { ...good, at: 'now' }, { ...good, at: NaN }, good, { ...good }];
    assert.deepEqual(normalizeMistakes(bad), [good]);
    assert.deepEqual(normalizeMistakes('nope'), []); assert.deepEqual(normalizeMistakes(null), []);
    const storage = memory(); storage.data.set(mistakesKey('u1'), '{broken');
    assert.deepEqual(readMistakes(storage, 'u1'), []);
    assert.equal(normalizeMistakes([{ ...good, d: 'y'.repeat(300) }])[0].d.length, 80);
});

test('blocked storage and odd account ids are safe', () => {
    assert.deepEqual(readMistakes(broken, 'u1'), []);
    assert.equal(recordMistakes(broken, 'u1', math, wrongAll), null);
    assert.equal(clearMistakes(broken, 'u1'), false);
    for (const actor of ['', 'a:b', null, undefined, 'x'.repeat(81)]) { assert.equal(recordMistakes(memory(), actor, math, wrongAll), null); assert.deepEqual(readMistakes(memory(), actor), []); assert.equal(clearMistakes(memory(), actor), false); }
    const storage = memory(); recordMistakes(storage, 'u1', math, wrongAll);
    assert.equal(clearMistakes(storage, 'u1'), true); assert.equal(countMistakes(storage, 'u1'), 0);
});

test('only questions that still exist in the practice modules can be retaken, most-missed first', () => {
    const [a, b, c] = math.questions;
    const items = [{ q: a.id, k: 'math', d: '', n: 1, at: 10 }, { q: b.id, k: 'math', d: '', n: 3, at: 20 }, { q: c.id, k: 'math', d: '', n: 3, at: 5 }, { q: 'gone-from-bank', k: 'math', d: '', n: 9, at: 1 }, { q: rw.questions[0].id, k: 'rw', d: '', n: 1, at: 1 }];
    assert.deepEqual(resolveMistakes(mockExams, items, 'math').map(row => row.item.q), [c.id, b.id, a.id]);
    assert.deepEqual(mistakeCounts(mockExams, items), { math: 3, rw: 1 });
    assert.deepEqual(resolveMistakes(mockExams, items, 'reading'), []);
});

test('the review set is a valid practice set of the missed questions, with their passages', () => {
    const storage = memory();
    recordMistakes(storage, 'u1', rw, wrongAll, 1);
    const review = buildMistakeReview(mockExams, readMistakes(storage, 'u1'), 'rw');
    assert.deepEqual(validateMockExam(review), []);
    assert.equal(review.slug, mistakesSlug('rw')); assert.equal(review.kind, 'rw');
    assert.ok(review.questions.length > 0 && review.questions.length <= REVIEW_SIZE);
    const ids = new Set(review.passages.map(passage => passage.id));
    for (const question of review.questions) if (question.passageId) assert.ok(ids.has(question.passageId), 'passage for ' + question.id);
    const mathReview = buildMistakeReview(mockExams, [{ q: math.questions[0].id, k: 'math', d: '', n: 1, at: 1 }], 'math');
    assert.deepEqual(validateMockExam(mathReview), []); assert.equal(mathReview.questions.length, 1); assert.match(mathReview.description, /1 question you missed/);
});

test('no review when nothing is saved, the section is unknown, or only unknown questions are saved', () => {
    assert.equal(buildMistakeReview(mockExams, [], 'math'), null);
    assert.equal(buildMistakeReview(mockExams, [{ q: 'gone', k: 'math', d: '', n: 1, at: 1 }], 'math'), null);
    assert.equal(buildMistakeReview(mockExams, [{ q: math.questions[0].id, k: 'math', d: '', n: 1, at: 1 }], 'reading'), null);
});

test('a review keeps at most the review size, most missed first', () => {
    const items = math.questions.map((question, index) => ({ q: question.id, k: 'math', d: '', n: index + 1, at: index }));
    const all = [...items, ...mockExams.filter(exam => exam.kind === 'math' && exam !== math).flatMap(exam => exam.questions.map((question, index) => ({ q: question.id, k: 'math', d: '', n: 1, at: 100 + index }))).slice(0, 40)];
    const review = buildMistakeReview(mockExams, normalizeMistakes(all), 'math');
    assert.equal(review.questions.length, REVIEW_SIZE);
    assert.equal(review.questions[0].id, math.questions.at(-1).id);
    assert.equal(buildMistakeReview(mockExams, normalizeMistakes(all), 'math', 3).questions.length, 3);
});

test('links and section names', () => {
    assert.equal(mistakesHref('math'), '/mock-exams/mistakes/math'); assert.equal(mistakesHref('rw'), '/mock-exams/mistakes/reading-writing');
    assert.equal(mistakesKindOf('reading-writing'), 'rw'); assert.equal(mistakesKindOf('math'), 'math'); assert.equal(mistakesKindOf('rw'), null); assert.equal(mistakesKindOf('../x'), null);
});
