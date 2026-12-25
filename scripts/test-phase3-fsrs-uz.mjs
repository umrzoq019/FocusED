import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FSRS_RATINGS,
  fsrsStorageKey,
  previewIntervals,
  scheduleCardReview,
  isCardDue,
  readFsrsStateMap,
} from '../app/lib/fsrs-scheduler.mjs';
import {
  convertUzScript,
  detectUzScript,
  latinTo2027,
  latinToCyrillic,
  cyrillicToLatin,
  normalizeApostrophes,
} from '../app/lib/uz-script.mjs';
import { lookupStemTerm } from '../app/lib/stem-glossary.mjs';

test('FSRS scheduler previews all 4 ratings and schedules increasing intervals', () => {
  const now = new Date('2026-12-26T00:00:00.000Z');
  assert.equal(FSRS_RATINGS.length, 4);
  const preview = previewIntervals(null, now);
  assert.ok(preview.again && preview.hard && preview.good && preview.easy);
  const good1 = scheduleCardReview(null, 'good', now);
  assert.ok(new Date(good1.dueAt).getTime() > now.getTime());
  assert.equal(isCardDue(good1.card, now), false);
  const later = new Date(new Date(good1.dueAt).getTime() + 60_000);
  assert.equal(isCardDue(good1.card, later), true);
  assert.equal(fsrsStorageKey('user 1'), 'focused_fsrs_v1:user%201');
  assert.deepEqual(readFsrsStateMap('not-json'), {});
});

test('Uzbek script converter handles Latin, Cyrillic, and 2027 Ö Ğ Ş Ç', () => {
  assert.equal(normalizeApostrophes('oʻqish g’alaba'), "o'qish g'alaba");
  assert.equal(latinTo2027("O'zbekiston shahar chiroyli g'oya"), 'Özbekiston şahar çiroyli ğoya');
  assert.equal(detectUzScript('Özbekiston'), 'latin-2027');
  assert.equal(detectUzScript('Ўзбекистон'), 'cyrillic');
  assert.equal(detectUzScript("O'zbekiston"), 'latin');
  assert.equal(latinToCyrillic("O'zbekiston"), 'Ўзбекистон');
  assert.equal(cyrillicToLatin('Ўзбекистон'), "O'zbekiston");
  assert.equal(convertUzScript('Ўзбекистон', 'latin-2027'), 'Özbekiston');
});

test('STEM glossary returns matching UZ and RU terms safely', () => {
  const uz = lookupStemTerm('momentum', 'uz');
  assert.equal(uz.length, 1);
  assert.equal(uz[0].translation, 'impuls');
  const ru = lookupStemTerm('derivative', 'ru');
  assert.equal(ru[0].translation, 'производная');
  assert.deepEqual(lookupStemTerm('', 'uz'), []);
});
