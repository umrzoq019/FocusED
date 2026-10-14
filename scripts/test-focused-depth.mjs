import test from 'node:test';
import assert from 'node:assert/strict';
import {FOCUSED_DEPTH_PACKS} from '../content/focused-practice-expansion.mjs';
import {officialPaperCatalog} from '../content/official-paper-catalog.mjs';
import {DEPTH_FORMULAE} from '../content/focused-depth-formulae.mjs';
import katex from 'katex';
import {buildDepthTables,validateDepthPacks,DEPTH_TABLE_ORDER,depthParentRows,applyDepthImport} from './lib/focused-practice-import.mjs';
const tables=buildDepthTables();
function database(initial={},options={}){
    const parentRows=depthParentRows(),all=[...Object.keys(parentRows),...DEPTH_TABLE_ORDER],events=[];
    const saved=Object.fromEntries(all.map(table=>[table,new Map((initial[table]||parentRows[table]||[]).map(row=>[row.id,structuredClone(row)]))]));
    return {saved,events,from(table){return {
        select(){return {async in(field,ids){events.push({kind:'read',table});if(options.readFailure===table)return {data:null,error:{message:'Unavailable'}};return {data:[...saved[table].values()].filter(row=>ids.includes(row[field])),error:null};}};},
        upsert(rows,config){assert.deepEqual(config,{onConflict:'id',ignoreDuplicates:true});return {async select(){events.push({kind:'write',table});options.beforeWrite?.(table,rows,saved);if(options.writeFailure===table){options.writeFailure=null;return {data:null,error:{message:'Interrupted'}};}const added=[];for(const row of rows)if(!saved[table].has(row.id)){saved[table].set(row.id,structuredClone(row));added.push({id:row.id});}return {data:added,error:null};}};}
    };}};
}
test('156 distinct original tasks deepen all 52 existing units without new parent records',()=>{
    assert.equal(FOCUSED_DEPTH_PACKS.length,52);assert.equal(tables.prep_questions.length,156);assert.equal(tables.prep_materials.length,52);assert.equal(tables.course_lectures.length,52);
    assert.deepEqual(buildDepthTables(),tables);assert.deepEqual(Object.keys(tables),DEPTH_TABLE_ORDER);
    const parents=depthParentRows(),units=new Set(parents.prep_units.map(row=>row.id)),topics=new Set(parents.course_subtopics.map(row=>row.id));
    assert.equal(parents.prep_subjects.length,8);assert.equal(units.size,52);
    for(const table of ['prep_questions','prep_materials'])for(const row of tables[table])assert.ok(units.has(row.unit_id));
    for(const row of tables.course_lectures)assert.ok(topics.has(row.subtopic_id));
    for(const table of DEPTH_TABLE_ORDER)assert.equal(new Set(tables[table].map(row=>row.id)).size,tables[table].length);
});
test('An omitted unit, copied prompt or official-text source cannot pass publication validation',()=>{
    for(const mutate of [packs=>packs.pop(),packs=>packs[0].unitKey='new-unreleased-unit',packs=>packs[0].questions[0].answer='Answer later',packs=>packs[1].questions[0].question=packs[0].questions[0].question,packs=>packs[0].questions[0].sourceType='official-past-paper']){
        const packs=structuredClone(FOCUSED_DEPTH_PACKS);mutate(packs);assert.throws(()=>validateDepthPacks(packs));
    }
});
test('Writing models meet task length and retain criteria instead of promised band scores',()=>{
    const writing=FOCUSED_DEPTH_PACKS.filter(pack=>pack.subjectKey==='ielts-academic-writing');
    for(const pack of writing)for(const row of pack.questions){
        const model=row.answer.split('Model response:\n')[1]?.split('\n\nReview:')[0];assert.ok(model);
        assert.ok(model.trim().split(/\s+/).length>=(pack.unitKey==='task-two-argument'?250:150),row.key+' is below task length');
        assert.match(row.answer,/does not determine your band/);assert.match(row.answer,/qualified human feedback/);
    }
    for(const pack of FOCUSED_DEPTH_PACKS.filter(pack=>pack.subjectKey.includes('listening')))for(const row of pack.questions)assert.match(row.question,/text, not an audio test/);
});
test('All 45 existing mathematics units include a valid typeset relationship in their saved workshop',()=>{
    const math=FOCUSED_DEPTH_PACKS.filter(pack=>!pack.subjectKey.startsWith('ielts-'));
    assert.equal(math.length,45);assert.equal(Object.keys(DEPTH_FORMULAE).length,45);
    for(const pack of math){
        const formula=DEPTH_FORMULAE[`${pack.subjectKey}/${pack.unitKey}`];
        assert.ok(formula?.startsWith('\\[')&&formula.endsWith('\\]'));assert.ok(pack.studyNotes.includes(formula));
        const rendered=katex.renderToString(formula.slice(2,-2),{displayMode:true,throwOnError:true,strict:'error'});
        assert.match(rendered,/class="katex"/);assert.ok(!rendered.includes('katex-error'));
    }
    const workshopFormulae=tables.course_lectures.filter(row=>row.content.includes('\\['));assert.equal(workshopFormulae.length,45);
});
test('Official catalog distinguishes actual past FRQs/papers from specimens and IELTS samples',()=>{
    assert.equal(officialPaperCatalog.length,18);assert.equal(officialPaperCatalog.filter(row=>row.kind==='official-past-paper').length,10);
    const ids=new Set();
    for(const row of officialPaperCatalog){
        assert.ok(!ids.has(row.id));ids.add(row.id);assert.equal(row.verifiedOn,'2026-10-14');
        assert.ok(row.subjectKeys.includes(row.subjectKey));assert.deepEqual(row.unitKeys,[]);
        for(const field of ['url','markSchemeUrl','rightsUrl','sourceUrl'])if(row[field]){const url=new URL(row[field]);assert.equal(url.protocol,'https:');assert.ok(['cambridgeinternational.org','collegeboard.org','ielts.org'].some(host=>url.hostname===host||url.hostname.endsWith('.'+host)));}
        assert.ok(!('question' in row)&&!('answer' in row));
        if(row.qualification==='ielts'){assert.equal(row.kind,'official-sample');assert.equal(row.year,null);}
        if(row.qualification.startsWith('ap-'))assert.match(row.accessNote,/Does not include a complete multiple-choice exam/);
    }
});
test('All parent and child reads complete before any cloud insert; missing or moved parents fail closed',async()=>{
    for(const table of Object.keys(depthParentRows())){
        const missing=database({[table]:[]});await assert.rejects(()=>applyDepthImport(missing,tables),/published parent is missing/);assert.ok(!missing.events.some(event=>event.kind==='write'));
        const movedRows=structuredClone(depthParentRows()[table]),field=Object.keys(movedRows[0]).find(key=>key!=='id');movedRows[0][field]='administrator-moved';
        const moved=database({[table]:movedRows});await assert.rejects(()=>applyDepthImport(moved,tables),/administrator-moved/);assert.ok(!moved.events.some(event=>event.kind==='write'));
    }
    const denied=database({}, {readFailure:'course_lectures'});await assert.rejects(()=>applyDepthImport(denied,tables),/preflight failed/);assert.ok(!denied.events.some(event=>event.kind==='write'));
});
test('Every administrator-owned existing body is preserved; moved child records stop the import',async()=>{
    const edited=structuredClone(tables);edited.prep_questions[0].answer='Administrator-reviewed worked answer';edited.prep_materials[0].url='Administrator workshop revision';edited.course_lectures[0].content='Administrator teaching revision';
    const db=database(edited);const result=await applyDepthImport(db,tables);assert.equal(result.complete,true);assert.ok(!db.events.some(event=>event.kind==='write'));
    assert.equal(db.saved.prep_questions.get(edited.prep_questions[0].id).answer,'Administrator-reviewed worked answer');
    for(const [table,field]of [['prep_questions','unit_id'],['prep_materials','unit_id'],['course_lectures','subtopic_id']]){const initial=structuredClone(tables);initial[table][0][field]='moved';const moved=database(initial);await assert.rejects(()=>applyDepthImport(moved,tables),/administrator moved/);assert.ok(!moved.events.some(event=>event.kind==='write'));}
});
test('A partially interrupted import resumes without replacing a concurrent administrator insert',async()=>{
    let raced=false;
    const db=database({}, {writeFailure:'prep_materials',beforeWrite(table,rows,saved){if(table==='prep_questions'&&!raced){raced=true;saved[table].set(rows[0].id,{...rows[0],answer:'Concurrent reviewed answer'});}}});
    await assert.rejects(()=>applyDepthImport(db,tables),/Earlier inserts are retained/);assert.equal(db.saved.prep_questions.size,156);assert.equal(db.saved.prep_materials.size,0);
    await applyDepthImport(db,tables);assert.equal(db.saved.prep_questions.get(tables.prep_questions[0].id).answer,'Concurrent reviewed answer');
    for(const table of DEPTH_TABLE_ORDER)assert.equal(db.saved[table].size,tables[table].length);
});
test('Independent numeric checks support representative multi-step solutions',()=>{
    const near=(actual,expected,tolerance=1e-9)=>assert.ok(Math.abs(actual-expected)<=tolerance,`${actual} differs from ${expected}`);
    const simpson=(f,a,b,n=2000)=>{const h=(b-a)/n;let sum=f(a)+f(b);for(let i=1;i<n;i++)sum+=(i%2?4:2)*f(a+i*h);return sum*h/3;};
    near(simpson(x=>Math.sqrt(1+x),0,3),14/3);
    near(simpson(x=>4-(2-x)**2,0,1),5/3);
    near(simpson(x=>Math.abs(x*x-4*x+3),0,4),4);
    near(simpson(x=>1/((x+1)*(x+2)),0,1),Math.log(4/3));
    near(32-80*.02+80*.02**2-40*.02**3,30.43168);
    near(1-13*Math.exp(-4),0.7618966944464557);
    const poissonTailComplement=Array.from({length:6},(_,i)=>Math.exp(-4)*4**i/Array.from({length:i},(_,j)=>j+1).reduce((a,b)=>a*b,1)).reduce((a,b)=>a+b,0);near(poissonTailComplement,.78513,.000005);
});
