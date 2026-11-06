// Offline source inventory by default; --sql emits a read-only cloud comparison.
// No credential reads, requests, imports or database writes occur in this script.
import { createHash } from 'node:crypto';
import { SAT_IELTS_SUBJECTS } from '../content/sat-ielts-curriculum.mjs';
import { CAMBRIDGE_SUBJECTS } from '../content/cambridge-curriculum.mjs';
import { AP_SUBJECTS } from '../content/ap-curriculum.mjs';
import { buildInternationalTables } from './lib/international-prep-import.mjs';
import { buildCourseContinuationTables } from './lib/course-continuation-import.mjs';
import { buildNationalFoundationTables } from './lib/national-course-import.mjs';
const args = process.argv.slice(2);
if (args.length > 1 || args.some(arg => !['--sql', '--manifest'].includes(arg))) throw new Error('Use node scripts/audit-course-content.mjs [--sql | --manifest].');
const base = buildInternationalTables([...SAT_IELTS_SUBJECTS, ...CAMBRIDGE_SUBJECTS, ...AP_SUBJECTS]).course_lectures;
const rows = [...base, ...buildCourseContinuationTables().course_lectures, ...buildNationalFoundationTables().course_lectures];
const manifest = rows.map(row => ({ id: row.id, title: row.title, characters: [...row.content].length, md5: createHash('md5').update(row.content).digest('hex'), sha256: createHash('sha256').update(row.content).digest('hex') }));
if (args.includes('--sql')) {
    // IDs and hex digests originate only from the validated authored builder.
    const values = manifest.map(row => `('${row.id}','${row.md5}')`).join(',');
    console.log(`with expected(id,digest) as (values ${values}) select count(*) as source_lessons,count(l.id) as present_lessons,count(*) filter(where l.id is null) as missing,count(*) filter(where l.id is not null and md5(l.content)=e.digest) as identical,count(*) filter(where l.id is not null and md5(l.content)<>e.digest) as different from expected e left join public.course_lectures l on l.id=e.id::uuid;`);
} else if (args.includes('--manifest')) console.log(JSON.stringify({ scope: 'Canonical international, continuation and national foundation lessons; excludes later workshop packs and administrator-only content.', lessons: manifest }, null, 2));
else console.log(JSON.stringify({ mode: 'offline', writes: false, baseCanonicalLessons: base.length, sourceLessons: manifest.length, characters: manifest.reduce((sum, row) => sum + row.characters, 0), inventorySha256: createHash('sha256').update(JSON.stringify(manifest)).digest('hex') }, null, 2));
