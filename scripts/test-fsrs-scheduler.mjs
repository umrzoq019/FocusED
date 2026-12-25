import assert from 'node:assert/strict';
import { scheduleCardReview, previewIntervals, isCardDue, readFsrsStateMap, formatNextInterval } from '../app/lib/fsrs-scheduler.mjs';

const now = new Date('2026-12-26T00:00:00Z');
assert.equal(isCardDue(null, now), true);

const again = scheduleCardReview(null, 'again', now);
const good = scheduleCardReview(null, 'good', now);
const easy = scheduleCardReview(null, 'easy', now);

assert.ok(new Date(again.dueAt).getTime() <= new Date(good.dueAt).getTime(), 'again due <= good due');
assert.ok(new Date(good.dueAt).getTime() <= new Date(easy.dueAt).getTime(), 'good due <= easy due');
assert.equal(isCardDue(easy.card, now), false, 'easy card not immediately due');

const preview = previewIntervals(null, now);
assert.ok(preview.again && preview.hard && preview.good && preview.easy, 'preview returns all 4 labels');
assert.equal(formatNextInterval(new Date(now.getTime() + 5 * 86_400_000), now), 'in 5d');
assert.deepEqual(readFsrsStateMap('not json'), {});

console.log('FSRS scheduler tests passed:', { again: preview.again, hard: preview.hard, good: preview.good, easy: preview.easy });
