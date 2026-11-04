import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { READING_PASSAGE, READING_QUESTIONS, IELTS_READING_UNIT, readingPassageText, readingLessonBody, readingPracticePrompt, readingPracticeAnswer } from '../content/ielts-reading-practice.mjs';
import { SAT_IELTS_SUBJECTS } from '../content/sat-ielts-curriculum.mjs';
import { parseLessonContent } from '../app/lib/lesson-reading.mjs';
import { parseLessonActivity } from '../app/lib/lesson-activity.mjs';
import { READING_PARENTS, buildReadingTables, validateReadingTables, inspectReadingImport, applyReadingImport } from './lib/ielts-reading-import.mjs';

const tables = buildReadingTables();
const paragraphs = new Map(READING_PASSAGE);
const answered = key => { const question = READING_QUESTIONS.find(row => row.key === key); return question.options[question.answer]; };

test('Original passage practice stays in the existing reading-evidence unit and discloses its scope', () => {
  const subject = SAT_IELTS_SUBJECTS.find(row => row.key === 'ielts-academic-reading');
  assert.ok(subject.units.some(row => row.key === 'reading-evidence'));
  assert.equal(IELTS_READING_UNIT, 'focused-international-v1-unit-ielts-academic-reading-reading-evidence');
  assert.deepEqual(READING_PASSAGE.map(row => row[0]), ['A','B','C','D']);
  assert.equal(READING_QUESTIONS.length,12);
  assert.equal(new Set(READING_QUESTIONS.map(row => row.key)).size,12);
  assert.ok(readingPassageText().split(/\s+/).length > 450);
  assert.match(readingPracticePrompt(), /Original FocusED fictional passage/);
  assert.match(readingPracticePrompt(), /not a full mock or a band prediction/);
  assert.match(readingLessonBody(), /single short passage, not a full IELTS mock or a band estimate/);
  assert.match(readingLessonBody(), /completion items are multiple choice/);
  assert.match(readingLessonBody(), /No score is saved/);
  assert.deepEqual(Object.fromEntries(Object.entries(tables).map(([name,rows]) => [name,rows.length])), {prep_questions:1,prep_materials:1,course_lectures:1});
  assert.equal(tables.prep_questions[0].unit_id,IELTS_READING_UNIT);
  assert.equal(tables.prep_materials[0].unit_id,IELTS_READING_UNIT);
  assert.equal(tables.course_lectures[0].subtopic_id,READING_PARENTS.course_subtopics[0].id);
});

test('Each paragraph heading matches its main purpose and leaves the unsupported causal heading unused', () => {
  const expected = [
    ['heading-a','Choosing locations with different kinds of ownership','A',/both types of site, provided that the owners agreed/],
    ['heading-b','How the routes were measured','B',/recorded a reading at fixed points/],
    ['heading-c','An uneven change and a cautious interpretation','C',/not proof that the new trees alone caused the entire change/],
    ['heading-d','Looking after the trees and extending the study','D',/repeat the measurements in more seasons and at additional locations/],
  ];
  for (const [key,answer,paragraph,evidence] of expected) {
    assert.equal(answered(key),answer);
    assert.match(paragraphs.get(paragraph),evidence);
  }
  assert.equal(new Set(READING_QUESTIONS.slice(0,4).map(row => row.answer)).size,4);
  assert.ok(READING_QUESTIONS.slice(0,4).every(row => row.answer !== 0));
  assert.match(readingPracticePrompt(), /There is one extra heading/);
  assert.match(readingPracticeAnswer(), /1\. ii — Choosing locations/);
  assert.match(readingPracticeAnswer(), /4\. v — Looking after/);
});

test('Truth decisions distinguish contradiction, agreement and missing information using whole claims', () => {
  assert.equal(answered('public-only'),'False');
  assert.match(paragraphs.get('A'), /plan included both types of site/);
  assert.equal(answered('east-west'),'True');
  assert.match(paragraphs.get('C'), /eastern route, later readings were almost unchanged, while the western route showed a larger decrease/);
  assert.equal(answered('cost'),'Not Given');
  assert.doesNotMatch(readingPassageText(), /planting cost|exact costs|cost for each route/);
  assert.match(paragraphs.get('D'), /separate budget for maintenance/);
  assert.match(READING_QUESTIONS.find(row => row.key === 'cost').explanation, /neither agreement nor contradiction/);
  assert.equal(answered('seasons'),'True');
  assert.match(paragraphs.get('D'), /repeat the measurements in more seasons/);
});

