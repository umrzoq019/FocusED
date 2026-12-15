import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { packSql } from './build-prep-pack-sql.mjs';
import { MECHANICS_PACK } from '../content/alevel-mechanics-practice.mjs';
import { IELTS_GT_PACK } from '../content/ielts-general-training-practice.mjs';

const packs = [
    [MECHANICS_PACK, '20261215110000_mechanics_9709_practice.sql', 5],
    [IELTS_GT_PACK, '20261215110100_ielts_general_training_practice.sql', 2],
];
for (const [pack, file, unitCount] of packs) {
    assert.equal(pack.units.length, unitCount, `${pack.idPrefix} covers every kept unit`);
    assert.equal(new Set(pack.units.map((unit) => unit.slug)).size, unitCount, `${pack.idPrefix} slugs are unique`);
    for (const unit of pack.units) {
        assert.ok(unit.lesson?.startsWith('# '), `${unit.name} has a lesson with a heading`);
        assert.ok(unit.questions.length >= 4 && unit.cards.length >= 3, `${unit.name} has questions and flashcards`);
        for (const pair of [...unit.questions, ...unit.cards]) assert.ok(pair.length === 2 && pair.every((text) => text.trim()), `${unit.name} has no empty text`);
        assert.ok(!pack.removeEmptyUnits?.includes(unit.id), `${unit.name} is not also marked for removal`);
    }
    assert.equal(readFileSync(`supabase/migrations/${file}`, 'utf8'), packSql(pack), `${file} matches its content pack; regenerate it after editing`);
}
console.log('Prep content pack checks passed');
