import assert from 'node:assert/strict';
import { COMPUTING_MASTERY_WORKSHOPS } from '../content/focused-mastery-computing.mjs';
import { parseLessonContent, lessonRecallCards, lessonWorkedExamples } from '../app/lib/lesson-reading.mjs';

// These calculations derive expected values independently of the teaching text.
// Explicit fixtures cover every authored radix/signed example and storage total.
const bits = (value, width) => value.toString(2).padStart(width, '0');
const unsigned = pattern => Number.parseInt(pattern.replaceAll(' ', ''), 2);
const signed = pattern => {
  const clean = pattern.replaceAll(' ', '');
  return unsigned(clean) - (clean[0] === '1' ? 2 ** clean.length : 0);
};
const two = (value, width) => bits((value + 2 ** width) % 2 ** width, width);
const oneNegative = (magnitude, width) => bits(magnitude, width).replace(/[01]/g, bit => bit === '1' ? '0' : '1');
const minimumWidth = count => Math.ceil(Math.log2(count));
const bcd = digits => String(digits).split('').map(digit => bits(Number(digit), 4)).join('');
const radix = [
  [1255, '4E7', '010011100111'],
  [286, '11E', '000100011110'],
  [646, '286', '001010000110'],
  [756, '2F4', '001011110100'],
  [404, '194', '000110010100'],
  [947, '3B3', '001110110011'],
  [2375, '947', '100101000111'],
];
for (const [decimal, hex, binary] of radix) {
  assert.equal(Number.parseInt(hex, 16), decimal);
  assert.equal(unsigned(binary), decimal);
  assert.equal(bits(decimal, binary.length), binary);
  assert.equal(decimal.toString(16).toUpperCase(), hex);
}
assert.equal(1024 + 128 + 64 + 32 + 4 + 2 + 1, 1255);
assert.equal(256 + 16 + 8 + 4 + 2, 286);
assert.equal(512 + 128 + 64 + 32 + 16 + 4, 756);
assert.equal(512 + 256 + 128 + 32 + 16 + 2 + 1, 947);
assert.equal(minimumWidth(1255 + 1), 11);
assert.equal(minimumWidth(947 + 1), 10);
assert.equal(2 ** 10 - 1, 1023);
assert.equal(2 ** 11 - 1, 2047);
assert.equal(2 ** 9 - 1, 511);
for (const [decimal, expected] of [[286, '001010000110'], [194, '000110010100'], [947, '100101000111']]) assert.equal(bcd(decimal), expected);
assert.equal(Number.parseInt('1011', 2), 11);
assert.equal(Number.parseInt('1110', 2), 14);

assert.equal(oneNegative(19, 6), '101100');
assert.equal(two(-19, 6), '101101');
assert.equal(signed('101101'), -19);
assert.equal(two(-19, 10), '1111101101');
assert.equal(unsigned('0000101101'), 45);
assert.equal(signed('1111101101'), -19);
assert.equal(two(-32, 6), '100000');
assert.equal(two(32, 6), '100000'); // fixed-width negation cannot encode +32
assert.equal(signed('111010'), -6);
assert.equal(unsigned('111010'), 58);
assert.equal(two(-6, 8), '11111010');
assert.equal(oneNegative(22, 6), '101001');
assert.equal(two(-22, 6), '101010');
assert.equal(two(-13, 10), '1111110011');
assert.equal(unsigned('1111110011'), 1011);
assert.equal(1011 - 1024, -13);

const additions = [
  // width, left, right, full unsigned sum, signed result, signed overflow, unsigned overflow
  [6, '010111', '110101', '1001100', 12, false, true],
  [6, '010111', '010001', '0101000', -24, true, false],
  [6, '100111', '110010', '1011001', 25, true, true],
  [6, '101010', '001001', '0110011', -13, false, false],
  [6, '101010', '110001', '1011011', 27, true, true],
  [8, '01110110', '00110101', '010101011', -85, true, false],
  [8, '11101001', '00110101', '100011110', 30, false, true],
  [8, '10010110', '11011100', '101110010', 114, true, true],
];
for (const [width, left, right, full, storedSigned, signedOverflow, unsignedOverflow] of additions) {
  const raw = unsigned(left) + unsigned(right);
  const exactSigned = signed(left) + signed(right);
  const stored = bits(raw % 2 ** width, width);
  assert.equal(bits(raw, width + 1), full);
  assert.equal(stored, full.slice(1));
  assert.equal(signed(stored), storedSigned);
  assert.equal(exactSigned < -(2 ** (width - 1)) || exactSigned > 2 ** (width - 1) - 1, signedOverflow);
  assert.equal(raw > 2 ** width - 1, unsignedOverflow);
}
for (const [pattern, value] of [['010111', 23], ['110101', -11], ['010001', 17], ['100111', -25], ['110010', -14], ['001001', 9], ['110001', -15], ['01110110', 118], ['00110101', 53], ['11101001', -23], ['10010110', -106], ['11011100', -36]]) assert.equal(signed(pattern), value);
assert.equal(118 + 53, 171);
assert.equal(233 + 53, 286);
assert.equal(150 + 220, 370);
assert.equal(-106 - 36, -142);
assert.equal(-22 - 15, -37);

