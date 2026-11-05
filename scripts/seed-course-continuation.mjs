// Offline by default. No cloud imports or environment loading unless a cloud flag is selected.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCourseContinuationPayload, inspectCourseContinuationImport, applyCourseContinuationImport } from './lib/course-continuation-import.mjs';

const args = process.argv.slice(2), modes = new Set(['--payload', '--links', '--check-cloud', '--apply', '--help']);
try {
    if (args.length > 1 || args.some(arg => !modes.has(arg))) throw new Error('Use node scripts/seed-course-continuation.mjs [--payload | --links | --check-cloud | --apply | --help].');
    if (args[0] === '--help') {
        console.log('No flag: validate and preview offline.\n--payload: print complete guarded insert payload and native-course links offline.\n--links: print static browser course-to-preparation mappings offline.\n--check-cloud: read-only preflight; exit 2 if rows are missing.\n--apply: insert missing stable rows only; preserve existing rows. Existing AS/IGCSE parents must match.\nCloud modes require NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY. No accounts, enrollments, settings or schema are changed.');
    } else {
        const payload = buildCourseContinuationPayload();
        if (!args.length) console.log(JSON.stringify({ mode: 'preview', cloudAccess: false, version: payload.version, scope: payload.scope, tables: Object.entries(payload.tables).map(([table, rows]) => ({ table, rows: rows.length })) }, null, 2));
        else if (args[0] === '--payload') console.log(JSON.stringify(payload, null, 2));
        else if (args[0] === '--links') console.log(JSON.stringify(payload.courseLinks, null, 2));
        else {
            const { default: dotenv } = await import('dotenv');
            const { createClient } = await import('@supabase/supabase-js');
            dotenv.config({ path: path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '.env.local'), quiet: true });
            if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('Cloud modes require NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.');
            const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
            if (args[0] === '--apply') console.log(JSON.stringify(await applyCourseContinuationImport(db, payload.tables), null, 2));
            else {
                const plan = await inspectCourseContinuationImport(db, payload.tables), missing = plan.reduce((sum, row) => sum + row.missingRows.length, 0);
                console.log(JSON.stringify({ mode: 'check-cloud', writes: false, complete: !missing, tables: plan.map(({ table, sourceRows, preservedRows, missingRows }) => ({ table, sourceRows, presentRows: preservedRows, missingRows: missingRows.length })) }, null, 2));
                if (missing) process.exitCode = 2;
            }
        }
    }
} catch (error) { console.error(error.message); process.exitCode = 1; }
