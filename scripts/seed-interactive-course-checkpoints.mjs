// Add new resources only. Existing course material and administrator edits win.
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { COURSE_CHECKPOINTS, courseCheckpointBody } from '../content/interactive-course-checkpoints.mjs';
import { INTERNATIONAL_TABLE_ORDER, curriculumUUID, inspectInternationalImport, applyInternationalImport } from './lib/international-prep-import.mjs';

export function buildInteractiveCourseTables() {
  const tables = Object.fromEntries(INTERNATIONAL_TABLE_ORDER.map(table => [table, []]));
  for (const item of COURSE_CHECKPOINTS) {
    const key = `${item.subject}-${item.unit}`;
    const body = courseCheckpointBody(item);
    tables.prep_materials.push({ id: `focused-international-v1-interactive-v1-${key}`, unit_id: `focused-international-v1-unit-${key}`, title: item.title, type: 'Text', url: body, sort_order: 20 });
    tables.course_lectures.push({ id: curriculumUUID('interactive-v1', key), subtopic_id: curriculumUUID('unit', key), title: item.title, content: body, video_url: null, ord: 20 });
  }
  return tables;
}

export async function assertCheckpointParents(db) {
  const parents = [
    ['prep_subjects', 'exam_type', item => [`focused-international-v1-subject-${item.subject}`, item.examType]],
    ['prep_units', 'subject_id', item => [`focused-international-v1-unit-${item.subject}-${item.unit}`, `focused-international-v1-subject-${item.subject}`]],
    ['courses', 'code', item => [curriculumUUID('course', item.subject), `FOCUSED-${item.subject.toUpperCase()}`]],
    ['course_subtopics', 'course_id', item => [curriculumUUID('unit', `${item.subject}-${item.unit}`), curriculumUUID('course', item.subject)]]
  ];
  for (const [table, field, pair] of parents) {
    const expected = new Map(COURSE_CHECKPOINTS.map(pair));
    const { data, error } = await db.from(table).select(`id,${field}`).in('id', [...expected.keys()]);
    if (error || !Array.isArray(data)) throw new Error(`${table}: cannot verify course parents; no writes started.`);
    const actual = new Map(data.map(row => [row.id, row[field]]));
    if ([...expected].some(([id, value]) => actual.get(id) !== value)) throw new Error(`${table}: a course parent is missing or moved; no writes started.`);
  }
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length > 1 || args.some(arg => !['--help', '--check-cloud', '--apply'].includes(arg))) throw new Error('Use [--help | --check-cloud | --apply].');
  if (args.includes('--help')) { console.log('Default: offline preview. --check-cloud is read-only. --apply inserts missing records only; existing content is preserved.'); return; }
  const tables = buildInteractiveCourseTables();
  if (!args.length) { console.log(JSON.stringify({ mode: 'offline-preview', lessons: tables.course_lectures.length, materials: tables.prep_materials.length, cloudAccess: false }, null, 2)); return; }
  dotenv.config({ path: '.env.local', quiet: true });
  if (new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname !== 'ibizdudgcrimzqmhzpui.supabase.co' || !process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('Cloud configuration/project guard failed.');
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
  await assertCheckpointParents(db);
  if (args.includes('--apply')) console.log(JSON.stringify(await applyInternationalImport(db, tables), null, 2));
  else {
    const plan = await inspectInternationalImport(db, tables);
    console.log(JSON.stringify({ mode: 'check-cloud', writes: false, tables: plan.map(row => ({ table: row.table, preserved: row.preservedRows, missing: row.missingRows.length })) }, null, 2));
  }
}

if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === resolve(fileURLToPath(import.meta.url)).toLowerCase()) main().catch(error => { console.error(error.message); process.exitCode = 1; });
