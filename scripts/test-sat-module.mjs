import test from 'node:test';
import assert from 'node:assert/strict';
import { clampCalculatorPosition, defaultCalculatorPosition } from '../app/lib/calculator-position.mjs';
import { SAT_MODULE_QUESTIONS,SAT_MODULE_MANIFEST } from '../content/sat-module-practice.mjs';
import { SAT_MODULE_MANIFEST as clientManifest } from '../content/sat-module-manifest.mjs';
import { SAT_SECTIONS,satManifest,satNumericValue,satAnswerCorrect,serializeSatQuestion,parseSatQuestion,loadSatModule,satContentSignature,satAttemptKey,createSatAttempt,restoreSatAttempt,satSecondsRemaining,satAttemptExpired,closeSatAttempt,satResult,satPromptBlocks,satReadingParts,toggleSatElimination } from '../app/lib/sat-module.mjs';
import { validateSatModuleContent,buildSatModuleRows,planSatModuleImport,satModuleParents,inspectSatModuleImport,applySatModuleImport } from './lib/sat-module-import.mjs';
const math=SAT_MODULE_QUESTIONS.filter(item=>item.section==='math'),reading=SAT_MODULE_QUESTIONS.filter(item=>item.section==='reading-writing');

test('Reviewed49-question bank covers only existing8domains with distinct explained items',()=>{
    assert.equal(validateSatModuleContent(),true);assert.equal(math.length,22);assert.equal(reading.length,27);
    assert.deepEqual(clientManifest,SAT_MODULE_MANIFEST);assert.ok(!JSON.stringify(clientManifest).includes('correct'));
    assert.equal(new Set(SAT_MODULE_QUESTIONS.map(item=>item.unitId)).size,8);
    assert.deepEqual(Object.fromEntries(Object.entries(satModuleParents()).map(([key,rows])=>[key,rows.length])),{prep_subjects:2,prep_units:8});
    assert.throws(()=>validateSatModuleContent(SAT_MODULE_QUESTIONS.slice(1)));
    assert.throws(()=>validateSatModuleContent(SAT_MODULE_QUESTIONS.map((item,index)=>index?item:{...item,unitKey:'new-topic'})));
    assert.throws(()=>validateSatModuleContent(SAT_MODULE_QUESTIONS.map((item,index)=>index?item:{...item,explanation:'TODO'})));
});
test('Actual editable native records round-trip and honour administrator corrections',()=>{
    const rows=buildSatModuleRows();
    rows.forEach((row,index)=>{const parsed=parseSatQuestion(row,SAT_MODULE_MANIFEST[index]);assert.equal(parsed.prompt,SAT_MODULE_QUESTIONS[index].prompt);assert.equal(parsed.correct,SAT_MODULE_QUESTIONS[index].correct);assert.equal(parsed.explanation,SAT_MODULE_QUESTIONS[index].explanation);});
    const edited={...rows[0],question:rows[0].question.replace('27, what','33, what'),answer:'Answer: 8\n\nDivide by three, add five and divide by two. The corrected answer is eight.'};
    const parsed=parseSatQuestion(edited,SAT_MODULE_MANIFEST[0]);assert.equal(parsed.correct,'8');assert.match(parsed.prompt,/33/);assert.notEqual(satContentSignature([parsed]),satContentSignature([math[0]]));
    for(const changed of [{...edited,unit_id:'other'},{...edited,answer:'Answer: 1/0\n\nThis denominator is not permitted.'},{...rows[1],answer:'Answer: E\n\nAn unsupported choice cannot be used.'}])assert.equal(parseSatQuestion(changed,SAT_MODULE_MANIFEST.find(item=>item.id===changed.id)),null);
});
test('Numeric answers support equivalent fractions without evaluating scripts, equations or units',()=>{
    for(const value of ['1/0','NaN','Infinity','1+2','x=7','7 cm','<script>','2 1/2',''])assert.equal(satNumericValue(value),null);
    assert.equal(satNumericValue(' 1/2 '),.5);assert.equal(satNumericValue('-.5'),-.5);assert.equal(satNumericValue('0'),0);
    assert.equal(satAnswerCorrect({...math[0],correct:'0.5'},'2/4'),true);assert.equal(satAnswerCorrect(math[0],'14/2'),true);assert.equal(satAnswerCorrect(math[0],'7.1'),false);
    assert.equal(satAnswerCorrect(math[1],'B'),true);assert.equal(satAnswerCorrect(math[1],'b'),false);
});
test('All22Math answers independently reconcile with calculation or explicit model/logic checks',()=>{
    const question=id=>math.find(item=>item.id.endsWith(id));
    const selected=id=>{const item=question(id);return item.format==='numeric'?item.correct:item.choices[item.correct.charCodeAt(0)-65];};
    const numeric=id=>satNumericValue(selected(id).replace(/[$%,π]/g,''));
    const expected={m01:(27/3+5)/2,m03:80*(1-.15),m04:Math.hypot(6,8),m06:(19-5)/2,m07:[4,7,8,9,12].reduce((a,b)=>a+b)/5,m08:6**2,m09:(1.15-1)*100,m10:Math.floor((29-8)/3),m11:72*1000/3600,m12:25*(3/2)**2,m13:(6*2+3)/(6-3),m14:4/2,m15:9/24,m16:(3-3)**2+7,m17:20*3/5,m20:12/(6/2),m21:[-2,3].find(x=>x>=0&&Math.sqrt(x+6)===x),m22:Math.hypot(8/2,6/2)};
    for(const[id,value]of Object.entries(expected))assert.ok(Math.abs(numeric(id)-value)<1e-9,`${id}: independent calculation`);
    assert.equal((18+4*2)-(18+4*1),4);assert.equal(selected('m02'),'The charge in dollars for each additional hour');
    const factored=[x=>(x-4)*(x-5),x=>(x+4)*(x+5),x=>(x-2)*(x-10),x=>(x+4)*(x-5)];
    assert.deepEqual(factored.map((fn,index)=>[-3,0,2,7].every(x=>fn(x)===x*x-9*x+20)?String.fromCharCode(65+index):null).filter(Boolean),[question('m05').correct]);
    assert.equal(selected('m18'),'Park visits and reported well-being are associated in the sample.');
    assert.equal(36-4*10<0,true);assert.equal(36-4*9,0);assert.equal(36-4*8>0,true);assert.equal(selected('m19'),'k > 9');
    assert.equal(Object.keys(expected).length+4,22);
});
test('A single timed module uses a fixed wall-clock deadline and cannot gain time on restore',()=>{
    const start=100000,attempt=createSatAttempt(math,'timed',start);
    assert.equal(attempt.deadline,start+35*60000);assert.equal(createSatAttempt(reading,'timed',start).deadline,start+32*60000);
    assert.equal(satSecondsRemaining(attempt,start+1000),2099);assert.equal(satAttemptExpired(attempt,attempt.deadline),true);
    const restored=restoreSatAttempt(JSON.stringify({...attempt,answers:{[math[0].id]:'7'},flags:{[math[1].id]:true},highlights:{[math[0].id]:'3(2x'}}),math,start+30000);
    assert.equal(restored.deadline,attempt.deadline);assert.equal(restored.answers[math[0].id],'7');assert.equal(restored.flags[math[1].id],true);
    const expired=restoreSatAttempt(JSON.stringify(attempt),math,attempt.deadline+60000);assert.equal(expired.status,'complete');assert.equal(expired.endedAt,attempt.deadline);
    assert.equal(restoreSatAttempt(JSON.stringify({...attempt,deadline:attempt.deadline+1000}),math,start),null);
    assert.equal(restoreSatAttempt(JSON.stringify(attempt),reading,start),null);
    assert.equal(satSecondsRemaining(createSatAttempt(math,'study',start),start+9000000),null);
    assert.equal(closeSatAttempt(attempt,start+1000).endedAt,start+1000);
});
test('Account keys isolate drafts and changed native content invalidates stale answers',()=>{
    assert.equal(satAttemptKey('guest','math'),null);assert.notEqual(satAttemptKey('alice','math'),satAttemptKey('bob','math'));assert.notEqual(satAttemptKey('alice','math'),satAttemptKey('alice','reading-writing'));assert.equal(satAttemptKey('alice','other'),null);
    const raw=JSON.stringify(createSatAttempt(math,'study',100));assert.equal(restoreSatAttempt(raw,math,200).status,'active');
    assert.equal(restoreSatAttempt(raw,math.map((item,index)=>index?item:{...item,prompt:'An administrator replaced this question.'}),200),null);
    assert.equal(restoreSatAttempt('invalid',math),null);assert.equal(restoreSatAttempt('x'.repeat(100001),math),null);
});
test('Raw module results count unattempted and incorrect answers without scaled score claims',()=>{
    const attempt=createSatAttempt(math,'study',1);attempt.answers[math[0].id]='7';attempt.answers[math[1].id]='A';attempt.answers[math[2].id]='C';
    const result=satResult(math,attempt);assert.equal(result.correct,2);assert.equal(result.answered,3);assert.equal(result.unanswered,19);assert.equal(Object.values(result.byDomain).reduce((sum,value)=>sum+value.total,0),22);assert.equal(result.byDomain.algebra.correct,1);
});
test('Published bank loader is narrow, cancellable, ordered and fails closed on missing/malformed data',async()=>{
    const rows=buildSatModuleRows(),signal=new AbortController().signal;let observed={};
    const db={from(table){observed.table=table;return{select(fields){observed.fields=fields;return{in(field,ids){observed.ids=ids;observed.field=field;return{async abortSignal(value){observed.signal=value;return{data:rows.filter(row=>ids.includes(row.id)).reverse(),error:null};}};}};}};}};
    const loaded=await loadSatModule(db,'math',signal);assert.equal(loaded.length,22);assert.equal(loaded[0].id,math[0].id);assert.equal(observed.table,'prep_questions');assert.equal(observed.ids.length,22);assert.equal(observed.signal,signal);
    const bad=data=>({from:()=>({select:()=>({in:()=>({abortSignal:async()=>({data,error:null})})})})});
    await assert.rejects(()=>loadSatModule(bad(rows.slice(0,21)),'math',signal),/not fully/);
    await assert.rejects(()=>loadSatModule(bad(rows.slice(0,22).map((row,index)=>index?row:{...row,answer:'bad'})),'math',signal),/administrator review/);
});
test('Publication plan never overwrites admin edits, refuses moved parents and validates canonical scope',()=>{
    const rows=buildSatModuleRows(),edited={...rows[0],answer:'Administrator edited solution'};
    const plan=planSatModuleImport(rows,[edited]);assert.equal(plan.preservedRows,1);assert.equal(plan.missingRows.length,48);assert.ok(!plan.missingRows.some(row=>row.id===edited.id));
    assert.throws(()=>planSatModuleImport(rows,[{...edited,unit_id:'different'}]),/moved/);
    assert.throws(()=>planSatModuleImport(rows.map((row,index)=>index?row:{...row,question:'changed'})),/reviewed/);
});
test('Native import validates every parent before any insert and preserves existing corrected rows',async()=>{
    const tables={...satModuleParents(),prep_questions:[{...buildSatModuleRows()[0],answer:'Admin correction'}]},writes=[];
    const db={from(table){return{select(){return{in(field,ids){return{async abortSignal(){return{data:tables[table].filter(row=>ids.includes(row.id)),error:null};}};}};},upsert(rows,options){writes.push({table,options});const existing=new Set(tables[table].map(row=>row.id));const inserted=rows.filter(row=>!existing.has(row.id));tables[table].push(...inserted);return{select:async()=>({data:inserted.map(({id})=>({id})),error:null})};}};}};
    const report=await applySatModuleImport(db);assert.equal(report.inserted,48);assert.equal(tables.prep_questions[0].answer,'Admin correction');assert.equal(writes[0].options.ignoreDuplicates,true);
    assert.equal((await inspectSatModuleImport(db)).missingRows.length,0);
    tables.prep_units[0].subject_id='moved';const count=writes.length;await assert.rejects(()=>applySatModuleImport(db),/missing or moved/);assert.equal(writes.length,count);
});
test('Question tables preserve exact original values and fall back to text for malformed structures',()=>{
    const item=reading.find(item=>item.id.endsWith('r05')),blocks=satPromptBlocks(item.prompt),table=blocks.find(block=>block.type==='table');
    assert.deepEqual(table.headers,['Garden','Native plant species','Bird species']);assert.deepEqual(table.rows[0],['East','6','12']);assert.equal(table.rows.length,3);
    assert.equal(satPromptBlocks('| A | B |\n| --- | --- |\n| 1 | 2 | 3 |').some(block=>block.type==='table'),false);
});

