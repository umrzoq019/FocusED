import test from 'node:test';
import assert from 'node:assert/strict';
import { ieltsOverall, ieltsRawToBand, satTotal, ucasPoints, aLevelGrade, yadiScore, YADI_MAX } from '../app/lib/score-calculators.mjs';

test('IELTS overall follows the official half-band rounding', () => {
    assert.equal(ieltsOverall([6.5, 6.5, 5, 7]).overall, 6.5); // 6.25 rounds up
    assert.equal(ieltsOverall([6, 6, 6, 6.5]).overall, 6); // 6.125 rounds down
    assert.equal(ieltsOverall([7, 7, 6.5, 6.5]).overall, 7); // 6.75 rounds up
    assert.equal(ieltsOverall([4, 3.5, 4, 4]).overall, 4); // 3.875
    assert.equal(ieltsOverall([6, 6, 6]), null);
    assert.equal(ieltsOverall([6, 6, 6, 6.3]), null);
    assert.equal(ieltsOverall([6, 6, 6, 9.5]), null);
});

test('IELTS raw conversion is bounded and monotonic', () => {
    assert.equal(ieltsRawToBand(30, 'listening'), 7);
    assert.equal(ieltsRawToBand(40, 'academicReading'), 9);
    assert.equal(ieltsRawToBand(41, 'listening'), null);
    assert.equal(ieltsRawToBand(12.5, 'listening'), null);
    for (const table of ['listening', 'academicReading', 'generalReading'])
        for (let raw = 1; raw <= 40; raw++) assert.ok(ieltsRawToBand(raw, table) >= ieltsRawToBand(raw - 1, table));
});

test('SAT total sums valid sections and reports the gap', () => {
    assert.deepEqual(satTotal(650, 700, 1450), { total: 1350, target: 1450, gap: 100, weaker: 'readingWriting' });
    assert.equal(satTotal(650, 705), null);
    assert.equal(satTotal(150, 700), null);
    assert.equal(satTotal(700, 700, 1300).gap, 0);
});

test('UCAS tariff and A Level grading use entered thresholds only', () => {
    assert.equal(ucasPoints(['A*', 'A', 'B', 'a', '']).points, 56 + 48 + 40 + 20);
    const result = aLevelGrade([{ mark: 60, max: 75 }, { mark: 50, max: 75 }], { 'A*': 125, A: 110, B: 95, C: 80, D: 65, E: 50 });
    assert.equal(result.total, 110); assert.equal(result.grade, 'A'); assert.deepEqual(result.next, { grade: 'A*', marksNeeded: 15 });
    assert.equal(aLevelGrade([{ mark: 40, max: 150 }], { E: 50 }).grade, 'U');
    assert.equal(aLevelGrade([{ mark: 40, max: 150 }], { A: 110 }).grade, 'Below A');
    assert.equal(aLevelGrade([{ mark: 40, max: 150 }]).grade, null);
    assert.equal(aLevelGrade([{ mark: 80, max: 75 }]), null);
});

test('YaDI uses 1.1 / 3.1 / 2.1 weights with a 189 maximum', () => {
    assert.equal(YADI_MAX, 189);
    const full = yadiScore({ 'mandatory-native': 10, 'mandatory-math': 10, 'mandatory-history': 10, 'major-1': 30, 'major-2': 30 });
    assert.equal(full.total, 189);
    assert.equal(yadiScore({ 'mandatory-native': 7, 'major-1': 21, 'major-2': 13 }).total, 7.7 + 65.1 + 27.3);
    assert.equal(yadiScore({ 'major-1': 31 }), null);
});

import { answerDaily, dailyView } from '../app/lib/daily-question.mjs';
import { dayNumber } from '../app/lib/quick-question.mjs';
test('Daily question streak grows on consecutive days and resets after a missed day', () => {
    const day = 86400000, start = Date.UTC(2026, 11, 15, 6);
    let state = { day: null, picked: null, streak: 0, best: 0 };
    state = answerDaily(state, '5', start); assert.equal(state.streak, 1);
    assert.equal(answerDaily(state, '7', start), state); // one answer a day
    state = answerDaily(state, '3', start + day); assert.equal(state.streak, 2);
    assert.equal(dailyView(state, start + 2 * day).streak, 2); // still alive the next day
    assert.equal(dailyView(state, start + 3 * day).streak, 0); // missed a day
    state = answerDaily(state, '3', start + 3 * day); assert.equal(state.streak, 1); assert.equal(state.best, 2);
    assert.equal(state.day, dayNumber(start + 3 * day));
});
