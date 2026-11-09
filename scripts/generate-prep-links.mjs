// Regenerate the small browser-safe identifier map without shipping lesson text.
import { writeFileSync } from 'node:fs';
import { SAT_IELTS_SUBJECTS } from '../content/sat-ielts-curriculum.mjs';
import { CAMBRIDGE_SUBJECTS } from '../content/cambridge-curriculum.mjs';
import { AP_SUBJECTS } from '../content/ap-curriculum.mjs';
import { FOCUSED_DEPTH_PACKS, FOCUSED_DEPTH_VERSION } from '../content/focused-practice-expansion.mjs';
import { FOCUSED_MASTERY_WORKSHOPS, FOCUSED_MASTERY_VERSION } from '../content/focused-mastery.mjs';
import { curriculumUUID, validateInternationalSubjects, buildInternationalTables } from './lib/international-prep-import.mjs';
import { buildCourseContinuationLinks } from './lib/course-continuation-import.mjs';
import { buildNationalFoundationLinks } from './lib/national-course-import.mjs';
import { buildSeededAlevelPrepLinks } from './lib/seeded-alevel-prep-links.mjs';
const subjects = [...SAT_IELTS_SUBJECTS, ...CAMBRIDGE_SUBJECTS, ...AP_SUBJECTS];
validateInternationalSubjects(subjects);
const types = { SAT: 'sat', IELTS: 'ielts', 'A-level': 'a-level', IGCSE: 'igcse', AP: 'ap' };
const links = Object.fromEntries(subjects.map(subject => [curriculumUUID('course', subject.key), {
  type: types[subject.examType], subjectId: 'focused-international-v1-subject-' + subject.key,
  units: Object.fromEntries(subject.units.map(unit => [curriculumUUID('unit', subject.key + '-' + unit.key), 'focused-international-v1-unit-' + subject.key + '-' + unit.key])),
}]));
Object.assign(links, buildCourseContinuationLinks());
Object.assign(links, buildNationalFoundationLinks());
Object.assign(links, buildSeededAlevelPrepLinks());
writeFileSync('app/lib/prep-course-links.mjs', '// Stable metadata only; no teaching bodies or browser crypto.\n// Rechecked against the native curriculum importer in test-prep-navigation.mjs.\nexport const COURSE_PREP_LINKS = Object.freeze(' + JSON.stringify(links, null, 2) + ');\n');
const orders = {}, positions = new Map();
for (const row of buildInternationalTables(subjects).prep_materials) {
  if (!row.id.startsWith('focused-international-v1-lesson-')) continue;
  const position = (positions.get(row.unit_id) || 0) + 10;
  positions.set(row.unit_id, position);
  orders[row.id] = position;
}
// Workshops follow core teaching. Explicit administrator sort_order always
// wins in orderedStudyMaterials; this map only supplies authored defaults.
for (const pack of FOCUSED_DEPTH_PACKS) orders[`${FOCUSED_DEPTH_VERSION}-workshop-${pack.subjectKey}-${pack.unitKey}`] = 1000;
for (const workshop of FOCUSED_MASTERY_WORKSHOPS) orders[`${FOCUSED_MASTERY_VERSION}-workshop-${workshop.key}`] = 1000 + 10 * workshop.order;
writeFileSync('app/lib/prep-lesson-order.mjs', 'export const PREP_LESSON_ORDER = Object.freeze(' + JSON.stringify(orders, null, 2) + ');\n');
console.log('Updated ' + Object.keys(links).length + ' native preparation links.');
