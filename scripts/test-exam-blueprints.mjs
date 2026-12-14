import assert from 'node:assert/strict';
import { AP_SUBJECTS } from '../content/ap-curriculum.mjs';
import { EXAM_BLUEPRINTS, blueprintFor, heaviestUnit } from '../content/exam-blueprints.mjs';
import { BLUEPRINT_COPY } from '../app/exam-prep/[type]/blueprint-copy.mjs';

// Unit weights line up with the AP units FocusED teaches, and each bar sits inside its published range.
for (const subject of AP_SUBJECTS) {
    const blueprint = EXAM_BLUEPRINTS['focused-international-v1-subject-' + subject.key];
    assert.ok(blueprint, subject.key + ' has a blueprint');
    if (!blueprint.weights) continue;
    assert.equal(blueprint.weights.length, subject.units.length, subject.key + ' weights match its units');
    blueprint.weights.forEach((range, index) => {
        const [low, high] = range.match(/\d+/g).map(Number);
        assert.ok(blueprint.share[index] >= low && blueprint.share[index] <= high, subject.key + ' unit ' + (index + 1) + ' bar inside ' + range);
    });
}
for (const [id, blueprint] of Object.entries(EXAM_BLUEPRINTS)) {
    const minutes = blueprint.sections.reduce((sum, row) => sum + row[2], 0);
    assert.equal(minutes, blueprint.minutes, id + ' sections add up to the total time');
    const shares = blueprint.sections.map(row => row[3]).filter(value => value !== null);
    if (shares.length) assert.ok(Math.abs(shares.reduce((a, b) => a + b, 0) - 100) < 0.5, id + ' section shares add to 100%');
}
// Weights are dropped, not misapplied, when the unit count differs.
assert.equal(blueprintFor('focused-international-v1-subject-calculus-ab', 7).weights, null);
assert.equal(heaviestUnit(blueprintFor('focused-international-v1-subject-calculus-ab', 8)), 5);
assert.equal(blueprintFor('unknown', 3), null);

const keys = Object.keys(BLUEPRINT_COPY.en).sort();
for (const [language, copy] of Object.entries(BLUEPRINT_COPY)) assert.deepEqual(Object.keys(copy).sort(), keys, language + ' blueprint copy keys');
console.log('exam blueprint tests passed');
