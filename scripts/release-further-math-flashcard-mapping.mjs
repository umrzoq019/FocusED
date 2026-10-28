// Generate an atomic, additive release statement. No writes are performed by
// this script: an authorised release operator must execute the reviewed SQL.
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { pathToFileURL } from 'node:url';
import { FURTHER_MATH_SUBJECT } from '../content/cambridge-further-mathematics.mjs';
import { buildInternationalTables } from './lib/international-prep-import.mjs';

export function furtherMathMapping() {
  const tables = buildInternationalTables([FURTHER_MATH_SUBJECT]);
  return { courseId: tables.courses[0].id, courseCode: tables.courses[0].code, subjectId: tables.prep_subjects[0].id, examType: tables.prep_subjects[0].exam_type };
}

export function planFurtherMathMapping(mapping, course, subject, links) {
  if (!course || course.id !== mapping.courseId || course.code !== mapping.courseCode || !subject || subject.id !== mapping.subjectId || subject.exam_type !== mapping.examType) throw new Error('Expected Further Mathematics course or subject is missing or has changed; no writes started.');
  if (!Array.isArray(links) || links.some(row => row.course_id !== mapping.courseId || row.subject_id !== mapping.subjectId)) throw new Error('An administrator has linked this course to a different subject; review it before adding the mapping.');
  return links.length ? 'already-present' : 'missing';
}

const sqlLiteral = value => `'${String(value).replace(/'/g, "''")}'`;
export function furtherMathMappingSql(mapping = furtherMathMapping()) {
  const courseId = sqlLiteral(mapping.courseId), courseCode = sqlLiteral(mapping.courseCode), subjectId = sqlLiteral(mapping.subjectId), examType = sqlLiteral(mapping.examType);
  return `do $focused_mapping$
begin
  -- Serialize administrators' mapping changes between the guard and insert.
  lock table public.course_prep_subjects in share row exclusive mode;
  perform 1 from public.courses where id = ${courseId}::uuid and code = ${courseCode} for share;
  if not found then raise exception 'Expected Further Mathematics course missing or changed'; end if;
  perform 1 from public.prep_subjects where id = ${subjectId} and exam_type = ${examType} for share;
  if not found then raise exception 'Expected Further Mathematics subject missing or changed'; end if;
  if exists (select 1 from public.course_prep_subjects where course_id = ${courseId}::uuid and subject_id <> ${subjectId}) then
    raise exception 'A different administrator course-to-subject link exists; review before adding';
  end if;
  insert into public.course_prep_subjects(course_id, subject_id) values (${courseId}::uuid, ${subjectId}) on conflict do nothing;
end
$focused_mapping$;`;
}

async function checkCloud(mapping) {
  dotenv.config({ path: '.env.local', quiet: true });
  if (new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname !== 'ibizdudgcrimzqmhzpui.supabase.co' || !process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('Cloud configuration/project guard failed.');
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
  const [course, subject, links] = await Promise.all([
    db.from('courses').select('id,code').eq('id', mapping.courseId).maybeSingle(),
    db.from('prep_subjects').select('id,exam_type').eq('id', mapping.subjectId).maybeSingle(),
    db.from('course_prep_subjects').select('course_id,subject_id').eq('course_id', mapping.courseId),
  ]);
  if (course.error || subject.error || links.error) throw new Error('Cloud mapping inspection failed; no writes started.');
  return { mode: 'check-cloud', writes: false, mapping, status: planFurtherMathMapping(mapping, course.data, subject.data, links.data) };
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length > 1 || args.some(arg => !['--help', '--sql', '--check-cloud'].includes(arg))) throw new Error('Use [--help | --sql | --check-cloud].');
  if (args.includes('--help')) { console.log('Default: show expected mapping. --check-cloud inspects without writes. --sql prints one guarded atomic SQL statement for a release operator; this script cannot write to the database.'); return; }
  const mapping = furtherMathMapping();
  if (args.includes('--sql')) console.log(furtherMathMappingSql(mapping));
  else console.log(JSON.stringify(args.includes('--check-cloud') ? await checkCloud(mapping) : { mode: 'offline-preview', writes: false, mapping }, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch(error => { console.error(error.message); process.exitCode = 1; });
