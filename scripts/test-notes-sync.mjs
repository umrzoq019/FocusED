import assert from 'node:assert/strict';
import { mergeNotes, normalizeNotes } from '../app/lib/notes-sync.mjs';

let passed = 0;
function test(name, action) { action(); passed++; console.log(`PASS ${name}`); }
const note = { id: 'note1', title: 'Vectors', content: 'A vector has magnitude and direction.', subject: 'Physics', date: '2026-10-08', updated_at: '2026-10-08T09:00:00Z' };
test('Empty cloud results remove previously synchronized local notes', () => {
    assert.deepEqual(mergeNotes([], [note]), []);
});
test('Offline edits override older cloud rows and survive an empty cloud result', () => {
    const edited = { ...note, content: 'My offline edit', pending: true, updatedAt: '2026-10-08T10:00:00Z' };
    assert.equal(mergeNotes([note], [edited])[0].content, 'My offline edit');
    assert.equal(mergeNotes([], [edited])[0].pending, true);
});
test('Pending deletes prevent a cloud note from reappearing before retry', () => {
    assert.deepEqual(mergeNotes([note], [{ ...note, pending: true }], ['note1']), []);
});
test('Cloud rows become synchronized notes and cache validation removes broken entries', () => {
    const rows = normalizeNotes([null, false, note, { id: 123, title: null, content: null }]);
    assert.equal(rows.length, 2); assert.equal(rows[1].id, '123'); assert.equal(rows[1].content, '');
    assert.equal(mergeNotes([note], [])[0].pending, false);
});
console.log(`${passed} note synchronization tests passed.`);
