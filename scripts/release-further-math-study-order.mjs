// Offline by default. Emits reviewed SQL; this script never mutates the cloud.
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { FURTHER_MATH_SUBJECT, FURTHER_MATH_SYLLABUS_UNITS } from '../content/cambridge-further-mathematics.mjs';
import { buildInternationalTables, INTERNATIONAL_TABLE_ORDER, planInternationalImport } from './lib/international-prep-import.mjs';

export const studyOrderTables = buildInternationalTables([FURTHER_MATH_SUBJECT]);
export const previousStudyOrderTables = buildInternationalTables([{ ...FURTHER_MATH_SUBJECT, studyOrderNote: undefined, units: FURTHER_MATH_SYLLABUS_UNITS }]);
const parents = { prep_units: 'subject_id', course_subtopics: 'course_id', prep_materials: 'unit_id', course_lectures: 'subtopic_id' };
export const studyOrderChanges = ['prep_units', 'course_subtopics', 'prep_materials', 'course_lectures'].flatMap(table => previousStudyOrderTables[table].flatMap(previous => {
  const next = studyOrderTables[table].find(row => row.id === previous.id);
  const field = ['prep_units', 'course_subtopics'].includes(table) ? 'ord' : table === 'prep_materials' ? 'url' : 'content';
  if (JSON.stringify(previous[field]) === JSON.stringify(next[field])) return [];
  return [{ table, id: previous.id, parentField: parents[table], parentId: previous[parents[table]], field, previous: previous[field], next: next[field] }];
}));
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export function planStudyOrderRelease(existing) {
  // Structural, ownership and course-code collisions must fail before any write.
  const structural = planInternationalImport(studyOrderTables, existing);
  if (structural.some(row => row.missingRows.length)) throw new Error('A source record is missing; study-order release cannot insert or delete records.');
  if (existing.courses.find(row => row.id === studyOrderTables.courses[0].id)?.code !== studyOrderTables.courses[0].code) throw new Error('The Further Mathematics course code changed; abort the entire release.');
  for (const change of studyOrderChanges) {
    const actual = existing[change.table].find(row => row.id === change.id);
    if (!equal(actual[change.field], change.previous) && !equal(actual[change.field], change.next)) throw new Error(`${change.table}/${change.id}: administrator changed ${change.field}; abort the entire release and review.`);
  }
  return studyOrderChanges.filter(change => equal(existing[change.table].find(row => row.id === change.id)[change.field], change.previous));
}

const literal = value => typeof value === 'number' ? String(value) : "'" + value.replaceAll("'", "''") + "'";
export function studyOrderSql() {
  const locks = studyOrderChanges.map(change => `  perform 1 from public.${change.table} where id = ${literal(change.id)} for update;\n  if not found then raise exception 'Study-order row missing'; end if;`).join('\n');
  const checks = studyOrderChanges.map(change => `  if not exists (select 1 from public.${change.table} where id = ${literal(change.id)} and ${change.parentField} = ${literal(change.parentId)} and (${change.field} is not distinct from ${literal(change.previous)} or ${change.field} is not distinct from ${literal(change.next)})) then raise exception 'Study-order source or administrator edit changed; no writes'; end if;`).join('\n');
  const updates = studyOrderChanges.map(change => `  update public.${change.table} set ${change.field} = ${literal(change.next)} where id = ${literal(change.id)} and ${change.parentField} = ${literal(change.parentId)} and ${change.field} is not distinct from ${literal(change.previous)};`).join('\n');
  return `-- Data-only, atomic compare-and-set: 14 order fields and 2 authored overview fields.\n-- Existing identifiers, parents, lessons, questions, cards and user records are unchanged.\nbegin;\nset local lock_timeout = '5s';\nset local statement_timeout = '30s';\ndo $focused_study_order$\nbegin\n${locks}\n${checks}\n${updates}\nend\n$focused_study_order$;\ncommit;\n`;
}

export function unchangedFingerprint(existing) {
  const normalized = INTERNATIONAL_TABLE_ORDER.map(table => [table, existing[table].map(row => {
    const clone = { ...row };
    for (const change of studyOrderChanges.filter(change => change.table === table && change.id === row.id)) delete clone[change.field];
    return Object.fromEntries(Object.entries(clone).sort(([a], [b]) => a.localeCompare(b)));
  }).sort((a, b) => a.id.localeCompare(b.id))]);
  return createHash('sha256').update(JSON.stringify(normalized)).digest('hex');
}

async function readCloud() {
  const { default: dotenv } = await import('dotenv');
  const { createClient } = await import('@supabase/supabase-js');
  dotenv.config({ path: '.env.local', quiet: true });
  if (new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname !== 'ibizdudgcrimzqmhzpui.supabase.co' || !process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('Cloud project/configuration guard failed.');
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
  const existing = {};
  for (const table of INTERNATIONAL_TABLE_ORDER) {
    const ids = previousStudyOrderTables[table].map(row => row.id);
    const { data, error } = await db.from(table).select('*').in('id', ids);
    if (error || !Array.isArray(data)) throw new Error(`${table}: cloud read failed.`);
    existing[table] = data;
  }
  return existing;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length > 1 || args.some(arg => !['--sql', '--check-cloud', '--backup', '--help'].includes(arg))) throw new Error('Use release-further-math-study-order.mjs [--sql | --check-cloud | --backup | --help].');
  if (args.includes('--sql')) return console.log(studyOrderSql());
  if (args.includes('--help')) return console.log('Default is offline preview. --sql emits guarded atomic SQL for review. --check-cloud reads only. --backup reads only and saves target-course source rows under ignored .codex-temp. This script never writes cloud data.');
  if (!args.length) return console.log(JSON.stringify({ mode: 'offline-preview', changes: studyOrderChanges.map(({ table, field, previous, next }) => ({ table, field, ...(field === 'ord' ? { previous, next } : { text: 'guarded original overview only' }) })), originalUnitCount: 24, inserts: 0, deletes: 0 }, null, 2));
  const existing = await readCloud();
  const pending = planStudyOrderRelease(existing);
  const fingerprint = unchangedFingerprint(existing);
  if (args.includes('--backup')) {
    const directory = resolve('.codex-temp');
    await mkdir(directory, { recursive: true });
    const path = resolve(directory, `further-math-study-order-${new Date().toISOString().replaceAll(/[:.]/g, '-')}.json`);
    await writeFile(path, JSON.stringify({ kind: 'focused-9231-study-order-backup', createdAt: new Date().toISOString(), project: 'ibizdudgcrimzqmhzpui', fingerprint, existing }, null, 2), { flag: 'wx' });
    console.log(JSON.stringify({ mode: 'backup', path, cloudWrites: 0, pending: pending.length, fingerprint }));
  } else console.log(JSON.stringify({ mode: 'check-cloud', cloudWrites: 0, complete: pending.length === 0, pending: pending.length, unchangedContentFingerprint: fingerprint }));
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main().catch(error => { console.error(error.message); process.exitCode = 1; });
