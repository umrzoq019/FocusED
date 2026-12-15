import test from 'node:test';
import assert from 'node:assert/strict';
import { dailyTrack } from '../app/lib/daily-pools.mjs';
import { answerDaily, dailyView } from '../app/lib/daily-question.mjs';
import { dayNumber } from '../app/lib/quick-question.mjs';

test('each exam goal gets a bank of standalone questions with one correct option', async () => {
    for (const exam of ['sat', 'ielts', 'dtm', 'igcse', 'a-level', 'ap', 'ib', '']) {
        for (const day of [0, 1]) {
            const track = dailyTrack(exam, day);
            const questions = await track.load();
            assert.ok(questions.length >= 20, exam + ' ' + questions.length);
            for (const question of questions) {
                assert.ok(question.options.includes(question.answer), exam + ' ' + question.id);
                assert.ok(question.prompt && question.explanation !== undefined);
            }
        }
    }
    assert.equal(dailyTrack('sat', 0).subject, 'SAT Math');
    assert.equal(dailyTrack('sat', 1).subject, 'SAT Reading and Writing');
    assert.equal(dailyTrack('dtm').lang, 'uz');
    assert.equal(dailyTrack('ielts').subject, 'English reading');
});

test('an answer saved for another question does not show as answered, and the streak is not double-counted', () => {
    const now = Date.UTC(2026, 11, 15, 8);
    const today = dayNumber(now);
    let state = { day: today - 1, picked: 'x', qid: 'q0', streak: 3, best: 3 };
    state = answerDaily(state, '5', now, 'q1');
    assert.equal(state.streak, 4);
    assert.equal(dailyView(state, now, 'q1').answeredToday, true);
    assert.equal(dailyView(state, now, 'q2').answeredToday, false);
    state = answerDaily(state, 'B', now, 'q2');
    assert.equal(state.streak, 4, 'answering a second question the same day keeps the streak');
    assert.equal(dailyView({ day: today, picked: 'a', streak: 1, best: 1 }, now, 'q9').answeredToday, true, 'old saves without a question id still count');
});
