import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { selectivityTier, listBalance, TIERS } from '../app/lib/list-balance.mjs';

assert.equal(selectivityTier(4.6).id, 'unpredictable');
assert.equal(selectivityTier(10).id, 'highly');
assert.equal(selectivityTier(24.9).id, 'highly');
assert.equal(selectivityTier(25).id, 'selective');
assert.equal(selectivityTier(50).id, 'most');
assert.equal(selectivityTier(100).id, 'most');
for (const bad of [null, undefined, NaN, -1, 101, '40']) assert.equal(selectivityTier(bad).id, 'unknown');
assert.equal(TIERS.length, 4);

const row = (id, universityId, name) => ({ id, universityId, name });
assert.equal(listBalance([], {}).advice.id, 'empty');
assert.equal(listBalance([row('1', '', '')], {}).total, 0, 'blank rows are ignored');
assert.equal(listBalance([row('1', 'a', 'A')], {}).advice.id, 'unknown');

const reach = listBalance([row('1', 'a', 'A'), row('2', 'b', 'B'), row('3', 'c', 'C')], { a: { rate: 4 }, b: { rate: 12 }, c: { rate: 30 } });
assert.equal(reach.advice.id, 'add-likely');
assert.deepEqual([reach.counts.unpredictable, reach.counts.highly, reach.counts.selective, reach.counts.most], [1, 1, 1, 0]);

assert.equal(listBalance([row('1', 'a', 'A'), row('2', 'b', 'B')], { a: { rate: 4 }, b: { rate: 12 } }).advice.id, 'all-reach');
assert.equal(listBalance([row('1', 'a', 'A'), row('2', 'b', 'B')], { a: { rate: 8 }, b: { rate: 70, period: '2024' } }).advice.id, 'balanced');
assert.equal(listBalance([row('1', 'a', 'A'), row('2', 'b', 'B')], { a: { rate: 40 }, b: { rate: 70 } }).advice.id, 'mixed');
assert.equal(listBalance([row('1', '', 'Typed in')], {}).items[0].tier.id, 'unknown', 'manual entries stay in the list without a rate');

assert.equal(listBalance([row('1', 'a', 'A'), row('2', 'b', 'B'), row('3', '', 'C')], { a: { rate: 4 } }).advice.id, 'mixed', 'one known rate is not enough to judge the list');
assert.equal(listBalance([row('1', 'a', 'A'), row('2', 'b', 'B'), row('3', '', 'C')], { a: { rate: 4 }, b: { rate: 20 } }).advice.id, 'all-reach');

// Copy must never promise or estimate a personal admission chance.
const copy = readFileSync(new URL('../app/lib/list-balance.mjs', import.meta.url), 'utf8') + readFileSync(new URL('../app/components/ListBalance.js', import.meta.url), 'utf8');
assert.doesNotMatch(copy, /your chances? (of|are|is)|likely to get in|guarantee|safety school/i);
assert.match(copy, /not your own chance/);

const route = readFileSync(new URL('../app/api/universities/selectivity/route.js', import.meta.url), 'utf8');
assert.match(route, /eq\('published', true\)/);
assert.match(route, /eq\('metric', 'acceptance_rate'\)/);
assert.match(route, /ids\.length > 100/);
assert.match(route, /\^\[a-zA-Z0-9_-\]\{1,120\}\$/);
console.log('list balance: ok');
