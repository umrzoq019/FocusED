import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { buildIeltsVisualTables, inspectIeltsVisualImport, applyIeltsVisualImport } from './lib/ielts-visual-import.mjs';
const args = process.argv.slice(2);
try {
    if (args.some(arg => !['--apply', '--check-cloud'].includes(arg)) || args.length > 1) throw new Error('Use node scripts/seed-ielts-visuals.mjs [--check-cloud | --apply].');
    const tables = buildIeltsVisualTables();
    if (!args.length) console.log(JSON.stringify({ mode: 'offline-preview', cloudAccess: false, tables: Object.fromEntries(Object.entries(tables).map(([key, rows]) => [key, rows.length])) }, null, 2));
    else {
        dotenv.config({ path: '.env.local', quiet: true });
        if (new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname !== 'ibizdudgcrimzqmhzpui.supabase.co' || !process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('Cloud project/configuration guard failed.');
        const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
        if (args[0] === '--apply') console.log(JSON.stringify(await applyIeltsVisualImport(db, tables), null, 2));
        else {
            const { plan } = await inspectIeltsVisualImport(db, tables);
            console.log(JSON.stringify({ mode: 'check-cloud', writes: false, complete: !plan.some(row => row.missingRows.length), tables: plan.map(row => ({ table: row.table, preserved: row.preservedRows, missing: row.missingRows.length })) }, null, 2));
        }
    }
} catch (error) { console.error(error.message); process.exitCode = 1; }
