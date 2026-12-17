import * as examBlueprints from '../content/exam-blueprints.mjs';
import * as practiceRecall from '../app/lib/practice-recall.mjs';
import * as studyMaterials from '../app/lib/study-materials.mjs';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import * as officialPapers from '../app/lib/official-papers.mjs';
import * as prepNavigation from '../app/lib/prep-navigation.mjs';
import * as prepCatalog from '../app/lib/prep-catalog.mjs';
import * as practiceBank from '../app/lib/practice-bank.mjs';
import * as studySession from '../app/lib/study-session.mjs';
import * as studyAssessment from '../app/lib/study-assessment-link.mjs';
import * as pseudocodeBlock from '../app/lib/pseudocode-block.mjs';
import * as subjectAccessLib from '../app/lib/subject-access.mjs';
import {officialPaperCatalog} from '../content/official-paper-catalog.mjs';
const require=createRequire(import.meta.url),swc=require('next/dist/build/swc');await swc.loadBindings();
const source=readFileSync('app/exam-prep/[type]/PreparationWorkspace.js','utf8')+'\nexport { PracticeQuestions, COPY };';
const {code}=await swc.transform(source,{filename:'page.js',jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});
const same=(a,b)=>a&&b&&a.length===b.length&&a.every((value,index)=>Object.is(value,b[index]));
const flush=async()=>{for(let i=0;i<8;i++)await new Promise(done=>setTimeout(done,0));};
const questions=[{id:'q-1',question:'Solve 2x = 6.',answer:'Divide by 2, so x = 3.'},{id:'q-2',question:'Find the area of a 3 by 4 rectangle.',answer:'Multiply 3 × 4 to get 12.'}];
const text=node=>node==null?'':Array.isArray(node)?node.map(text).join(''):typeof node==='object'?text(node.props?.children):String(node);
function nodes(node){if(node==null||typeof node!=='object')return [];if(Array.isArray(node))return node.flatMap(nodes);return [node,...nodes(node.props?.children)];}
function harness({actor='owner-a',unitId='unit-a',storage=new Map(),failStorage=false,language='en'}={}){
 let props={questions:structuredClone(questions),unitId,actor,active:true},tree,index=0,scheduled=false,dead=false;
 const hooks=[],effects=[],writes=[],snapshots=[],reads=[];let revisionComputations=0;
 const schedule=()=>{if(!dead&&!scheduled){scheduled=true;queueMicrotask(()=>{scheduled=false;render();});}};
 const react={
  useState:initial=>{const at=index++;if(!hooks[at])hooks[at]={value:initial};return[hooks[at].value,next=>{const result=typeof next==='function'?next(hooks[at].value):next;if(!Object.is(result,hooks[at].value)){hooks[at].value=result;schedule();}}];},
  useRef:initial=>{const at=index++;return hooks[at]??={current:initial};},
  useMemo:(fn,deps)=>{const at=index++;if(!hooks[at]||!same(hooks[at].deps,deps))hooks[at]={value:fn(),deps};return hooks[at].value;},
  useEffect:(fn,deps)=>{const at=index++;if(!hooks[at]||!same(hooks[at].deps,deps)){const old=hooks[at];hooks[at]={deps};effects.push(()=>{old?.cleanup?.();hooks[at].cleanup=fn();});}},
 };
 const jsx=(type,props)=>({type,props:type==='study-math'?{...props,children:props.text}:props});
 const module={exports:{}};
 vm.runInNewContext(code,{module,exports:module.exports,localStorage:{getItem:key=>{reads.push(key);if(failStorage)throw Error('blocked');return storage.get(key)||null;},setItem:(key,value)=>{if(failStorage)throw Error('blocked');writes.push(key);storage.set(key,value);}},require:name=>name.endsWith('practice-recall.mjs')?practiceRecall:name.endsWith('study-materials.mjs')?studyMaterials:name==='next/dynamic'?{__esModule:true,default:loader=>loader.toString().includes('LessonReader')?'lesson-reader':'study-math'}:name==='react'?react:name==='react/jsx-runtime'?{jsx,jsxs:jsx}:name.endsWith('.module.css')?{default:{}}:name.startsWith('next/')?{}:name.includes('contexts/')||name.includes('use-prep-unit')?{}:name.endsWith('/StudyMath')?{__esModule:true,default:'study-math'}:name.endsWith('/PrepLocationSync')?{__esModule:true,default:'prep-location-sync'}:name.includes('/components/')?{__esModule:true,default:'component',ProductIcon:'icon'}:name.endsWith('/ExamBlueprint')?{__esModule:true,default:()=>null,UnitWeight:()=>null}:name.endsWith('subject-access.mjs')?subjectAccessLib:name.endsWith('/SubjectAccessNotice')?{__esModule:true,default:'subject-access-notice'}:name.includes('exam-blueprints')?examBlueprints:name.includes('official-paper-catalog')?{officialPaperCatalog}:name.includes('official-papers.mjs')?officialPapers:name.includes('study-session.mjs')?studySession:name.includes('study-assessment-link.mjs')?studyAssessment:name.endsWith('pseudocode-block.mjs')?pseudocodeBlock:name.includes('prep-navigation.mjs')?prepNavigation:name.endsWith('practice-bank.mjs')?{bankRevision(rows){revisionComputations++;return practiceBank.bankRevision(rows);}}:name.endsWith('prep-catalog.mjs')?prepCatalog:require(name)});
 function render(){if(dead)return;index=0;tree=module.exports.PracticeQuestions({...props,copy:module.exports.COPY[language],language,onStudy(){}});snapshots.push(tree);for(const effect of effects.splice(0))effect();}
 render();
 const find=(kind,predicate)=>nodes(tree).find(node=>node.type===kind&&predicate(node));
 return{storage,writes,reads,snapshots,get revisionComputations(){return revisionComputations;},get tree(){return tree;},get allText(){return text(tree);},button(label){const found=find('button',node=>text(node)===label);assert.ok(found,'Missing button '+label);return found;},queue(label){const found=find('button',node=>node.props['aria-pressed']!==undefined&&text(node).startsWith(label));assert.ok(found,'Missing queue '+label);return found;},chooseQueue(label){this.queue(label).props.onClick();},answer(){return find('textarea',()=>true);},click(label){this.button(label).props.onClick();},fill(value){this.answer().props.onChange({target:{value}});},update(next){props={...props,...next};render();},get reviewed(){return find('progress',()=>true)?.props.value;},destroy(){dead=true;for(const hook of hooks)hook?.cleanup?.();}};
}
const results=[];
async function test(name,action){await action();results.push({name,passed:true});console.log('PASS '+name);}
await test('Typing and reviewing reuse the bank revision until fresh bank content arrives',async()=>{
 const h=harness();try{
  await flush();assert.equal(h.revisionComputations,1);
  for(let length=1;length<=25;length++){h.fill('x'.repeat(length));await flush();}
  h.click('Compare with solution');await flush();h.click('✓ I understand this');await flush();
  h.click('Next question →');await flush();h.chooseQueue('To review');await flush();
  assert.equal(h.revisionComputations,1,'Answer and navigation state must not re-hash the unit bank');
  h.update({questions:structuredClone(questions)});await flush();
  assert.equal(h.revisionComputations,2,'A fresh cloud array must be checked');
  h.chooseQueue('All questions');await flush();
  assert.equal(h.answer().props.value,'x'.repeat(25),'Unchanged cloud content preserves the saved answer');
  h.update({questions:[{...questions[0],answer:'Updated answer from the administrator'},questions[1]]});await flush();
  assert.equal(h.revisionComputations,3);assert.equal(h.answer().props.value,'');assert.equal(h.reviewed,0);
 }finally{h.destroy();}
});
await test('Bank revisions track IDs, prompt, answer and ordering while ignoring presentation-only fields',async()=>{
 const revision=practiceBank.bankRevision(questions);
 assert.equal(practiceBank.bankRevision(structuredClone(questions)),revision);
 assert.equal(practiceBank.bankRevision(questions.map(row=>({...row,unusedDisplay:'metadata'}))),revision);
 for(const field of ['id','question','answer'])assert.notEqual(practiceBank.bankRevision([{...questions[0],[field]:'Changed value'},questions[1]]),revision);
 assert.notEqual(practiceBank.bankRevision([...questions].reverse()),revision);
 assert.notEqual(practiceBank.bankRevision([...questions,{id:'new',question:'New question',answer:'New worked solution'}]),revision);
});
await test('Typed answers, comparison and explicit self-review preserve bank order and drafts',async()=>{
 const h=harness();try{await flush();assert.equal(h.button('Compare with solution').props.disabled,true);h.fill('x = 3');await flush();assert.equal(h.button('Compare with solution').props.disabled,false);h.click('Compare with solution');await flush();assert.ok(h.allText.includes(questions[0].answer));assert.equal(h.reviewed,0);h.click('✓ I understand this');await flush();assert.equal(h.reviewed,1);h.click('Next question →');await flush();assert.equal(h.answer().props.value,'');assert.ok(h.allText.includes(questions[1].question));h.click('← Previous');await flush();assert.equal(h.answer().props.value,'x = 3');assert.equal(h.reviewed,1);}finally{h.destroy();}
});
await test('Review completion counts self-checks, flags revisits and invalidates changed answers',async()=>{
 const h=harness();try{await flush();h.click('Show solution without an answer');await flush();h.click('✓ I understand this');await flush();h.click('Next question →');await flush();h.fill('Area = 12');await flush();h.click('Compare with solution');await flush();h.click('↻ Revisit this question');await flush();assert.equal(h.reviewed,2);assert.ok(h.allText.includes('You have reviewed this set'));assert.ok(h.allText.includes('Review flagged questions (1)'));h.fill('Area = 12 square units');await flush();assert.equal(h.reviewed,1);assert.ok(!h.allText.includes('You have reviewed this set'));assert.ok(h.allText.includes('rather than an exam score'));}finally{h.destroy();}
});
await test('Signed-in browser drafts resume at the chosen question without sharing another account',async()=>{
 const storage=new Map(),h=harness({storage});await flush();h.fill('Owner A private draft');await flush();h.click('Next question →');await flush();h.destroy();
 const resumed=harness({storage});try{await flush();assert.ok(resumed.allText.includes(questions[1].question));resumed.click('← Previous');await flush();assert.equal(resumed.answer().props.value,'Owner A private draft');}finally{resumed.destroy();}
 const b=harness({storage,actor:'owner-b'});try{await flush();assert.equal(b.answer().props.value,'');assert.ok(!b.allText.includes('Owner A private draft'));}finally{b.destroy();}
});
await test('Actor changes immediately hide previous answers and reject stale event handlers',async()=>{
 const h=harness();try{await flush();h.fill('Only owner A');await flush();const staleFill=h.answer().props.onChange;h.update({actor:'owner-b'});assert.equal(h.answer().props.value,'');await flush();staleFill({target:{value:'Stale response'}});await flush();assert.equal(h.answer().props.value,'');const b=JSON.parse(h.storage.get('focused_practice_v1:owner-b:unit-a'));assert.ok(!JSON.stringify(b).includes('Only owner A'));assert.ok(!JSON.stringify(b).includes('Stale response'));}finally{h.destroy();}
});
await test('Changed cloud questions invalidate obsolete solutions and review flags',async()=>{
 const h=harness();try{await flush();h.fill('old answer');await flush();h.click('Compare with solution');await flush();h.click('✓ I understand this');await flush();h.update({questions:[{...questions[0],answer:'Administrator revised the worked answer.'},questions[1]]});assert.equal(h.answer().props.value,'');assert.equal(h.reviewed,0);await flush();assert.equal(h.answer().props.value,'');assert.equal(h.reviewed,0);h.click('Show solution without an answer');await flush();assert.ok(h.allText.includes('Administrator revised the worked answer.'));assert.ok(!h.allText.includes(questions[0].answer));}finally{h.destroy();}
});
await test('Guests never read or write saved practice and blocked storage retains usable answers',async()=>{
 const storage=new Map(),guest=harness({actor:'guest',storage});try{await flush();guest.fill('Guest draft');await flush();assert.equal(guest.answer().props.value,'Guest draft');assert.equal(storage.size,0);assert.equal(guest.reads.length,0);assert.equal(guest.writes.length,0);assert.ok(guest.allText.includes('Sign in to save practice'));guest.update({active:false});await flush();guest.update({active:true});await flush();assert.equal(guest.answer().props.value,'Guest draft');guest.update({actor:'signed-in-owner'});assert.equal(guest.answer().props.value,'');await flush();assert.equal(guest.answer().props.value,'');assert.ok(!JSON.stringify([...storage.values()]).includes('Guest draft'));}finally{guest.destroy();}
 const blocked=harness({failStorage:true});try{await flush();blocked.fill('Session draft');await flush();blocked.click('Compare with solution');await flush();assert.ok(blocked.allText.includes(questions[0].answer));assert.equal(blocked.answer().props.value,'Session draft');assert.ok(blocked.allText.includes('Browser storage is unavailable.'));}finally{blocked.destroy();}
});
await test('All five interfaces keep answer controls and review status localized',async()=>{
 const labels={en:'Compare with solution',uz:'Yechim bilan solishtirish',ru:'Сравнить с решением',ko:'풀이와 비교',zh:'与解析比较'};
 for(const language of Object.keys(labels)){const h=harness({language});try{await flush();assert.equal(h.button(labels[language]).props.disabled,true);h.fill('My working');await flush();assert.equal(h.button(labels[language]).props.disabled,false);h.click(labels[language]);await flush();assert.ok(h.answer().props['aria-describedby']);assert.ok(h.allText.includes(questions[0].question));assert.ok(h.allText.includes(questions[0].answer));assert.equal(h.reviewed,0);}finally{h.destroy();}}
});
await test('Long passages remain readable paragraphs rather than becoming one oversized heading',async()=>{
 const h=harness(),passage='Original passage:\nA. Evidence comes from the first paragraph.\n\nB. A second paragraph qualifies that claim.\n\nQuestions 1–2: match each claim to its evidence.';
 try{await flush();h.update({questions:[{id:'long-passage',question:passage,answer:'Explained evidence.'}]});await flush();
  const heading=nodes(h.tree).find(node=>node.type==='h2'&&node.props.id==='practice-question-heading');assert.equal(text(heading),'Question 1');
  const body=nodes(h.tree).find(node=>node.type==='div'&&node.props.id==='practice-question-text');assert.ok(body);const paragraphs=nodes(body).filter(node=>node.type==='p');assert.equal(paragraphs.length,3);assert.equal(paragraphs.map(text).join('\n\n'),passage);
 }finally{h.destroy();}
});
await test('Malformed browser state and forged review flags are ignored without breaking practice',async()=>{
 const storage=new Map(),initial=harness({storage});await flush();initial.destroy();const key='focused_practice_v1:owner-a:unit-a',valid=JSON.parse(storage.get(key));
 storage.set(key,JSON.stringify({...valid,index:999,entries:{'q-1':{draft:17,revealed:false,review:'understood'},'q-2':{draft:'kept answer',revealed:true,review:'invented-score'},unrelated:{draft:'secret outside this unit',revealed:true,review:'understood'}}}));
 const h=harness({storage});try{await flush();assert.ok(h.allText.includes(questions[1].question));assert.equal(h.answer().props.value,'kept answer');assert.equal(h.reviewed,0);assert.ok(!h.allText.includes('secret outside this unit'));h.click('← Previous');await flush();assert.equal(h.answer().props.value,'');assert.equal(h.reviewed,0);}finally{h.destroy();}
 storage.set(key,'invalid-json');const malformed=harness({storage});try{await flush();assert.equal(malformed.answer().props.value,'');malformed.fill('Still works');await flush();assert.equal(malformed.answer().props.value,'Still works');}finally{malformed.destroy();}
});
await test('Revisit queues retain original question numbers and skip understood questions without losing drafts',async()=>{
 const h=harness(),third={id:'q-3',question:'A third independent question.',answer:'A third worked method.'};
 try{await flush();h.update({questions:[...questions,third]});await flush();
  h.fill('First draft');await flush();h.click('Compare with solution');await flush();h.click('↻ Revisit this question');await flush();
  h.click('Next question →');await flush();h.click('Show solution without an answer');await flush();h.click('✓ I understand this');await flush();
  h.click('Next question →');await flush();h.fill('Third draft');await flush();h.click('Compare with solution');await flush();h.click('↻ Revisit this question');await flush();
  assert.equal(text(h.queue('Revisit')),'Revisit2');h.chooseQueue('Revisit');await flush();
  assert.equal(h.queue('Revisit').props['aria-pressed'],true);assert.equal(h.answer().props.value,'First draft');
  const numbered=()=>nodes(h.tree).filter(node=>node.type==='button'&&node.props['aria-label']?.startsWith('Question ')).map(node=>node.props['aria-label']);
  assert.deepEqual(numbered(),['Question 1 — Revisit','Question 3 — Revisit']);
  h.click('Next question →');await flush();assert.equal(h.answer().props.value,'Third draft');assert.equal(h.button('Next question →').props.disabled,true);
  h.click('✓ I understand this');await flush();assert.equal(h.answer().props.value,'Third draft');assert.equal(text(h.queue('Revisit')),'Revisit1');
  h.click('Next question →');await flush();assert.equal(h.answer().props.value,'First draft');h.click('✓ I understand this');await flush();assert.equal(h.answer().props.value,'First draft');
  h.chooseQueue('Revisit');await flush();assert.equal(h.answer(),undefined);assert.ok(h.allText.includes('No questions in this queue'));
  h.chooseQueue('All questions');await flush();assert.equal(h.answer().props.value,'First draft');assert.equal(h.reviewed,3);
  h.click('Next question →');await flush();h.click('Next question →');await flush();assert.equal(h.answer().props.value,'Third draft');
 }finally{h.destroy();}
});
await test('To-review queues include drafts and opened solutions until an explicit self-check, and respond to edited answers',async()=>{
 const h=harness();try{await flush();h.fill('A draft is not a review');await flush();h.click('Compare with solution');await flush();
  h.chooseQueue('To review');await flush();assert.equal(text(h.queue('To review')),'To review2');assert.equal(h.answer().props.value,'A draft is not a review');
  h.click('✓ I understand this');await flush();assert.equal(h.answer().props.value,'A draft is not a review');assert.equal(text(h.queue('To review')),'To review1');h.click('Next question →');await flush();assert.ok(h.allText.includes(questions[1].question));
  h.fill('Area draft');await flush();h.click('Compare with solution');await flush();h.click('↻ Revisit this question');await flush();assert.equal(h.answer().props.value,'Area draft');assert.equal(text(h.queue('To review')),'To review0');
  h.chooseQueue('To review');await flush();assert.equal(h.answer(),undefined);
  h.chooseQueue('Revisit');await flush();assert.equal(h.answer().props.value,'Area draft');h.fill('Area revised');await flush();assert.equal(h.answer().props.value,'Area revised');assert.equal(text(h.queue('Revisit')),'Revisit0');
  h.chooseQueue('To review');await flush();assert.equal(h.answer().props.value,'Area revised');assert.equal(h.reviewed,1);
  h.update({questions:[{...questions[0],answer:'A corrected method.'},questions[1]]});await flush();assert.equal(h.queue('All questions').props['aria-pressed'],true);assert.equal(h.answer().props.value,'');assert.equal(h.reviewed,0);
 }finally{h.destroy();}
});
await test('Queue selection resets across accounts and stale queue controls cannot change another actor',async()=>{
 const h=harness();try{await flush();const stale=h.queue('Revisit').props.onClick;h.chooseQueue('Revisit');await flush();assert.equal(h.answer(),undefined);
  h.update({actor:'owner-b'});await flush();assert.equal(h.queue('All questions').props['aria-pressed'],true);assert.equal(h.answer().props.value,'');
  h.chooseQueue('To review');await flush();stale();await flush();assert.equal(h.queue('To review').props['aria-pressed'],true);
 }finally{h.destroy();}
});
await test('All five languages offer localized practice queues with an accessible empty state',async()=>{
 const labels={en:['All questions','Revisit','No questions in this queue'],uz:['Barcha savollar','Takrorlash','Bu ro‘yxatda savol yo‘q'],ru:['Все вопросы','Повторить','В этой подборке нет вопросов'],ko:['모든 문제','다시 보기','이 목록에 문제가 없습니다'],zh:['全部题目','需要复习','此列表中没有题目']};
 for(const [language,[all,revisit,empty]]of Object.entries(labels)){const h=harness({language});try{await flush();h.chooseQueue(revisit);await flush();assert.ok(h.allText.includes(empty));assert.equal(h.answer(),undefined);h.chooseQueue(all);await flush();assert.ok(h.answer());}finally{h.destroy();}}
});
await test('A partial practice review preserves written answers and routes to unreviewed or flagged questions',async()=>{
 const h=harness();try{
  await flush();h.fill('First working');await flush();h.click('Compare with solution');await flush();h.click('↻ Revisit this question');await flush();h.click('Next question →');await flush();h.fill('Second unfinished working');await flush();
  h.click('Review this practice');await flush();
  const panel=nodes(h.tree).find(node=>node.props?.id==='practice-review-summary');assert.ok(panel);assert.equal(h.answer(),undefined);
  assert.match(text(panel),/Written answers2/);assert.match(text(panel),/Not self-reviewed1/);assert.match(text(panel),/Marked revisit1/);assert.match(text(panel),/rather than an exam score/);
  h.click('Review unreviewed questions (1)');await flush();assert.equal(h.answer().props.value,'Second unfinished working');
  h.click('Review this practice');await flush();h.click('Review flagged questions (1)');await flush();assert.equal(h.answer().props.value,'First working');
  h.click('Review this practice');await flush();h.click('Continue practice');await flush();assert.equal(h.answer().props.value,'First working');
 }finally{h.destroy();}
});
await test('Review panels are account-isolated and reject a previous account’s continue callback',async()=>{
 const h=harness();try{
  await flush();h.fill('Private first-account draft');await flush();h.click('Review this practice');await flush();const stale=h.button('Continue practice').props.onClick;
  h.update({actor:'owner-b'});await flush();assert.ok(!h.allText.includes('Your practice review'));assert.equal(h.answer().props.value,'');
  h.click('Review this practice');await flush();stale();await flush();assert.ok(h.allText.includes('Your practice review'));
 }finally{h.destroy();}
});
await test('All five languages can open a localized partial review without inventing correctness',async()=>{
 const labels={en:['Review this practice','Your practice review'],uz:['Mashqni ko‘rib chiqish','Mashqingiz yakuni'],ru:['Обзор этой практики','Обзор вашей практики'],ko:['이번 연습 돌아보기','내 연습 돌아보기'],zh:['查看本次练习','我的练习回顾']};
 for(const [language,[button,title]]of Object.entries(labels)){const h=harness({language});try{await flush();h.click(button);await flush();assert.ok(h.allText.includes(title));assert.equal(h.reviewed,0);}finally{h.destroy();}}
 const summary=studySession.practiceReviewSummary(questions,{'q-1':{draft:' ',revealed:false,review:'understood'},'q-2':{draft:'working',revealed:true,review:'revisit'},foreign:{draft:'outside this unit',revealed:true,review:'understood'}});
 assert.deepEqual(summary,{total:2,drafted:1,understood:0,revisit:1,reviewed:1,unreviewed:1});
});
console.log(`${results.length} controlled practice workspace checks passed.`);
