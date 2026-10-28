// Additive checkpoint release: never updates existing lessons or admin edits.
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { FURTHER_MATH_SUBJECT } from '../content/cambridge-further-mathematics.mjs';
import { checkpointBody } from '../content/further-math-checkpoints.mjs';
import { INTERNATIONAL_TABLE_ORDER, buildInternationalTables, curriculumUUID, inspectInternationalImport, applyInternationalImport } from './lib/international-prep-import.mjs';

export function buildCheckpointTables() {
  const tables = Object.fromEntries(INTERNATIONAL_TABLE_ORDER.map(table => [table, []]));
  for (const unit of FURTHER_MATH_SUBJECT.units) {
    const key = `${FURTHER_MATH_SUBJECT.key}-${unit.key}`;
    const title = `${unit.name}: interactive checkpoint`;
    const body = checkpointBody(unit.key);
    tables.prep_materials.push({ id: `focused-international-v1-checkpoint-${key}`, unit_id: `focused-international-v1-unit-${key}`, title, type: 'Text', url: body, sort_order: 20 });
    tables.course_lectures.push({ id: curriculumUUID('checkpoint', key), subtopic_id: curriculumUUID('unit', key), title, content: body, video_url: null, ord: 20 });
  }
  return tables;
}

async function assertExistingParents(db) {
  const original = buildInternationalTables([FURTHER_MATH_SUBJECT]);
  for (const [table, fields] of [['prep_subjects', ['exam_type']], ['prep_units', ['subject_id']], ['courses', ['code']], ['course_subtopics', ['course_id']]]) {
    const expected = original[table];
    const { data, error } = await db.from(table).select(['id', ...fields].join(',')).in('id', expected.map(row => row.id));
    if (error || !Array.isArray(data)) throw new Error(`${table}: cannot verify existing course parents; no writes started.`);
    const actual = new Map(data.map(row => [row.id, row]));
    if (expected.some(row => !actual.has(row.id) || fields.some(field => actual.get(row.id)[field] !== row[field]))) throw new Error(`${table}: a course parent is missing or moved; no writes started.`);
  }
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length > 1 || args.some(arg => !['--help', '--check-cloud', '--apply'].includes(arg))) throw new Error('Use [--help | --check-cloud | --apply].');
  if (args.includes('--help')) {
    console.log('Default: offline preview. --check-cloud is read-only. --apply adds missing checkpoint records only; existing content and administrator edits are never updated.');
    return;
  }
  const tables = buildCheckpointTables();
  if (!args.length) { console.log(JSON.stringify({ mode: 'offline-preview', checkpoints: tables.course_lectures.length, materials: tables.prep_materials.length, cloudAccess: false }, null, 2)); return; }
  dotenv.config({ path: '.env.local', quiet: true });
  if (new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname !== 'ibizdudgcrimzqmhzpui.supabase.co' || !process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('Cloud configuration/project guard failed.');
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
  await assertExistingParents(db);
  if (args.includes('--apply')) console.log(JSON.stringify(await applyInternationalImport(db, tables), null, 2));
  else {
    const plan = await inspectInternationalImport(db, tables);
    console.log(JSON.stringify({ mode: 'check-cloud', writes: false, tables: plan.map(row => ({ table: row.table, preserved: row.preservedRows, missing: row.missingRows.length })) }, null, 2));
  }
}

// Importing this module for tests must never connect to the cloud.
if (process.argv[1] && new URL(import.meta.url).pathname.toLowerCase().endsWith('/seed-further-math-checkpoints.mjs') && process.argv[1].replace(/\\/g, '/').toLowerCase().endsWith('/seed-further-math-checkpoints.mjs')) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
