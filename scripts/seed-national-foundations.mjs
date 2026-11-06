// Offline by default. Cloud operations require an explicit flag and configured server credentials.
import { buildNationalFoundationPayload, inspectNationalFoundationImport, applyNationalFoundationImport } from './lib/national-course-import.mjs';
const args = process.argv.slice(2), allowed = ['--payload', '--links', '--cards', '--check-cloud', '--apply', '--help'];
try {
    if (args.length > 1 || args.some(arg => !allowed.includes(arg))) throw new Error('Use seed-national-foundations.mjs [--payload|--links|--cards|--check-cloud|--apply|--help].');
    if (args[0] === '--help') console.log('Default: validate and preview offline. --payload/--links/--cards export reviewed stable metadata offline. --check-cloud is read-only and exits2 for missing rows. --apply inserts missing rows only with conflict-ignore. No schema, permissions, accounts or existing content is changed. Cloud modes require NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.');
    else {
        const payload = buildNationalFoundationPayload();
        if (!args.length) console.log(JSON.stringify({ mode: 'preview', cloudAccess: false, version: payload.version, scope: payload.scope, tables: Object.entries(payload.tables).map(([table, rows]) => ({ table, rows: rows.length })) }, null, 2));
        else if (args[0] === '--payload') console.log(JSON.stringify(payload, null, 2));
        else if (args[0] === '--links') console.log(JSON.stringify(payload.courseLinks, null, 2));
        else if (args[0] === '--cards') console.log(JSON.stringify(payload.courseCards, null, 2));
        else {
            const { default: dotenv } = await import('dotenv'), { createClient } = await import('@supabase/supabase-js');
            dotenv.config({ path: '.env.local', quiet: true });
            if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('Server import credentials are not configured.');
            const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
            if (args[0] === '--apply') console.log(JSON.stringify(await applyNationalFoundationImport(db, payload.tables), null, 2));
            else { const plan = await inspectNationalFoundationImport(db, payload.tables), missing = plan.reduce((sum, row) => sum + row.missingRows.length, 0); console.log(JSON.stringify({ mode: 'check-cloud', writes: false, complete: !missing, tables: plan.map(({ table, sourceRows, preservedRows, missingRows }) => ({ table, sourceRows, presentRows: preservedRows, missingRows: missingRows.length })) }, null, 2)); if (missing) process.exitCode = 2; }
        }
    }
} catch (error) { console.error(error.message); process.exitCode = 1; }
