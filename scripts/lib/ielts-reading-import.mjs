import { IELTS_READING_VERSION, IELTS_READING_UNIT, READING_TITLE, readingLessonBody, readingPracticePrompt, readingPracticeAnswer } from '../../content/ielts-reading-practice.mjs';
import { curriculumUUID } from './international-prep-import.mjs';

const subject = 'ielts-academic-reading', topic = `${subject}-reading-evidence`;
export const READING_PARENTS = {
  prep_subjects: [{ id: `focused-international-v1-subject-${subject}`, exam_type: 'IELTS' }],
  prep_units: [{ id: IELTS_READING_UNIT, subject_id: `focused-international-v1-subject-${subject}` }],
  courses: [{ id: curriculumUUID('course', subject), code: `FOCUSED-${subject.toUpperCase()}` }],
  course_subtopics: [{ id: curriculumUUID('unit', topic), course_id: curriculumUUID('course', subject) }],
};
const tableFields = { prep_questions:'unit_id', prep_materials:'unit_id', course_lectures:'subtopic_id' };
export function buildReadingTables() {
  const title = `Reading practice: ${READING_TITLE}`, body = readingLessonBody();
  return {
    prep_questions:[{id:`${IELTS_READING_VERSION}-shade`,unit_id:IELTS_READING_UNIT,question:readingPracticePrompt(),answer:readingPracticeAnswer()}],
    prep_materials:[{id:`${IELTS_READING_VERSION}-shade-workshop`,unit_id:IELTS_READING_UNIT,title,type:'Text',url:body,sort_order:1100}],
    course_lectures:[{id:curriculumUUID(IELTS_READING_VERSION,'shade'),subtopic_id:READING_PARENTS.course_subtopics[0].id,title,content:body,video_url:null,ord:50}],
  };
}
export function validateReadingTables(tables) {
  const canonical = buildReadingTables();
  if (!tables || Object.keys(tables).sort().join() !== Object.keys(canonical).sort().join()) throw new Error('Only the reviewed reading rows may be published.');
  for (const table of Object.keys(canonical)) if (JSON.stringify(tables[table]) !== JSON.stringify(canonical[table])) throw new Error(`${table}: rows differ from reviewed source.`);
}
async function read(db, table, rows, fields) {
  const {data,error} = await db.from(table).select(fields).in('id', rows.map(row => row.id));
  if (error || !Array.isArray(data)) throw new Error(`${table}: read failed; import cannot be verified.`);
  return data;
}
export async function inspectReadingImport(db, tables = buildReadingTables()) {
  validateReadingTables(tables);
  for (const [table, rows] of Object.entries(READING_PARENTS)) {
    const data = await read(db, table, rows, Object.keys(rows[0]).join(','));
    if (!data.some(row => Object.entries(rows[0]).every(([key,value]) => row[key] === value))) throw new Error(`${table}: parent missing or moved; import stopped.`);
  }
  const plan = [];
  for (const [table,field] of Object.entries(tableFields)) {
    const saved = await read(db, table, tables[table], '*');
    const existing = new Map(saved.map(row => [row.id,row]));
    for (const row of tables[table]) if (existing.has(row.id) && existing.get(row.id)[field] !== row[field]) throw new Error(`${table}: administrator moved a record; import stopped.`);
    plan.push({table,preservedRows:saved.length,existingRows:saved,missingRows:tables[table].filter(row => !existing.has(row.id))});
  }
  return plan;
}
export async function applyReadingImport(db, tables = buildReadingTables()) {
  const plan = await inspectReadingImport(db,tables), report = [];
  for (const item of plan) {
    let inserted = 0;
    if (item.missingRows.length) {
      const {data,error} = await db.from(item.table).upsert(item.missingRows,{onConflict:'id',ignoreDuplicates:true}).select('id');
      if (error || !Array.isArray(data)) throw new Error(`${item.table}: additive import interrupted; retry preserves existing rows.`);
      inserted = data.length;
    }
    report.push({table:item.table,inserted,preserved:item.preservedRows});
  }
  const verified = await inspectReadingImport(db,tables);
  if (verified.some(row => row.missingRows.length)) throw new Error('Reading import has missing rows; retry the additive import.');
  for (const original of plan) {
    const saved = new Map(verified.find(item => item.table === original.table).existingRows.map(row => [row.id,row]));
    for (const row of original.existingRows) if (JSON.stringify(row) !== JSON.stringify(saved.get(row.id))) throw new Error(`${original.table}: concurrent content change found; inspect before continuing.`);
  }
  return {complete:true,existingRowsUnchanged:true,tables:report};
}
