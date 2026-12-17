import assert from 'node:assert/strict';
import { PREVIEW_QUESTIONS, previewUnit, subjectAccess } from '../app/lib/subject-access.mjs';

const free = { role: 'student', isPremium: false };
assert.equal(subjectAccess({ user: { ...free, isPremium: true }, unitIndex: 5 }).full, true);
assert.equal(subjectAccess({ user: { role: 'teacher' }, unitIndex: 5 }).full, true);
assert.equal(subjectAccess({ user: free, enrolled: true, unitIndex: 5 }).full, true);
assert.equal(subjectAccess({ user: free, unitIndex: 0 }).full, true, 'the first unit is always open');
assert.deepEqual(subjectAccess({ user: free, unitIndex: 2 }), { full: false, reason: 'not-enrolled' });
assert.deepEqual(subjectAccess({ user: null, unitIndex: 2 }), { full: false, reason: 'guest' });
assert.equal(subjectAccess({ user: free, hasCourse: false, unitIndex: 2 }).full, true, 'a subject that cannot be enrolled stays open');

const unit = { materials: ['a', 'b', 'c'], questions: Array.from({ length: 10 }, (_, i) => i) };
const preview = previewUnit({ full: false }, unit);
assert.equal(preview.materials.length, 1); assert.equal(preview.hiddenMaterials, 2);
assert.equal(preview.questions.length, PREVIEW_QUESTIONS); assert.equal(preview.hiddenQuestions, 10 - PREVIEW_QUESTIONS);
assert.deepEqual(previewUnit({ full: true }, unit).questions, unit.questions);
console.log('Subject access checks passed');