test('Sentence completions have exact one-word answers occurring in passage order', () => {
  const expected = ['volunteers','thermometers','afternoon','maintenance'];
  const completions = READING_QUESTIONS.filter(row => row.kind === 'completion');
  assert.deepEqual(completions.map(row => row.shortAnswer),expected);
  let previous = -1;
  for (const row of completions) {
    assert.equal(row.options[row.answer],row.shortAnswer);
    assert.match(row.shortAnswer,/^[a-z]+$/);
    const paragraph = paragraphs.get(row.evidence);
    const position = readingPassageText().indexOf(paragraph) + paragraph.search(new RegExp(`\\b${row.shortAnswer}\\b`));
    assert.ok(position > previous, row.key + ' must follow the preceding answer in the text');
    assert.match(paragraphs.get(row.evidence),new RegExp(`\\b${row.shortAnswer}\\b`));
    previous = position;
  }
  assert.match(readingPracticePrompt(),/Complete each sentence with ONE WORD from the passage/);
  assert.match(readingPracticeAnswer(),/9\. volunteers\./);
  assert.match(readingPracticeAnswer(),/12\. maintenance\./);
});

test('All twelve activities parse through the native reader with explicit correct answers and evidence', () => {
  const blocks = parseLessonContent(readingLessonBody()).blocks;
  const activities = blocks.filter(block => block.type === 'activity');
  assert.equal(activities.length,12);
  assert.equal(blocks.filter(block => block.type === 'code').length,0);
  for (let index=0;index<activities.length;index++) {
    const source = READING_QUESTIONS[index], activity = activities[index].activity;
    assert.deepEqual(parseLessonActivity(JSON.stringify(activity)),activity);
    assert.equal(activity.question,source.prompt);
    assert.equal(activity.options[activity.correctIndex],source.shortAnswer);
    assert.match(activity.explanation,new RegExp(`^Paragraph ${source.evidence}: `));
    assert.equal(activity.title,`Question ${index+1}`);
    assert.ok(activity.explanation.length > 60);
  }
  assert.equal(tables.course_lectures[0].content,tables.prep_materials[0].url);
});

// Offline query boundary: permits only the exact read and insert-if-absent methods
// used by this importer; no network, credentials, authentication or real rows.
function database({existing={},missingParent,changedParent,failedRead,failedWrite,skipInsert,onWrite}={}) {
  const rows = structuredClone({...READING_PARENTS,...existing}),writes=[],reads=[];
  for (const table of Object.keys(tables)) rows[table] ??= [];
  if (missingParent) rows[missingParent]=[];
  if (changedParent) {
    const field=Object.keys(rows[changedParent][0]).find(key=>key!=='id');
    rows[changedParent][0][field]='some-other-parent';
  }
  const db = { from(table) {
    return {
      select(fields) { return { in:async(_field,ids)=>{
        reads.push({table,fields,ids});
        return table===failedRead?{data:null,error:{message:'fixture read failure'}}:{data:structuredClone((rows[table]||[]).filter(row=>ids.includes(row.id))),error:null};
      } }; },
      upsert(incoming,options) { return { select:async fields=>{
        assert.deepEqual(options,{onConflict:'id',ignoreDuplicates:true});assert.equal(fields,'id');
        writes.push({table,incoming:structuredClone(incoming),options});
        if(table===failedWrite)return {data:null,error:{message:'fixture write failure'}};
        onWrite?.({table,rows,incoming});
        const inserted=[];
        for(const row of incoming)if(table!==skipInsert&&!rows[table].some(saved=>saved.id===row.id)) { rows[table].push(structuredClone(row));inserted.push({id:row.id}); }
        return {data:inserted,error:null};
      } }; },
    };
  } };
  return {db,rows,writes,reads};
}

test('Preflight is read-only, and apply inserts exactly three new records before becoming a no-op', async () => {
  const fixture=database();
  const plan=await inspectReadingImport(fixture.db);
  assert.equal(fixture.writes.length,0);assert.equal(fixture.reads.length,7);
  assert.ok(plan.every(row=>row.missingRows.length===1));
  const result=await applyReadingImport(fixture.db);
  assert.equal(result.complete,true);assert.equal(result.existingRowsUnchanged,true);
  assert.deepEqual(result.tables.map(row=>row.inserted),[1,1,1]);
  assert.equal(fixture.writes.length,3);
  const again=await applyReadingImport(fixture.db);
  assert.equal(fixture.writes.length,3);assert.ok(again.tables.every(row=>row.inserted===0&&row.preserved===1));
});

