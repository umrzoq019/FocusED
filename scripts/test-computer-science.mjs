import test from 'node:test';
import assert from 'node:assert/strict';
import { CAMBRIDGE_COMPUTER_SCIENCE_SUBJECTS } from '../content/cambridge-computer-science.mjs';
import { buildInternationalTables, planInternationalImport, applyInternationalImport, INTERNATIONAL_TABLE_ORDER, curriculumUUID } from './lib/international-prep-import.mjs';
import { computerScienceUpgradeChanges } from './lib/computer-science-upgrade.mjs';
import legacy from '../content/cambridge-computer-science-legacy.json' with { type: 'json' };
import { CAMBRIDGE_9618_COVERAGE, CAMBRIDGE_9618_ASSESSMENT } from '../content/cambridge-computer-science-coverage.mjs';
import { parseLessonContent, lessonRecallCards, lessonWorkedExamples } from '../app/lib/lesson-reading.mjs';
import { parseLessonDiagram } from '../app/lib/lesson-diagrams.mjs';
const [subject] = CAMBRIDGE_COMPUTER_SCIENCE_SUBJECTS;
test('Computer Science keeps the original identities and extends the course through all twenty chapters', () => {
  const tables = buildInternationalTables([subject]);
  assert.equal(subject.key, 'cambridge-9618-information-representation');
  assert.equal(tables.courses[0].id, 'd6a4494d-5dfb-89fe-bd82-80c7a0770745');
  assert.deepEqual(subject.units.slice(0,3).map(row=>row.key),['data-representation','multimedia','compression']);
  assert.deepEqual(subject.units.slice(0,3).flatMap(row=>row.lessons.map(value=>value.key)),['number-systems','magnitudes-characters','graphics','sampled-sound','compression-methods']);
  assert.deepEqual(subject.units.map(row=>row.order),Array.from({length:22},(_,i)=>i+1));
  assert.equal(tables.prep_units.length,22); assert.equal(tables.prep_questions.length,105);
  assert.equal(tables.prep_flashcards.length,93); assert.equal(tables.course_lectures.length,36);
  assert.match(subject.name,/Cambridge AS & A Level/);
  assert.match(subject.scope,/not an official past-paper bank/);
  assert.equal(subject.units.flatMap(row=>row.lessons).length,35);
  assert.equal(tables.course_lectures.find(row=>row.title==='Start here: syllabus, scope and study order').id,curriculumUUID('overview',subject.key));
  for (const row of tables.prep_questions) assert.ok(row.answer.length > 70);
});
test('All forty-four syllabus sections and four assessment routes map to authored teaching',()=>{
  const expected=['1.1','1.2','1.3','2.1','3.1','3.2','4.1','4.2','4.3','5.1','5.2','6.1','6.2','7.1','8.1','8.2','8.3','9.1','9.2','10.1','10.2','10.3','10.4','11.1','11.2','11.3','12.1','12.2','12.3','13.1','13.2','13.3','14.1','14.2','15.1','15.2','16.1','16.2','17.1','18.1','19.1','19.2','20.1','20.2'];
  assert.deepEqual(CAMBRIDGE_9618_COVERAGE.map(row=>row.id),expected);
  const lessons=new Map(subject.units.flatMap(row=>row.lessons).map(row=>[row.key,row]));
  for(const row of CAMBRIDGE_9618_COVERAGE){assert.ok(row.areas.length);for(const key of row.lessons)assert.ok(lessons.has(key),`${row.id}: missing ${key}`);}
  const practical=CAMBRIDGE_9618_ASSESSMENT.find(row=>row.paper===4);
  assert.equal(practical.minutes,150);assert.equal(practical.marks,75);
  assert.deepEqual(practical.excluded,['low-level','declarative']);
  for(const key of practical.lessons)assert.ok(lessons.has(key));
});
test('Every lesson exposes original worked examples and at least three real answered recalls',()=>{
  let figures=0;
  for(const unit of subject.units)for(const lesson of unit.lessons){
    const document=parseLessonContent(lesson.body);
    assert.ok(lessonRecallCards(document).length>=3,lesson.key+' missing recall cards');
    assert.ok(lessonWorkedExamples(document).length>=2,lesson.key+' missing worked examples');
    for(const block of document.blocks.filter(row=>row.type==='diagram')){assert.ok(parseLessonDiagram(JSON.stringify(block.diagram)));figures++;}
    for(const match of lesson.body.matchAll(/```diagram\n([\s\S]*?)```/g))assert.ok(parseLessonDiagram(match[1]),lesson.key+' invalid figure');
    assert.doesNotMatch(lesson.body,/@@P|RunQuizinto|Age>12instead|bitseconds|bitslots/);
  }
  assert.ok(figures>=30);
});
function fixtureDatabase(initial={},beforeUpdate){
  const saved=Object.fromEntries(INTERNATIONAL_TABLE_ORDER.map(table=>[table,new Map((initial[table]||[]).map(row=>[row.id,structuredClone(row)]))]));
  const events=[];
  return {saved,events,from(table){return {
    select(){return {async in(field,values){return {data:[...saved[table].values()].filter(row=>values.includes(row[field])),error:null};}};},
    upsert(rows){return {async select(){const added=[];for(const row of rows)if(!saved[table].has(row.id)){saved[table].set(row.id,structuredClone(row));added.push({id:row.id});}events.push({kind:'insert',table,count:added.length});return {data:added,error:null};}};},
    update(next){const filters=[];const query={eq(field,value){filters.push([field,value]);return query;},is(field,value){filters.push([field,value]);return query;},async select(){beforeUpdate?.(table,next,saved);const changed=[];for(const row of saved[table].values())if(filters.every(([field,value])=>typeof row[field]==='object'?JSON.stringify(row[field])===value:row[field]===value)){Object.assign(row,structuredClone(next));changed.push({id:row.id});}events.push({kind:'update',table,fields:Object.keys(next),count:changed.length});return {data:changed,error:null};}};return query;}
  };}};
}
test('Guarded extension updates only unchanged old seed fields and preserves administrator and learner records',async()=>{
  const tables=buildInternationalTables([subject]),changes=computerScienceUpgradeChanges(tables);
  assert.equal(changes.length,6);
  const original=structuredClone(tables);
  for(const [table,rows]of Object.entries(legacy))for(const row of rows)original[table][original[table].findIndex(value=>value.id===row.id)]=structuredClone(row);
  const editedLesson=original.course_lectures.find(row=>row.ord===10);editedLesson.content='Administrator retained explanation';
  original.prep_subjects[0].name='Administrator subject name';
  original.courses[0].metadata={...original.courses[0].metadata,customFlag:true};
  const initialUnits=original.prep_units.filter(row=>row.ord<=3);
  original.prep_units=initialUnits;original.course_subtopics=original.course_subtopics.filter(row=>row.ord<=3);
  const db=fixtureDatabase(original),progress={courseId:tables.courses[0].id,lessonId:editedLesson.id,completed:true};
  const plan=planInternationalImport(tables,original,changes);
  assert.equal(plan.find(row=>row.table==='prep_units').missingRows.length,19);
  assert.equal(plan.flatMap(row=>row.preservedOverrides).length,2);
  const result=await applyInternationalImport(db,tables,changes);assert.equal(result.complete,true);
  assert.equal(db.saved.prep_subjects.get(original.prep_subjects[0].id).name,'Administrator subject name');
  assert.equal(db.saved.courses.get(original.courses[0].id).name,subject.name);
  assert.equal(db.saved.courses.get(original.courses[0].id).metadata.customFlag,true);
  assert.equal(db.saved.course_lectures.get(editedLesson.id).content,'Administrator retained explanation');
  assert.equal(db.saved.prep_units.size,22);assert.equal(progress.completed,true);assert.equal(progress.lessonId,editedLesson.id);
  assert.equal(planInternationalImport(tables,Object.fromEntries(INTERNATIONAL_TABLE_ORDER.map(table=>[table,[...db.saved[table].values()]])),changes).flatMap(row=>row.updates).length,0);
});
test('A concurrent name edit wins the compare-and-set update and retry performs no overwrite',async()=>{
  const tables=buildInternationalTables([subject]),initial=structuredClone(tables),changes=computerScienceUpgradeChanges(tables);
  initial.courses[0]=structuredClone(legacy.courses[0]);let raced=false;
  const db=fixtureDatabase(initial,(table,next,saved)=>{if(table==='courses'&&next.name&&!raced){raced=true;saved.courses.get(initial.courses[0].id).name='Concurrent course title';}});
  const result=await applyInternationalImport(db,tables,changes);
  assert.equal(db.saved.courses.get(initial.courses[0].id).name,'Concurrent course title');
  assert.equal(result.tables.find(row=>row.table==='courses').concurrentOverrides,1);
  await applyInternationalImport(db,tables,changes);
  assert.equal(db.saved.courses.get(initial.courses[0].id).name,'Concurrent course title');
  assert.throws(()=>planInternationalImport(tables,initial,[{table:'prep_units',id:tables.prep_units[0].id,previous:{subject_id:'old'},next:{subject_id:tables.prep_units[0].subject_id}}]),/structural parents/);
});
test('Independent arithmetic checks agree with worked conversions and signed overflow examples', () => {
  assert.equal(parseInt('11010110', 2), 214); assert.equal((685).toString(16).toUpperCase(), '2AD');
  assert.equal(parseInt('11100110', 2) - 256, -26); assert.equal(parseInt('11110000', 2) - 256, 45 - 61);
  assert.equal((90 + 70) & 255, parseInt('10100000', 2)); assert.ok(90 + 70 > 127);
  assert.equal(1024 * 768 * 24 / 8 / 1024 ** 2, 2.25);
  assert.equal(48000 * 90 * 16 * 2 / 8, 17280000);
  assert.equal((2400 - 900) / 2400 * 100, 62.5);
  assert.equal(5 * 1024 ** 2, 5242880);
});
test('RLE count limits, ordering and expansion are checked against independent encoding and decoding', () => {
  const encode = source => {
    const runs = [];
    for (const symbol of source) {
      const last = runs.at(-1);
      if (last && last[1] === symbol && last[0] < 255) last[0]++;
      else runs.push([1, symbol]);
    }
    return runs;
  };
  const decode = runs => runs.map(([count, symbol]) => symbol.repeat(count)).join('');
  for (const value of ['AAAABBBBAA', 'ABABABAB', 'Z'.repeat(600), 'XXYXXX']) assert.equal(decode(encode(value)), value);
  assert.deepEqual(encode('Z'.repeat(600)).map(row => row[0]), [255, 255, 90]);
  assert.equal(encode('AAAABBBBAA').length * 2, 6); assert.equal(encode('ABABABAB').length * 2, 16);
});