// Exhaustively prove the overflow sign rule against the independent range rule.
for (const width of [6, 8]) {
  const modulus = 2 ** width, signBoundary = modulus / 2;
  assert.equal(modulus - 1, width === 6 ? 63 : 255);
  assert.equal(-signBoundary, width === 6 ? -32 : -128);
  assert.equal(signBoundary - 1, width === 6 ? 31 : 127);
  assert.equal(-(signBoundary - 1), width === 6 ? -31 : -127);
  for (let left = 0; left < modulus; left += 1) {
    for (let right = 0; right < modulus; right += 1) {
      const leftSigned = left >= signBoundary ? left - modulus : left;
      const rightSigned = right >= signBoundary ? right - modulus : right;
      const stored = (left + right) % modulus;
      const exact = leftSigned + rightSigned;
      const rangeOverflow = exact < -signBoundary || exact >= signBoundary;
      const signOverflow = (left >= signBoundary) === (right >= signBoundary) && (stored >= signBoundary) !== (left >= signBoundary);
      assert.equal(signOverflow, rangeOverflow);
    }
  }
}

const KiB = 1024, MiB = KiB ** 2, MB = 1_000_000;
assert.equal(MiB, 1_048_576);
assert.equal(2_621_440 / KiB, 2560);
assert.equal(2_621_440 / MiB, 2.5);
assert.equal(2_621_440 / MB, 2.62144);
assert.equal(2_621_440 * 8, 20_971_520);
for (const [symbols, width, unused] of [[173, 8, 83], [430, 9, 82], [257, 9, 255], [530, 10, 494]]) {
  assert.equal(minimumWidth(symbols), width);
  assert.ok(2 ** (width - 1) < symbols);
  assert.equal(2 ** width - symbols, unused);
}
assert.equal(350 * 8, 2800);
assert.equal(2800 / 8, 350);
assert.equal(73 * 9, 657);
assert.equal(82 * 8, 656);
assert.equal(Math.ceil(657 / 8), 83);
assert.equal(83 * 8, 664);
assert.equal(83 * 8 - 657, 7);
assert.equal(73 * 16, 1168);
assert.equal(1168 / 8, 146);
assert.equal(11 + 4 + 3 + 1, 19);
assert.equal(11 + 4 * 2 + 3 * 3 + 4, 32);
assert.equal(32 + 12, 44);
assert.equal(2400 * 44, 105_600);
assert.equal(105_600 / 1000, 105.6);
assert.equal(105_600 / KiB, 103.125);
assert.equal(128 * KiB, 131_072);
assert.equal(Math.floor(131_072 / 44), 2978);
assert.equal(2978 * 44, 131_032);
assert.equal(131_072 - 2978 * 44, 40);
assert.ok(2979 * 44 > 131_072);
assert.equal(768 * KiB, 786_432);
assert.equal(786_432 / MB, 0.786432);
assert.equal(5 + 3 * 2 + 2 * 4, 19);
assert.equal(5 + 3 + 2, 10);
assert.equal(17_280_000 / 9_600_000, 1.8);
assert.equal(17_280_000 / 8, 2_160_000);
assert.equal(2_160_000 / MB, 2.16);
assert.equal(2 ** 7, 128);

assert.equal(14 + 47, 61);
assert.equal(500 * 61, 30_500);
assert.equal(30_500 / 1000, 30.5);
assert.equal(30_500 / KiB, 29.78515625);
assert.equal(64 * KiB, 65_536);
assert.equal(Math.floor(65_536 / 61), 1074);
assert.equal(1074 * 61, 65_514);
assert.equal(65_536 - 1074 * 61, 22);
assert.equal(1075 * 61, 65_575);
assert.equal(85 * 10, 850);
assert.equal(106 * 8, 848);
assert.equal(Math.ceil(850 / 8), 107);
assert.equal(107 * 8, 856);
assert.equal(856 - 850, 6);
assert.equal(85 * 16, 1360);
assert.equal(1360 / 8, 170);
assert.equal(170 - 107, 63);
assert.equal(107 + 9, 116);
assert.equal(28 + 7 + 4 + 2, 41);
assert.equal(28 + 7 * 2 + 4 * 3 + 2 * 4, 62);
assert.equal(62 + 18, 80);
assert.equal(3600 * 80, 288_000);
assert.equal(288_000 / MB, 0.288);
assert.equal(288_000 / KiB, 281.25);
assert.equal(288_000 * 8, 2_304_000);
assert.equal(2_304_000 / 3_200_000, 0.72);

assert.equal(COMPUTING_MASTERY_WORKSHOPS.length, 2);
const keys = new Set();
const report = [];
for (const [index, workshop] of COMPUTING_MASTERY_WORKSHOPS.entries()) {
  assert.equal(workshop.subjectKey, 'cambridge-9618-information-representation');
  assert.equal(workshop.unitKey, 'data-representation');
  assert.equal(workshop.order, index + 1);
  assert.ok(!keys.has(workshop.key));
  keys.add(workshop.key);
  const document = parseLessonContent(workshop.body);
  assert.ok(document.wordCount >= 900 && document.wordCount <= 1400, `${workshop.key}: ${document.wordCount} body words`);
  const cards = lessonRecallCards(document);
  assert.equal(cards.length, 3, `${workshop.key} must yield three separated recall cards`);
  assert.ok(cards.every(card => card.question && card.answer));
  assert.equal(lessonWorkedExamples(document).length, 4);
  assert.equal(workshop.questions.length, 3);
  for (const question of workshop.questions) {
    assert.ok(!keys.has(question.key));
    keys.add(question.key);
    assert.ok(question.skill && question.question && question.answer);
    assert.ok(Number.isInteger(question.minutes) && question.minutes >= 2 && question.minutes <= 40);
    assert.ok(question.answer.split(/\s+/u).length >= 100, `${question.key} needs a detailed worked solution`);
  }
  report.push({ key: workshop.key, words: document.wordCount, workedExamples: 4, answeredSelfChecks: cards.length, questionSets: workshop.questions.length });
}
console.log(JSON.stringify({ passed: true, report, math: 'All authored numeric fixtures checked; 69,632 signed additions exhaustively checked for overflow.' }, null, 2));