test('Calculator dragging and keyboard movement remain inside the viewport after resize',()=>{
    const size={width:570,height:690},viewport={width:1440,height:1000};
    assert.deepEqual(clampCalculatorPosition({x:-400,y:5000},size,viewport),{x:8,y:302});
    assert.deepEqual(clampCalculatorPosition({x:5000,y:-400},size,viewport),{x:862,y:8});
    assert.deepEqual(defaultCalculatorPosition(size,viewport),{x:846,y:155});
    assert.deepEqual(clampCalculatorPosition({x:846,y:155},{width:374,height:634},{width:390,height:650}),{x:8,y:8});
    assert.deepEqual(clampCalculatorPosition({x:NaN,y:Infinity},size,viewport),{x:862,y:8});
    assert.deepEqual(clampCalculatorPosition({x:50,y:50},{width:700,height:900},{width:320,height:390}),{x:8,y:8});
});


test('Eliminating a choice clears its selected answer and restores only valid saved annotations',()=>{
    const question=math.find(item=>item.format==='choice'),attempt=createSatAttempt(math,'study',100);
    attempt.answers[question.id]='A';
    const excluded=toggleSatElimination(attempt,question,'A');
    assert.equal(excluded.answers[question.id],undefined);assert.deepEqual(excluded.eliminated[question.id],['A']);
    assert.equal(attempt.answers[question.id],'A');
    const restoredChoice=toggleSatElimination(excluded,question,'A');
    assert.deepEqual(restoredChoice.eliminated[question.id],[]);assert.equal(restoredChoice.answers[question.id],undefined);
    assert.equal(toggleSatElimination({...attempt,status:'complete'},question,'B').status,'complete');
    assert.equal(toggleSatElimination(attempt,question,'Z'),attempt);
    const saved=JSON.stringify({...excluded,answers:{[question.id]:'A'},notes:{[question.id]:'My method'},eliminated:{[question.id]:['A','A','Z',null]}});
    const recovered=restoreSatAttempt(saved,math,200);assert.deepEqual(recovered.eliminated[question.id],['A']);assert.equal(recovered.answers[question.id],undefined);assert.equal(recovered.notes[question.id],'My method');
    const old=JSON.stringify({...attempt,eliminated:undefined,notes:undefined});assert.ok(restoreSatAttempt(old,math,200));
});
test('Reading split retains the complete stimulus, including tables and question instructions',()=>{
    for(const question of reading){const parts=satReadingParts(question.prompt);assert.equal((parts.passage+(parts.passage?' ':'')+parts.question).replace(/\s+/g,' ').trim(),question.prompt.replace(/\s+/g,' ').trim());}
    assert.equal(satReadingParts(reading.find(item=>item.id.endsWith('r05')).prompt).passage.includes('| North | 1 | 4 |'),true);
    assert.equal(satReadingParts('Which sentence is correct?').passage,'');
});
