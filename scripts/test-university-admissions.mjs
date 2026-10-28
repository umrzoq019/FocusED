import assert from 'node:assert/strict';
import { UNIVERSITY_ADMISSIONS_20261027 as facts } from '../content/university-admissions-20261027.mjs';
import { universityDetailGroups } from '../app/lib/university-detail.mjs';
import { UNIVERSITY_DIRECTORY } from '../content/university-directory.mjs';
import { officialLink } from '../app/lib/university-workspace.mjs';
const ids = new Set(UNIVERSITY_DIRECTORY.map(row => row.id));
assert.equal(new Set(facts.map(row => row.id)).size, facts.length);
assert.equal(new Set(facts.map(row => row.university_id)).size, 10);
assert.ok(facts.every(row => ids.has(row.university_id) && row.published && row.provider && row.notes && row.period));
for (const row of facts) {
    assert.equal(officialLink(row.source_url), row.source_url);
    assert.ok(!/topuniversities|timeshighereducation|wikipedia/.test(new URL(row.source_url).hostname), 'Admissions must use institution sources, not ranking aggregators.');
    assert.ok(row.value_text.length <= 2000 && row.notes.length <= 2000 && row.period.length <= 80);
    assert.ok(row.numeric_value === null, 'Fee ranges and programme-dependent costs must not become a false exact budget.');
}
assert.match(facts.find(row => row.id.endsWith('uni_nus_a_levels')).period, /2026.*recheck/);
assert.match(facts.find(row => row.id.endsWith('uni_oxford_timeline')).notes, /has passed/);
assert.match(facts.find(row => row.id.endsWith('uni_toronto_pearson')).notes, /both have passed/);
assert.match(facts.find(row => row.id.endsWith('uni_nus_scholarship')).notes, /three-year work obligation/);
const groups = universityDetailGroups([...facts, { id: 'unpublished', university_id: 'uni_mit', metric: 'admissions_url', published: false }], 'uni_mit');
assert.equal(groups.find(row => row.id === 'applying').rows.length, 3, 'Separate deadline, testing and language guides must all remain accessible.');
assert.ok(groups.every(group => group.rows.every(row => row.id !== 'unpublished' && row.university_id === 'uni_mit')));
const dated = [{ id: 'old', university_id: 'x', metric: 'tuition', verified_at: '2025-01-01' }, { id: 'new', university_id: 'x', metric: 'tuition', verified_at: '2026-01-01' }, { id: 'rank_qs', university_id: 'x', metric: 'ranking', provider: 'QS' }, { id: 'rank_the', university_id: 'x', metric: 'ranking', provider: 'THE' }, { id: 'country', university_id: 'x', metric: 'country' }];
assert.deepEqual(universityDetailGroups(dated, 'x').find(row => row.id === 'funding').rows.map(row => row.id), ['new', 'old']);
assert.equal(universityDetailGroups(dated, 'x').find(row => row.id === 'statistics').rows.length, 2, 'Provider-specific ranking history must remain distinct.');
assert.deepEqual(universityDetailGroups(null, 'missing'), []);
console.log(`University admissions checks passed: ${facts.length} sourced records across 10 existing universities; multiple route guides, prior periods and separate ranking providers preserved.`);
