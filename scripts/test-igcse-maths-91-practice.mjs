import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { IGCSE_MATHS_91_UNITS } from '../content/igcse-maths-91-practice.mjs';

assert.equal(IGCSE_MATHS_91_UNITS.length, 17, 'every IGCSE Mathematics (9-1) unit has practice');
const ids = new Set(IGCSE_MATHS_91_UNITS.map((unit) => unit.id));
assert.equal(ids.size, 17, 'unit ids are unique');
const slugs = new Set(IGCSE_MATHS_91_UNITS.map((unit) => unit.slug));
assert.equal(slugs.size, 17, 'slugs are unique, so generated row ids are unique');
for (const unit of IGCSE_MATHS_91_UNITS) {
    assert.ok(unit.questions.length >= 4, `${unit.name} has at least four questions`);
    assert.ok(unit.cards.length >= 3, `${unit.name} has at least three flashcards`);
    for (const pair of [...unit.questions, ...unit.cards]) {
        assert.equal(pair.length, 2);
        assert.ok(pair.every((text) => typeof text === 'string' && text.trim().length > 0), `${unit.name} has no empty prompt or answer`);
    }
}
const generated = execFileSync(process.execPath, ['scripts/build-igcse-maths-91-sql.mjs'], { encoding: 'utf8' });
const committed = readFileSync('supabase/migrations/20261215100000_igcse_maths_91_practice.sql', 'utf8');
assert.equal(committed, generated, 'the migration matches the content file; regenerate it after editing the content');
console.log('IGCSE Mathematics (9-1) practice checks passed');
