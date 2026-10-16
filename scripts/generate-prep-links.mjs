// Regenerate the small browser-safe identifier map without shipping lesson text.
import { writeFileSync } from 'node:fs';
import { SAT_IELTS_SUBJECTS } from '../content/sat-ielts-curriculum.mjs';
import { CAMBRIDGE_SUBJECTS } from '../content/cambridge-curriculum.mjs';
import { AP_SUBJECTS } from '../content/ap-curriculum.mjs';
import { curriculumUUID, validateInternationalSubjects, buildInternationalTables } from './lib/international-prep-import.mjs';
const subjects = [...SAT_IELTS_SUBJECTS, ...CAMBRIDGE_SUBJECTS, ...AP_SUBJECTS];
validateInternationalSubjects(subjects);
const types = { SAT: 'sat', IELTS: 'ielts', 'A-level': 'a-level', IGCSE: 'igcse', AP: 'ap' };
const links = Object.fromEntries(subjects.map(subject => [curriculumUUID('course', subject.key), {
  type: types[subject.examType], subjectId: 'focused-international-v1-subject-' + subject.key,
  units: Object.fromEntries(subject.units.map(unit => [curriculumUUID('unit', subject.key + '-' + unit.key), 'focused-international-v1-unit-' + subject.key + '-' + unit.key])),
}]));
writeFileSync('app/lib/prep-course-links.mjs', '// Stable metadata only; no teaching bodies or browser crypto.\n// Rechecked against the native curriculum importer in test-prep-navigation.mjs.\nexport const COURSE_PREP_LINKS = Object.freeze(' + JSON.stringify(links, null, 2) + ');\n');
const orders = {}, positions = new Map();
for (const row of buildInternationalTables(subjects).prep_materials) {
  if (!row.id.startsWith('focused-international-v1-lesson-')) continue;
  const position = (positions.get(row.unit_id) || 0) + 10;
  positions.set(row.unit_id, position);
  orders[row.id] = position;
}
writeFileSync('app/lib/prep-lesson-order.mjs', 'export const PREP_LESSON_ORDER = Object.freeze(' + JSON.stringify(orders, null, 2) + ');\n');
console.log('Updated ' + subjects.length + ' native preparation links.');
