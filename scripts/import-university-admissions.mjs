import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { UNIVERSITY_ADMISSIONS_20261027 as facts } from '../content/university-admissions-20261027.mjs';
import { officialLink } from '../app/lib/university-workspace.mjs';

// Only public catalog tables are ever accessed; no applicant, user or shortlist data.
const mode = process.argv[2] || '--preview';
assert.ok(['--preview', '--plan', '--apply', '--verify'].includes(mode), 'Use --preview, --plan, --apply or --verify.');
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const fingerprint = digest(facts);
assert.equal(new Set(facts.map(row => row.id)).size, facts.length, 'Duplicate fact ID');
for (const row of facts) {
    assert.match(row.id, /^focused_admissions_20261027_uni_[a-z]+_[a-z_]+$/);
    assert.ok(['admissions_url', 'financial_aid_url', 'tuition'].includes(row.metric));
    assert.equal(officialLink(row.source_url), row.source_url);
    assert.equal(row.published, true);
    assert.ok(row.period && row.period.length <= 80 && row.notes.length <= 2000 && row.value_text.length <= 2000);
}
const summary = { facts: facts.length, institutions: new Set(facts.map(row => row.university_id)).size, fingerprint };
if (mode === '--preview') { console.log(JSON.stringify({ mode, ...summary, writes: 0 })); process.exit(0); }

dotenv.config({ path: '.env.local', quiet: true });
assert.equal(new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname, 'ibizdudgcrimzqmhzpui.supabase.co', 'Unexpected database project');
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
assert.ok(key, 'A server-side Supabase key is required; never pass it on the command line.');
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
const directory = resolve('.codex-temp/university-admissions-20261027');
mkdirSync(directory, { recursive: true });
const planPath = resolve(directory, 'plan.json');
const receiptPath = resolve(directory, 'receipt.json');
async function all(table) {
    const rows = [];
    for (let offset = 0; offset < 20000; offset += 500) {
        const result = await db.from(table).select('*').order('id').range(offset, offset + 499);
        if (result.error || !result.data) throw Error(`Public ${table} snapshot could not be read.`);
        rows.push(...result.data);
        if (result.data.length < 500) return rows;
    }
    throw Error('Snapshot boundary exceeded; no rows were changed.');
}
async function snapshot() {
    const [universities, university_facts] = await Promise.all([all('universities'), all('university_facts')]);
    return { universities, university_facts };
}
function sameFact(actual, expected) {
    if (!actual) return false;
    return Object.entries(expected).every(([key, value]) => key === 'verified_at' ? new Date(actual[key]).toISOString() === new Date(value).toISOString() : actual[key] === value);
}
function preserve(before, after) {
    for (const table of ['universities', 'university_facts']) {
        const current = new Map(after[table].map(row => [row.id, row]));
        for (const row of before[table]) assert.deepEqual(current.get(row.id), row, `Existing ${table} row changed: ${row.id}; no automatic overwrite or rollback will be attempted.`);
    }
}
const live = await snapshot();
const universityIds = new Set(live.universities.map(row => row.id));
assert.ok(facts.every(row => universityIds.has(row.university_id)), 'An expected university identity is missing.');
const byId = new Map(live.university_facts.map(row => [row.id, row]));
const conflicts = facts.filter(row => byId.has(row.id) && !sameFact(byId.get(row.id), row)).map(row => row.id);
assert.deepEqual(conflicts, [], 'An existing imported fact differs, possibly due to an administrator edit. Preserve it and review; do not overwrite.');
const missing = facts.filter(row => !byId.has(row.id));
if (mode === '--plan') {
    const nonce = new Date().toISOString().replaceAll(':', '-');
    const snapshotName = `before-${nonce}.json`;
    writeFileSync(resolve(directory, snapshotName), JSON.stringify(live));
    const plan = { fingerprint, beforeFingerprint: digest(live), snapshotName, missingIds: missing.map(row => row.id), at: new Date().toISOString() };
    writeFileSync(planPath, JSON.stringify(plan, null, 2));
    console.log(JSON.stringify({ mode, ...summary, missing: missing.length, existing: facts.length - missing.length, originalCounts: { universities: live.universities.length, facts: live.university_facts.length }, writes: 0 }));
} else if (mode === '--apply') {
    assert.ok(existsSync(planPath), 'Run --plan before --apply.');
    const plan = JSON.parse(readFileSync(planPath, 'utf8'));
    assert.equal(plan.fingerprint, fingerprint, 'Content changed after planning. Run --plan again.');
    assert.match(plan.snapshotName, /^before-[0-9TZ.\-]+\.json$/);
    const before = JSON.parse(readFileSync(resolve(directory, plan.snapshotName), 'utf8'));
    assert.equal(digest(before), plan.beforeFingerprint, 'Original snapshot does not match the plan.');
    assert.equal(digest(live), plan.beforeFingerprint, 'Catalog changed since planning. Run --plan again to preserve the current administrator edits.');
    assert.deepEqual(missing.map(row => row.id), plan.missingIds, 'The planned missing records changed.');
    if (missing.length) {
        const { error } = await db.from('university_facts').upsert(missing, { onConflict: 'id', ignoreDuplicates: true });
        if (error) throw Error('Additive university admissions import failed; existing rows were not updated.');
    }
    const after = await snapshot();
    preserve(before, after);
    const imported = new Map(after.university_facts.map(row => [row.id, row]));
    assert.ok(facts.every(row => sameFact(imported.get(row.id), row)), 'Published fact readback differs. Preserve the state and inspect instead of overwriting.');
    const receipt = { ...summary, completedAt: new Date().toISOString(), added: missing.length, originalCounts: { universities: before.universities.length, facts: before.university_facts.length }, beforeFingerprint: plan.beforeFingerprint, snapshotName: plan.snapshotName, originalsPreserved: true };
    writeFileSync(receiptPath, JSON.stringify(receipt, null, 2));
    console.log(JSON.stringify({ mode, ...receipt }));
} else {
    assert.equal(missing.length, 0, 'University admissions publication is incomplete.');
    if (existsSync(receiptPath)) {
        const receipt = JSON.parse(readFileSync(receiptPath, 'utf8'));
        assert.equal(receipt.fingerprint, fingerprint, 'Publication receipt belongs to different content.');
        assert.match(receipt.snapshotName, /^before-[0-9TZ.\-]+\.json$/);
        const before = JSON.parse(readFileSync(resolve(directory, receipt.snapshotName), 'utf8'));
        assert.equal(digest(before), receipt.beforeFingerprint);
        preserve(before, live);
    }
    console.log(JSON.stringify({ mode, ...summary, complete: true, writes: 0 }));
}
