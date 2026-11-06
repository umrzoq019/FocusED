import test from 'node:test';
import assert from 'node:assert/strict';
import { examSelectionRange, examSelectionPosition } from '../app/lib/exam-selection.mjs';

test('Selection offsets preserve exact authored words and distinguish repeated phrases', () => {
    const source = 'The first trial was brief. The second trial was repeated.';
    const start = source.indexOf('trial', 12);
    assert.deepEqual(examSelectionRange(source, 'trial', start), [start, start + 5]);
    assert.equal(examSelectionRange(source, 'trial', 0), null);
});
test('Rendered math offsets fall back only to a unique literal authored match', () => {
    const source = 'For 1/2 of the sample, theta is positive.';
    const start = source.indexOf('theta is positive');
    assert.deepEqual(examSelectionRange(source, 'theta is positive', 200), [start, start + 17]);
    assert.equal(examSelectionRange(source, '12\\frac{1}{2}', 4), null);
    assert.equal(examSelectionRange(source, '   ', 0), null);
    assert.equal(examSelectionRange(source, 'x'.repeat(10001), 0), null);
});
test('Selection coordinates keep the popup inside narrow or scrolled viewports', () => {
    for (const rect of [{ left: -50, top: -20, bottom: 0, width: 300 }, { left: 300, top: 810, bottom: 840, width: 90 }, { left: 30, top: 10, bottom: 30, width: 50 }]) {
        const position = examSelectionPosition(rect, 390, 844);
        assert.ok(position.left >= 8 && position.left + 180 <= 382);
        assert.ok(position.top >= 8 && position.top + 48 <= 836);
    }
});
test('A comfortable selection places tools above it when there is room', () => {
    const position = examSelectionPosition({ left: 200, top: 150, bottom: 175, width: 200 }, 1440, 1000);
    assert.deepEqual(position, { left: 210, top: 94 });
});
