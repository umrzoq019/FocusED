// Offline by default. The explicit cloud action only inserts missing originals.
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { createHash } from 'node:crypto';
import { FOCUSED_MASTERY_SCOPE, FOCUSED_MASTERY_REVIEWED } from '../content/focused-mastery.mjs';
import { buildMasteryTables, inspectMasteryImport, applyMasteryImport, MASTERY_TABLE_ORDER, masteryParentRows, readMasteryQuery } from './lib/focused-mastery-import.mjs';

const args = process.argv.slice(2), allowed = new Set(['--apply', '--check-cloud', '--help']);
const digest = row => createHash('sha256').update(JSON.stringify(Object.fromEntries(Object.entries(row).sort(([a], [b]) => a.localeCompare(b))))).digest('hex');
async function snapshot(db, table) {
    const rows = [];
    const fields = table === 'users' ? 'id,auth_user_id,email,username,role,admin_permissions,first_name,surname,disabled_at' : '*';
    for (let offset = 0; ; offset += 500) {
        const result = await readMasteryQuery(() => db.from(table).select(fields, { count: 'exact' }).order('id').range(offset, offset + 499).abortSignal(AbortSignal.timeout(45000)), table);
        if (result.error || !Array.isArray(result.data) || !Number.isInteger(result.count)) throw new Error(`${table}: preservation snapshot failed before publication.`);
        rows.push(...result.data);
        if (rows.length === result.count) break;
        if (!result.data.length || rows.length > result.count) throw new Error(`${table}: incomplete preservation snapshot.`);
    }
    return new Map(rows.map(row => [row.id, digest(row)]));
}
async function snapshots(db, tables) {
    const result = {};
    for (let offset = 0; offset < tables.length; offset += 2) {
        const batch = await Promise.all(tables.slice(offset, offset + 2).map(async table => [table, await snapshot(db, table)]));
        Object.assign(result, Object.fromEntries(batch));
    }
    return result;
}
try {
    if (args.some(arg => !allowed.has(arg)) || args.length > 1) throw new Error('Use node scripts/seed-focused-mastery.mjs [--apply | --check-cloud | --help].');
    if (args.includes('--help')) console.log('Default: offline content validation. --check-cloud: read-only published-parent/record preflight. --apply: insert missing new mastery records only, preserve existing text/users and verify readback. No new subjects, units or schema changes.');
    else {
        const tables = buildMasteryTables();
        if (!args.length) console.log(JSON.stringify({ mode: 'offline-preview', cloudAccess: false, reviewed: FOCUSED_MASTERY_REVIEWED, scope: FOCUSED_MASTERY_SCOPE, tables: Object.fromEntries(MASTERY_TABLE_ORDER.map(table => [table, tables[table].length])) }, null, 2));
        else {
            dotenv.config({ path: '.env.local', quiet: true });
            if (new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname !== 'ibizdudgcrimzqmhzpui.supabase.co' || !process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('Cloud project/configuration guard failed.');
            const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
            if (args.includes('--check-cloud')) {
                const plan = await inspectMasteryImport(db, tables), missing = plan.reduce((n, row) => n + row.missingRows.length, 0);
                console.log(JSON.stringify({ mode: 'check-cloud', writes: false, complete: !missing, tables: plan.map(row => ({ table: row.table, present: row.preservedRows, missing: row.missingRows.length })) }, null, 2));
                if (missing) process.exitCode = 2;
            } else {
                // Hash complete existing records in memory; no personal data or
                // existing teaching bodies are written to the publication report.
                const preservationTables = ['users', ...Object.keys(masteryParentRows()), ...MASTERY_TABLE_ORDER];
                const before = await snapshots(db, preservationTables);
                const result = await applyMasteryImport(db, tables), preserved = {};
                const afterRows = await snapshots(db, preservationTables);
                for (const table of preservationTables) {
                    const after = afterRows[table];
                    for (const [id, hash] of before[table]) if (after.get(id) !== hash) throw new Error(`${table}: an existing record changed during publication. Review the concurrent change before reporting completion.`);
                    preserved[table] = before[table].size;
                }
                console.log(JSON.stringify({ ...result, preservedExistingRows: preserved }, null, 2));
            }
        }
    }
} catch (error) { console.error(error.message); process.exitCode = 1; }
