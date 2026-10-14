// Preview is offline. --apply publishes only missing stable IDs and preserves administrator edits.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOCAL_PREP_SCOPE } from '../content/local-prep-starter.mjs';
import { LOCAL_PREP_TABLE_ORDER, buildLocalPrepTables, inspectLocalPrepImport, applyLocalPrepImport } from './lib/local-prep-import.mjs';

const args = process.argv.slice(2), allowed = new Set(['--apply', '--check-cloud', '--help']);
if (args.some(arg => !allowed.has(arg)) || (args.includes('--apply') && args.includes('--check-cloud'))) {
    console.error('Use node scripts/seed-local-prep.mjs [--apply | --check-cloud | --help].');
    process.exitCode = 1;
} else if (args.includes('--help')) {
    console.log('No flag: validate and preview locally, without cloud access.\n--apply: insert missing DTM/Presidential starter rows; preserve existing IDs and administrator edits.\n--check-cloud: read-only verification of starter IDs; exit 2 when rows are missing.\nCloud modes read .env.local from the project root and require SUPABASE_SERVICE_ROLE_KEY. No accounts, settings, or schema are changed.');
} else {
    try {
        const tables = buildLocalPrepTables();
        if (!args.length) {
            console.log(JSON.stringify({ mode: 'preview', cloudAccess: false, scope: LOCAL_PREP_SCOPE.coverage, tables: LOCAL_PREP_TABLE_ORDER.map(table => ({ table, rows: tables[table].length })), sourceCheckedOn: LOCAL_PREP_SCOPE.checkedOn }, null, 2));
        } else {
            const { default: dotenv } = await import('dotenv');
            const { createClient } = await import('@supabase/supabase-js');
            const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
            dotenv.config({ path: path.join(projectRoot, '.env.local'), quiet: true });
            if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('Cloud modes need NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the local environment.');
            const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
            if (args.includes('--apply')) console.log(JSON.stringify(await applyLocalPrepImport(db, tables), null, 2));
            else {
                const plan = await inspectLocalPrepImport(db, tables);
                const missing = plan.reduce((sum, item) => sum + item.missingRows.length, 0);
                console.log(JSON.stringify({ mode: 'check-cloud', writes: false, complete: missing === 0, tables: plan.map(({ table, sourceRows, preservedRows, missingRows }) => ({ table, sourceRows, presentRows: preservedRows, missingRows: missingRows.length })) }, null, 2));
                if (missing) process.exitCode = 2;
            }
        }
    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    }
}
