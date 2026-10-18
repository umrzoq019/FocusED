import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import * as officialPapers from '../app/lib/official-papers.mjs';
import * as prepNavigation from '../app/lib/prep-navigation.mjs';
import {officialPaperCatalog} from '../content/official-paper-catalog.mjs';
const require=createRequire(import.meta.url),swc=require('next/dist/build/swc');await swc.loadBindings();
const source=readFileSync('app/exam-prep/[type]/page.js','utf8')+'\nexport { PracticeQuestions, COPY };';
const {code}=await swc.transform(source,{filename:'page.js',jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});
const same=(a,b)=>a&&b&&a.length===b.length&&a.every((value,index)=>Object.is(value,b[index]));
const flush=async()=>{for(let i=0;i<8;i++)await new Promise(done=>setTimeout(done,0));};
const questions=[{id:'q-1',question:'Solve 2x = 6.',answer:'Divide by 2, so x = 3.'},{id:'q-2',question:'Find the area of a 3 by 4 rectangle.',answer:'Multiply 3 × 4 to get 12.'}];
const text=node=>node==null?'':Array.isArray(node)?node.map(text).join(''):typeof node==='object'?text(node.props?.children):String(node);
function nodes(node){if(node==null||typeof node!=='object')return [];if(Array.isArray(node))return node.flatMap(nodes);return [node,...nodes(node.props?.children)];}
function harness({actor='owner-a',unitId='unit-a',storage=new Map(),failStorage=false,language='en'}={}){
 let props={questions:structuredClone(questions),unitId,actor,active:true},tree,index=0,scheduled=false,dead=false;
 const hooks=[],effects=[],writes=[],snapshots=[],reads=[];
 const schedule=()=>{if(!dead&&!scheduled){scheduled=true;queueMicrotask(()=>{scheduled=false;render();});}};
 const react={
  useState:initial=>{const at=index++;if(!hooks[at])hooks[at]={value:initial};return[hooks[at].value,next=>{const result=typeof next==='function'?next(hooks[at].value):next;if(!Object.is(result,hooks[at].value)){hooks[at].value=result;schedule();}}];},
  useRef:initial=>{const at=index++;return hooks[at]??={current:initial};},
  useEffect:(fn,deps)=>{const at=index++;if(!hooks[at]||!same(hooks[at].deps,deps)){const old=hooks[at];hooks[at]={deps};effects.push(()=>{old?.cleanup?.();hooks[at].cleanup=fn();});}},
 };
 const jsx=(type,props)=>({type,props:type==='study-math'?{...props,children:props.text}:props});
 const module={exports:{}};
 vm.runInNewContext(code,{module,exports:module.exports,localStorage:{getItem:key=>{reads.push(key);if(failStorage)throw Error('blocked');return storage.get(key)||null;},setItem:(key,value)=>{if(failStorage)throw Error('blocked');writes.push(key);storage.set(key,value);}},require:name=>name==='react'?react:name==='react/jsx-runtime'?{jsx,jsxs:jsx}:name.endsWith('.module.css')?{default:{}}:name.startsWith('next/')?{}:name.includes('contexts/')||name.includes('use-prep-unit')?{}:name.endsWith('/StudyMath')?{__esModule:true,default:'study-math'}:name.includes('/components/')?{__esModule:true,default:'component',ProductIcon:'icon'}:name.includes('official-paper-catalog')?{officialPaperCatalog}:name.includes('official-papers.mjs')?officialPapers:name.includes('prep-navigation.mjs')?prepNavigation:require(name)});
 function render(){if(dead)return;index=0;tree=module.exports.PracticeQuestions({...props,copy:module.exports.COPY[language],onStudy(){}});snapshots.push(tree);for(const effect of effects.splice(0))effect();}
 render();
 const find=(kind,predicate)=>nodes(tree).find(node=>node.type===kind&&predicate(node));
 return{storage,writes,reads,snapshots,get tree(){return tree;},get allText(){return text(tree);},button(label){const found=find('button',node=>text(node)===label);assert.ok(found,'Missing button '+label);return found;},answer(){return find('textarea',()=>true);},click(label){this.button(label).props.onClick();},fill(value){this.answer().props.onChange({target:{value}});},update(next){props={...props,...next};render();},get reviewed(){return find('progress',()=>true)?.props.value;},destroy(){dead=true;for(const hook of hooks)hook?.cleanup?.();}};
}
const results=[];
async function test(name,action){await action();results.push({name,passed:true});console.log('PASS '+name);}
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
console.log(`${results.length} controlled practice workspace checks passed.`);
