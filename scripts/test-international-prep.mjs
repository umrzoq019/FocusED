import test from 'node:test';
import assert from 'node:assert/strict';
import {SAT_IELTS_SUBJECTS} from '../content/sat-ielts-curriculum.mjs';
import {INTERNATIONAL_TABLE_ORDER,buildInternationalTables,validateInternationalSubjects,planInternationalImport,applyInternationalImport,curriculumUUID} from './lib/international-prep-import.mjs';
const tables=buildInternationalTables(SAT_IELTS_SUBJECTS);
function database(initial={},options={}) {
    const saved=Object.fromEntries(INTERNATIONAL_TABLE_ORDER.map(table=>[table,new Map((initial[table]||[]).map(row=>[row.id,structuredClone(row)]))])),events=[];
    return {saved,events,from(table){return {
        select(){return {async in(field,values){events.push({kind:'read',table});if(options.readFailure===table)return {error:{message:'Unavailable'}};return {data:[...saved[table].values()].filter(row=>values.includes(row[field])),error:null};}};},
        upsert(rows,config){assert.deepEqual(config,{onConflict:'id',ignoreDuplicates:true});return {async select(){events.push({kind:'write',table});options.beforeWrite?.(table,rows,saved);if(options.writeFailure===table){options.writeFailure=null;return {error:{message:'Interrupted'}};}const added=[];for(const row of rows)if(!saved[table].has(row.id)){saved[table].set(row.id,structuredClone(row));added.push({id:row.id});}return {data:added,error:null};}};}
    };}};
}
test('Completed teaching has stable linked library/course records and all original answers',()=>{
    assert.deepEqual(buildInternationalTables(SAT_IELTS_SUBJECTS),tables);
    assert.equal(tables.prep_questions.length,60);assert.equal(tables.prep_flashcards.length,45);assert.equal(tables.prep_units.length,15);
    const units=new Set(tables.prep_units.map(row=>row.id)),topics=new Set(tables.course_subtopics.map(row=>row.id)),courses=new Set(tables.courses.map(row=>row.id));
    for(const table of ['prep_materials','prep_questions','prep_flashcards'])for(const row of tables[table])assert.ok(units.has(row.unit_id));
    for(const row of tables.course_subtopics)assert.ok(courses.has(row.course_id));for(const row of tables.course_lectures)assert.ok(topics.has(row.subtopic_id));
    assert.match(curriculumUUID('course','sample'),/^[a-f0-9]{8}-[a-f0-9]{4}-8[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/);
    assert.notEqual(curriculumUUID('course','sample'),curriculumUUID('unit','sample'));
});
test('Scaffolds, unofficial sources and missing worked answers cannot be published',()=>{
    for(const mutate of [subjects=>subjects[0].units=[],subjects=>subjects[0].sources[0].url='https://example.com/syllabus',subjects=>subjects[0].units[0].lessons[0].body='Basic overview',subjects=>subjects[0].units[0].questions[0].answer='',subjects=>subjects[0].units[1].order=subjects[0].units[0].order]){const source=structuredClone(SAT_IELTS_SUBJECTS);mutate(source);assert.throws(()=>validateInternationalSubjects(source));}
});
test('Existing administrator-edited text and names are preserved',async()=>{
    const edited=structuredClone(tables);edited.prep_materials[0].url='Administrator revised study order';edited.course_lectures[0].content='Administrator revised lesson';edited.prep_subjects[0].name='Administrator title';
    const db=database(edited);const result=await applyInternationalImport(db,tables);assert.equal(result.complete,true);assert.equal(db.events.filter(row=>row.kind==='write').length,0);assert.equal(db.saved.prep_materials.get(edited.prep_materials[0].id).url,'Administrator revised study order');
});
test('Every moved structural parent or shared-card ownership fails before writes',()=>{
    for(const [table,field]of [['prep_subjects','exam_type'],['prep_units','subject_id'],['prep_materials','unit_id'],['prep_questions','unit_id'],['prep_flashcards','unit_id'],['prep_flashcards','subject_id'],['prep_flashcards','user_id'],['course_subtopics','course_id'],['course_lectures','subtopic_id']]){const edited=structuredClone(tables);edited[table][0][field]='moved';assert.throws(()=>planInternationalImport(tables,edited),/administrator moved/);}
});
test('Cloud preflight errors and conflicting course codes do not start writes',async()=>{
    const denied=database({}, {readFailure:'course_lectures'});await assert.rejects(()=>applyInternationalImport(denied,tables),/preflight failed/);assert.ok(!denied.events.some(row=>row.kind==='write'));
    const collision=database({courses:[{id:'different-course',code:tables.courses[0].code}]});await assert.rejects(()=>applyInternationalImport(collision,tables),/course code belongs/);assert.ok(!collision.events.some(row=>row.kind==='write'));
});
test('Interrupted imports are resumable and retain earlier content',async()=>{
    const db=database({}, {writeFailure:'prep_questions'});await assert.rejects(()=>applyInternationalImport(db,tables),/Earlier inserts are retained/);assert.equal(db.saved.prep_materials.size,tables.prep_materials.length);assert.equal(db.saved.prep_questions.size,0);
    const id=tables.prep_materials[0].id;db.saved.prep_materials.get(id).url='Edit after interruption';await applyInternationalImport(db,tables);assert.equal(db.saved.prep_materials.get(id).url,'Edit after interruption');for(const table of INTERNATIONAL_TABLE_ORDER)assert.equal(db.saved[table].size,tables[table].length);
});
test('A concurrent administrator insert is retained by conflict-ignore writes',async()=>{
    let raced=false;const db=database({}, {beforeWrite(table,rows,saved){if(table==='prep_materials'&&!raced){raced=true;saved[table].set(rows[0].id,{...rows[0],url:'Concurrent administrator edit'});}}});await applyInternationalImport(db,tables);assert.equal(db.saved.prep_materials.get(tables.prep_materials[0].id).url,'Concurrent administrator edit');
});