test('Administrator-edited existing content is retained byte for byte while missing rows are added', async () => {
  const original={...tables.prep_materials[0],title:'Administrator title',url:'An administrator edited this content',extra_metadata:'Retained'};
  const fixture=database({existing:{prep_materials:[original]}});
  const result=await applyReadingImport(fixture.db);
  assert.deepEqual(fixture.rows.prep_materials,[original]);
  assert.ok(fixture.writes.every(row=>row.table!=='prep_materials'));
  assert.equal(result.existingRowsUnchanged,true);
  assert.deepEqual(result.tables.find(row=>row.table==='prep_materials'),{table:'prep_materials',inserted:0,preserved:1});
});

test('Missing/moved parents, moved children and failed preflight reads abort before any insert', async () => {
  for(const parent of Object.keys(READING_PARENTS)) {
    for(const option of ['missingParent','changedParent']) {
      const fixture=database({[option]:parent});
      await assert.rejects(applyReadingImport(fixture.db),/parent missing or moved/);
      assert.equal(fixture.writes.length,0);
    }
  }
  for(const [table,parent] of [['prep_questions','unit_id'],['prep_materials','unit_id'],['course_lectures','subtopic_id']]) {
    const fixture=database({existing:{[table]:[{...tables[table][0],[parent]:'moved'}]}});
    await assert.rejects(applyReadingImport(fixture.db),/administrator moved/);
    assert.equal(fixture.writes.length,0);
  }
  const failed=database({failedRead:'course_lectures'});
  await assert.rejects(applyReadingImport(failed.db),/read failed/);assert.equal(failed.writes.length,0);
});

test('Unreviewed payload changes fail validation before touching the database', async () => {
  const changed=structuredClone(tables);changed.prep_questions[0].answer='An unchecked replacement';
  assert.throws(()=>validateReadingTables(changed),/differ from reviewed source/);
  const extra={...tables,profiles:[]};assert.throws(()=>validateReadingTables(extra),/Only the reviewed reading rows/);
  const fixture=database();await assert.rejects(applyReadingImport(fixture.db,changed),/differ from reviewed source/);
  assert.equal(fixture.reads.length,0);assert.equal(fixture.writes.length,0);
});

test('Conflict-ignore preserves a concurrently inserted administrator row, and partial failures remain retriable', async () => {
  const concurrent={...tables.prep_materials[0],url:'Concurrent administrator content'};
  const fixture=database({onWrite({table,rows}){if(table==='prep_materials')rows[table].push(structuredClone(concurrent));}});
  await applyReadingImport(fixture.db);assert.deepEqual(fixture.rows.prep_materials,[concurrent]);
  const failed=database({failedWrite:'prep_materials'});
  await assert.rejects(applyReadingImport(failed.db),/additive import interrupted/);
  assert.equal(failed.rows.prep_questions.length,1);assert.equal(failed.rows.course_lectures.length,0);
  const retry=database({existing:failed.rows});
  await applyReadingImport(retry.db);assert.equal(retry.rows.prep_questions.length,1);
  assert.ok(retry.writes.every(row=>row.table!=='prep_questions'));
});

test('Postflight detects an incomplete insert or an external edit instead of reporting successful preservation', async () => {
  const missing=database({skipInsert:'course_lectures'});
  await assert.rejects(applyReadingImport(missing.db),/missing rows/);
  const original={...tables.prep_questions[0],question:'Existing administrator prompt'};
  const changed=database({existing:{prep_questions:[original]},onWrite({rows}){rows.prep_questions[0].question='Changed concurrently';}});
  await assert.rejects(applyReadingImport(changed.db),/concurrent content change/);
});

test('CLI preview needs no cloud credentials and unknown flags fail before cloud access', () => {
  const script=fileURLToPath(new URL('./seed-ielts-reading-practice.mjs',import.meta.url));
  const env={...process.env,NEXT_PUBLIC_SUPABASE_URL:'https://offline.invalid',SUPABASE_SERVICE_ROLE_KEY:''};
  const preview=spawnSync(process.execPath,[script],{encoding:'utf8',env,timeout:20000});
  assert.equal(preview.status,0,preview.stderr);
  assert.deepEqual(JSON.parse(preview.stdout),{mode:'offline-preview',cloudAccess:false,tables:{prep_questions:1,prep_materials:1,course_lectures:1}});
  const invalid=spawnSync(process.execPath,[script,'--unknown'],{encoding:'utf8',env,timeout:20000});
  assert.equal(invalid.status,1);assert.match(invalid.stderr,/Use \[--check-cloud/);
});
