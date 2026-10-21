import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { universityUpdates2026 } from '../content/university-updates-2026.mjs';
import { officialLink } from '../app/lib/university-workspace.mjs';

dotenv.config({ path: '.env.local', quiet: true });
assert.equal(new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname, 'ibizdudgcrimzqmhzpui.supabase.co');
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
const plan = JSON.parse(readFileSync('.codex-temp/current-university-sources/import-plan.json', 'utf8'));
const before = JSON.parse(readFileSync('.codex-temp/live-university-existing.json', 'utf8'));
const qs = JSON.parse(readFileSync('.codex-temp/current-university-sources/qs-import-plan.json', 'utf8'));
assert.equal(qs.edition, '2027'); assert.equal(qs.universities.length, 54); assert.equal(qs.facts.length, 72);
assert.equal(before.universities.length,30);assert.equal(before.university_facts.length,102);
const qsIds = new Set(qs.facts.map(row => row.university_id));
const qsProfiles = [...plan.universities,...qs.universities].filter(row => qsIds.has(row.id));
const countries = qsProfiles.map(row => ({id:`qs_country_20261021_${row.id}`,university_id:row.id,metric:'country',value_text:row.provenance.country,numeric_value:null,unit:'',period:'2027 directory',provider:row.provenance.provider,source_url:row.provenance.sourceUrl,verified_at:'2026-10-21T00:21:43.013Z',notes:'Institution location; not nationality or fee status.',published:true}));
const rows = { universities: [...plan.universities,...qs.universities], university_facts: [...plan.facts, ...universityUpdates2026, ...qs.facts,...countries] };
const fingerprint = createHash('sha256').update(JSON.stringify(rows)).digest('hex');
assert.equal(plan.archiveSHA256, 'ba74e3892a3379b5d2112dbc78c310f4c04849d36ac9cef9e3cb5f8556e76477');
assert.equal(plan.releaseDate, '2026-10-15');
assert.equal(plan.audit.identity_valid, true); assert.equal(plan.audit.numeric_sanity_issues.length, 0);
assert.equal(plan.universities.length, 1876); assert.equal(plan.facts.length, 1536);
const recordPath = '.codex-temp/current-university-sources/import-receipt.json';
const mode = process.argv[2] || '--plan';
if (!['--plan', '--apply', '--verify', '--apply-qs', '--verify-qs'].includes(mode)) throw Error('Use --plan, --apply, --verify, --apply-qs or --verify-qs.');
const selectedRows = mode.endsWith('-qs') ? { universities: qsProfiles, university_facts: rows.university_facts.filter(row => qsIds.has(row.university_id) || universityUpdates2026.some(update=>update.id===row.id)) } : rows;
function sameField(key, actual, expected, message) {
    if (key === 'verified_at') assert.equal(new Date(actual).toISOString(), new Date(expected).toISOString(), message);
    else assert.deepEqual(actual, expected, message);
}
async function all(table) {
    const result = [];
    for (let offset = 0; offset < 10000; offset += 500) {
        const { data, error } = await db.from(table).select('*').order('id').range(offset, offset + 499);
        if (error) throw Error(table + ' could not be read');
        result.push(...data); if (data.length < 500) return result;
    }
    throw Error('Import read boundary exceeded');
}
function preserve(table, live) {
    const index = new Map(live.map(row => [row.id, row]));
    for (const original of before[table]) {
        const current = index.get(original.id); assert.ok(current, 'Original row disappeared');
        for (const [key, value] of Object.entries(original)) assert.deepEqual(current[key], value, 'An original catalog field changed: ' + original.id + '/' + key);
        if (table === 'universities') assert.deepEqual(current.provenance, {}, 'Original profile source edits require review');
    }
}
let receipt = existsSync(recordPath) ? JSON.parse(readFileSync(recordPath, 'utf8')) : null;
if (receipt) assert.equal(receipt.fingerprint, fingerprint, 'Import plan changed after import began');
for (const table of Object.keys(rows)) {
    assert.equal(new Set(rows[table].map(row => row.id)).size, rows[table].length);
    const oldIds = new Set(before[table].map(row => row.id));
    assert.ok(rows[table].every(row => !oldIds.has(row.id)), 'Additive IDs overlap originals');
}
for (const row of rows.universities) {
    assert.match(row.id, /^uni_(?:scorecard_\d+|qs_[a-z0-9]+)$/); assert.equal(row.rank, null);
    assert.ok(row.provenance.country); assert.ok(JSON.stringify(row.provenance).length < 12000);
    if (row.provenance.website) officialLink(row.provenance.website);
    for (const figure of row.provenance.figures) assert.ok(Number.isFinite(figure.value) && figure.value >= 0 && figure.period);
}
for (const row of rows.university_facts) { officialLink(row.source_url); assert.ok(row.period && row.provider && row.notes); }
const live = {};
for (const table of Object.keys(rows)) {
    live[table] = await all(table); preserve(table, live[table]);
    const known = new Map(live[table].map(row => [row.id, row]));
    for (const row of rows[table]) {
        const found = known.get(row.id); if (!found) continue;
        assert.ok(receipt, 'A candidate ID already exists without an import receipt');
        for (const [key, value] of Object.entries(row)) sameField(key, found[key], value, 'An imported row was edited; do not overwrite');
    }
}
if (mode === '--apply' || mode === '--apply-qs') {
    if (!receipt) { receipt = { kind: 'focused-scorecard-additive-import', fingerprint, archiveSHA256: plan.archiveSHA256, startedAt: new Date().toISOString(), counts: {} }; writeFileSync(recordPath, JSON.stringify(receipt, null, 2), { flag: 'wx' }); }
    for (const table of Object.keys(selectedRows)) {
        const existing = new Set(live[table].map(row => row.id)); const missing = selectedRows[table].filter(row => !existing.has(row.id));
        for (let start = 0; start < missing.length; start += 50) {
            const { error } = await db.from(table).upsert(missing.slice(start, start + 50), { onConflict: 'id', ignoreDuplicates: true });
            if (error) throw Error('Additive batch failed for ' + table + ': ' + error.message);
        }
        const after = await all(table); preserve(table, after);
        const byId = new Map(after.map(row => [row.id,row]));
        for (const row of selectedRows[table]) for (const [key,value] of Object.entries(row)) sameField(key, byId.get(row.id)?.[key], value, 'Import readback failed');
        receipt.counts[table] = { imported: selectedRows[table].length, addedThisRun: missing.length, total: after.length, originalsPreserved: before[table].length };
        writeFileSync(recordPath, JSON.stringify(receipt, null, 2));
    }
    receipt[mode === '--apply' ? 'completedAt' : 'qsCompletedAt'] = new Date().toISOString(); writeFileSync(recordPath, JSON.stringify(receipt, null, 2));
} else if (mode === '--verify' || mode === '--verify-qs') {
    for (const table of Object.keys(selectedRows)) {
        const known = new Set(live[table].map(row => row.id)); assert.ok(selectedRows[table].every(row => known.has(row.id)), 'Import is incomplete');
    }
}
console.log(JSON.stringify({ mode, fingerprint, selected: Object.fromEntries(Object.entries(selectedRows).map(([table,entries]) => [table,entries.length])), receipt: receipt?.counts || null, qsCompletedAt: receipt?.qsCompletedAt || null, completedAt: receipt?.completedAt || null, originalsPreserved: true }));
