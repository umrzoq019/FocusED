import assert from 'node:assert/strict';
import test from 'node:test';
import { mockExams } from '../content/mock-exams.mjs';
import { quickQuestions } from '../content/quick-questions.mjs';
import { quickQuestionCopy } from '../app/lib/quick-question-copy.mjs';
import { dailyIndex, dayNumber, isCorrectChoice, nextIndex } from '../app/lib/quick-question.mjs';

const source = new Map(mockExams.flatMap(exam => exam.questions).map(question => [question.id, question]));

test('every homepage question is a faithful copy of a practice-module question', () => {
    assert.ok(quickQuestions.length >= 8);
    for (const item of quickQuestions) {
        const original = source.get(item.id);
        assert.ok(original, item.id + ' is not in the practice modules');
        assert.equal(item.prompt, original.prompt, item.id);
        assert.deepEqual(item.options, original.options, item.id);
        assert.deepEqual([item.answer], original.answers, item.id);
        assert.equal(item.explanation, original.explanation, item.id);
    }
});

test('each question can be answered on its own: four distinct options, one of them correct, an explanation', () => {
    for (const item of quickQuestions) {
        assert.equal(new Set(item.options).size, 4, item.id);
        assert.equal(item.options.filter(option => isCorrectChoice(item, option)).length, 1, item.id);
        assert.ok(item.explanation.length > 20, item.id);
        assert.doesNotMatch(item.prompt, /graph|figure|table|diagram|passage/i, item.id + ' needs something the homepage cannot show');
    }
    assert.ok(new Set(quickQuestions.map(item => item.domain)).size >= 4, 'questions should cover several domains');
});

test('the question of the day is stable within a Tashkent day and moves on the next', () => {
    const size = quickQuestions.length;
    const noon = Date.UTC(2026, 11, 10, 7, 0, 0); // 12:00 in Tashkent
    assert.equal(dailyIndex(size, noon), dailyIndex(size, noon + 3 * 3600000));
    // 19:00 UTC on 10 Dec is already 00:00 on 11 Dec in Tashkent
    assert.equal(dayNumber(Date.UTC(2026, 11, 10, 18, 59, 59)) + 1, dayNumber(Date.UTC(2026, 11, 10, 19, 0, 0)));
    assert.equal(dailyIndex(size, Date.UTC(2026, 11, 10, 19, 0, 0)), (dailyIndex(size, noon) + 1) % size);
    for (let day = 0; day < 40; day++) { const i = dailyIndex(size, noon + day * 86400000); assert.ok(i >= 0 && i < size); }
    assert.equal(dailyIndex(0), 0);
    assert.equal(nextIndex(size - 1, size), 0);
});

test('the labels exist in every language with the same keys', () => {
    const keys = Object.keys(quickQuestionCopy.en).sort();
    for (const [language, copy] of Object.entries(quickQuestionCopy)) {
        assert.deepEqual(Object.keys(copy).sort(), keys, language);
        for (const value of Object.values(copy)) assert.ok(value.trim(), language);
    }
    assert.deepEqual(Object.keys(quickQuestionCopy).sort(), ['en', 'ko', 'ru', 'uz', 'zh']);
});
