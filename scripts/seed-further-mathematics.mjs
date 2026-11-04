// Dedicated additive release. Preview is offline; cloud access needs an explicit flag.
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { FURTHER_MATH_SUBJECTS } from '../content/cambridge-further-mathematics.mjs';
import { buildInternationalTables, inspectInternationalImport, applyInternationalImport, INTERNATIONAL_TABLE_ORDER } from './lib/international-prep-import.mjs';

const args = process.argv.slice(2);
const allowed = new Set(['--help', '--check-cloud', '--apply']);
try {
  if (args.some(arg => !allowed.has(arg)) || args.length > 1) throw new Error('Use node scripts/seed-further-mathematics.mjs [--check-cloud | --apply | --help].');
  if (args.includes('--help')) {
    console.log('Default: offline preview of Cambridge 9231 only. --check-cloud reads without writes. --apply inserts only missing stable rows with conflict-ignore; existing names, teaching, administrator edits and enrolments are preserved. Parent moves or course-code collisions fail preflight. No users, credentials, schemas or provider settings are changed. Credentials stay in .env.local.');
  } else {
    const tables = buildInternationalTables(FURTHER_MATH_SUBJECTS);
    const counts = Object.fromEntries(INTERNATIONAL_TABLE_ORDER.map(table => [table, tables[table].length]));
    if (!args.length) console.log(JSON.stringify({ mode: 'offline-preview', cloudAccess: false, course: FURTHER_MATH_SUBJECTS[0].name, courseId: tables.courses[0].id, syllabus: 'Cambridge 9231, 2026–2027 v3', tables: counts }, null, 2));
    else {
      dotenv.config({ path: '.env.local', quiet: true });
      if (new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname !== 'ibizdudgcrimzqmhzpui.supabase.co' || !process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('Cloud configuration/project guard failed.');
      const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
      if (args.includes('--apply')) console.log(JSON.stringify(await applyInternationalImport(db, tables), null, 2));
      else {
        const plan = await inspectInternationalImport(db, tables);
        const pending = plan.reduce((sum, row) => sum + row.missingRows.length, 0);
        console.log(JSON.stringify({ mode: 'check-cloud', writes: false, complete: !pending, tables: plan.map(row => ({ table: row.table, present: row.preservedRows, missing: row.missingRows.length })) }, null, 2));
        if (pending) process.exitCode = 2;
      }
    }
  }
} catch (error) { console.error(error.message); process.exitCode = 1; }
