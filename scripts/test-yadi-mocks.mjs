import test from 'node:test';
import assert from 'node:assert/strict';
import { yadiMocks, yadiFullMathPhysics, yadiMathMajorMock, yadiPhysicsMajorMock, yadiMandatoryMock } from '../content/yadi-mocks.mjs';
import { mockResults, validateMockExam } from '../app/lib/mock-exam.mjs';
import { YADI_MAX } from '../app/lib/score-calculators.mjs';

const perfect = exam => ({ answers: Object.fromEntries(exam.questions.map(question => [question.id, question.answers[0]])), flags: {}, reviews: {} });

test('YaDI blocks use the official weights and the full test totals 189', () => {
    assert.equal(mockResults(yadiMandatoryMock, perfect(yadiMandatoryMock)).points, 33);
    assert.equal(mockResults(yadiMathMajorMock, perfect(yadiMathMajorMock)).points, 93);
    assert.equal(mockResults(yadiPhysicsMajorMock, perfect(yadiPhysicsMajorMock)).points, 63);
    const full = mockResults(yadiFullMathPhysics, perfect(yadiFullMathPhysics));
    assert.equal(full.points, 189); assert.equal(full.maxPoints, YADI_MAX);
    assert.equal(yadiFullMathPhysics.questions.length, 90);
    assert.equal(mockResults(yadiFullMathPhysics, { answers: {}, flags: {}, reviews: {} }).points, 0);
});

test('every YaDI set validates, has distinct options and reports per subject', () => {
    for (const exam of yadiMocks) {
        assert.deepEqual(validateMockExam(exam), [], exam.slug);
        for (const question of exam.questions) {
            assert.equal(new Set(question.options).size, question.options.length, question.id);
            assert.ok(question.options.includes(question.answers[0]), question.id);
        }
    }
    const domains = Object.keys(mockResults(yadiFullMathPhysics, perfect(yadiFullMathPhysics)).byDomain);
    assert.equal(domains.length, 5);
});

test('weighted results carry points per subject', () => {
    const result = mockResults(yadiFullMathPhysics, perfect(yadiFullMathPhysics));
    assert.deepEqual(Object.values(result.byDomain).map(group => group.maxPoints).sort((a, b) => a - b), [11, 11, 11, 63, 93]);
});
