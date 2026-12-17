import * as examBlueprints from '../content/exam-blueprints.mjs';
import * as practiceRecall from '../app/lib/practice-recall.mjs';
import * as studyMaterials from '../app/lib/study-materials.mjs';
import './test-preparation-practice-tools.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import * as navigation from '../app/lib/prep-navigation.mjs';
import * as prepCatalog from '../app/lib/prep-catalog.mjs';
import * as practiceBank from '../app/lib/practice-bank.mjs';
import * as studySession from '../app/lib/study-session.mjs';
import * as studyAssessment from '../app/lib/study-assessment-link.mjs';
import * as pseudocodeBlock from '../app/lib/pseudocode-block.mjs';
import * as papers from '../app/lib/official-papers.mjs';
import {officialPaperCatalog} from '../content/official-paper-catalog.mjs';
import * as subjectAccessLib from '../app/lib/subject-access.mjs';
const require=createRequire(import.meta.url),swc=require('next/dist/build/swc');await swc.loadBindings();
const {code}=await swc.transform(readFileSync('app/exam-prep/[type]/PreparationWorkspace.js','utf8'),{filename:'PreparationWorkspace.js',jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});
const compile=async file=>(await swc.transform(readFileSync(file,'utf8'),{filename:file,jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}})).code;
const wrapperCode=await compile('app/exam-prep/[type]/page.js'),observerCode=await compile('app/exam-prep/[type]/PrepLocationSync.js');
const text=node=>node==null?'':Array.isArray(node)?node.map(text).join(''):typeof node==='object'?text(node.props?.children):String(node);
const nodes=node=>node==null||typeof node!=='object'?[]:Array.isArray(node)?node.flatMap(nodes):[node,...nodes(node.props?.children)];
const same=(a,b)=>a&&b&&a.length===b.length&&a.every((v,i)=>Object.is(v,b[i]));
const flush=async()=>{for(let i=0;i<8;i++)await new Promise(done=>setTimeout(done,0));};
function harness({search='',type='sat',actor='guest',ready=true,queryReady=true}={}){
 let current={search,type,actor,ready,queryReady},tree,index=0,scheduled=false,dead=false,observedQuery,retries=0;const hooks=[],effects=[],writes=[];
 const data={prepSubjects:[{id:'math',examType:'SAT',name:'SAT Maths'},{id:'english',examType:'SAT',name:'SAT English'},{id:'ap-math',examType:'AP',name:'AP Maths'}],prepUnits:[{id:'algebra',subjectId:'math',name:'Algebra',ord:1},{id:'advanced',subjectId:'math',name:'Advanced Maths',ord:2},{id:'reading',subjectId:'english',name:'Reading',ord:1},{id:'limits',subjectId:'ap-math',name:'Limits',ord:1}],dataErrors:[],refreshData:()=>{retries++;}};
 const schedule=()=>{if(!dead&&!scheduled){scheduled=true;queueMicrotask(()=>{scheduled=false;render();});}};
 const react={useState(initial){const i=index++;if(!hooks[i])hooks[i]={value:initial};return[hooks[i].value,next=>{const v=typeof next==='function'?next(hooks[i].value):next;if(!Object.is(v,hooks[i].value)){hooks[i].value=v;schedule();}}];},useRef(initial){const i=index++;return hooks[i]??={current:initial};},useEffect(fn,deps){const i=index++;if(!hooks[i]||!same(hooks[i].deps,deps)){const old=hooks[i];hooks[i]={deps};effects.push(()=>{old?.cleanup?.();hooks[i].cleanup=fn();});}}};
 const location={pathname:'/exam-prep/'+type,search:search?'?'+search:''};
 const window={location,history:{replaceState(_state,_title,url){writes.push(url);const parsed=new URL(url,'http://localhost');location.pathname=parsed.pathname;location.search=parsed.search;current.search=parsed.search.slice(1);schedule();}}};
 const jsx=(type,props,key)=>({type,props,key}),module={exports:{}};
 vm.runInNewContext(code,{module,exports:module.exports,window,require:name=>name.endsWith('practice-recall.mjs')?practiceRecall:name.endsWith('study-materials.mjs')?studyMaterials:name==='next/dynamic'?{__esModule:true,default:loader=>loader.toString().includes('LessonReader')?'lesson-reader':'study-math'}:name==='react'?react:name==='react/jsx-runtime'?{jsx,jsxs:jsx}:name==='next/navigation'?{useParams:()=>({type:current.type}),useSearchParams:()=>new URLSearchParams(current.search)}:name==='next/link'?{__esModule:true,default:'link'}:name.includes('DataContext')?{useData:()=>({...data,dataReady:current.ready,loading:!current.ready})}:name.includes('AuthContext')?{useAuth:()=>({user:current.actor==='guest'?null:{id:current.actor}})}:name.includes('LanguageContext')?{useLanguage:()=>({language:'en'})}:name.includes('use-prep-unit')?{usePrepUnit:()=>({materials:[],questions:[],flashcards:[],flashcardsRequireSignIn:current.actor==='guest',loading:false,error:''})}:name.endsWith('/PrepLocationSync')?{__esModule:true,default:'prep-location-sync'}:name.includes('/components/')?{__esModule:true,default:'component',ProductIcon:'icon'}:name.endsWith('subject-access.mjs')?subjectAccessLib:name.endsWith('/SubjectAccessNotice')?{__esModule:true,default:'subject-access-notice'}:name.endsWith('/ExamBlueprint')?{__esModule:true,default:()=>null,UnitWeight:()=>null}:name.includes('exam-blueprints')?examBlueprints:name.includes('official-paper-catalog')?{officialPaperCatalog}:name.includes('official-papers.mjs')?papers:name.includes('study-session.mjs')?studySession:name.includes('study-assessment-link.mjs')?studyAssessment:name.endsWith('pseudocode-block.mjs')?pseudocodeBlock:name.includes('prep-navigation.mjs')?navigation:name.endsWith('practice-bank.mjs')?practiceBank:name.endsWith('prep-catalog.mjs')?prepCatalog:name.endsWith('.css')?{__esModule:true,default:{}}:(()=>{throw Error(name)})()});
 function render(){if(dead)return;index=0;tree=module.exports.default();const key=current.type+'?'+current.search;if(current.queryReady&&observedQuery!==key){observedQuery=key;nodes(tree).find(node=>node.type==='prep-location-sync')?.props.onChange({type:current.type,search:current.search});}for(const effect of effects.splice(0))effect();}render();
 return{writes,get tree(){return tree;},get title(){return text(nodes(tree).find(row=>row.type==='h1'));},get location(){return location.pathname+location.search;},get retries(){return retries;},setData(next){Object.assign(data,next);render();},click(label){const b=nodes(tree).find(row=>row.type==='button'&&text(row)===label);assert.ok(b,label);b.props.onClick();},selectUnit(value){const select=nodes(tree).find(row=>row.type==='select');assert.ok(select);select.props.onChange({target:{value}});},update(next){current={...current,...next};location.pathname='/exam-prep/'+current.type;location.search=current.search?'?'+current.search:'';render();},destroy(){dead=true;for(const row of hooks)row?.cleanup?.();}};
}

test('A partially hydrated catalog shows loading, then subjects or a true empty state',async()=>{
 const h=harness({type:'igcse',ready:false});try{
  await flush();assert.match(text(h.tree),/Loading preparation content/);assert.doesNotMatch(text(h.tree),/No subjects are available yet/);
  h.setData({prepSubjects:[{id:'cambridge',examType:'IGCSE',name:'Cambridge'}]});assert.match(text(h.tree),/Loading preparation content/);assert.doesNotMatch(text(h.tree),/No subjects are available yet/);
  h.setData({prepUnits:[{id:'u',subjectId:'cambridge',name:'Topic'}]});h.update({ready:true});await flush();assert.match(text(h.tree),/Cambridge/);assert.doesNotMatch(text(h.tree),/No subjects are available yet/);
  h.setData({prepSubjects:[],prepUnits:[]});await flush();assert.match(text(h.tree),/No subjects are available yet/);
 }finally{h.destroy();}
});
test('A failed catalog read shows an error and retry without reporting an empty catalog',async()=>{
 const h=harness({type:'igcse'});try{
  h.setData({dataErrors:[{table:'prep_units',message:'network'}]});await flush();assert.match(text(h.tree),/Subjects could not be loaded/);assert.doesNotMatch(text(h.tree),/No subjects are available yet/);
  assert.ok(nodes(h.tree).some(node=>node.props?.role==='alert'));h.click('Try again');assert.equal(h.retries,1);
  h.update({ready:false});assert.match(text(h.tree),/Loading preparation content/);assert.doesNotMatch(text(h.tree),/Subjects could not be loaded/);
  h.setData({dataErrors:[],prepSubjects:[],prepUnits:[]});h.update({ready:true});await flush();assert.match(text(h.tree),/No subjects are available yet/);
 }finally{h.destroy();}
});
test('An open lesson remains mounted during catalog refresh, preserving study state',async()=>{
 const h=harness({search:'subject=math&unit=algebra&view=study'});try{
  await flush();const lesson=()=>nodes(h.tree).find(row=>typeof row.type==='function'&&row.type.name==='StudyMaterials');assert.ok(lesson());
  h.update({ready:false});assert.ok(lesson());assert.ok(nodes(h.tree).some(node=>node.props?.hidden===true&&nodes(node).includes(lesson())));
  h.update({ready:true});await flush();assert.ok(lesson());assert.equal(lesson().props.unitId,'algebra');
 }finally{h.destroy();}
});
test('A saved practice destination waits for native metadata and restores its exact subject/topic/mode',async()=>{
 const search='subject=math&unit=advanced&view=practice',h=harness({search,ready:false});try{await flush();assert.equal(h.writes.length,0);h.update({ready:true});await flush();assert.equal(h.title,'Advanced Maths');assert.equal(h.location,'/exam-prep/sat?'+search);assert.equal(h.writes.length,0);}finally{h.destroy();}
});

test('SAT practice tools remain available above a selected topic and through catalog refresh', async()=>{
 const h=harness({search:'subject=math&unit=algebra&view=study'});
 const tools=()=>nodes(h.tree).find(node=>node.props?.examType==='sat'&&node.props?.actor==='guest');
 try{await flush();assert.ok(tools());assert.equal(h.title,'Algebra');
  assert.ok(!nodes(h.tree).some(node=>node.props?.hidden===true&&nodes(node).includes(tools())));
  h.update({ready:false});assert.ok(tools());assert.ok(!nodes(h.tree).some(node=>node.props?.hidden===true&&nodes(node).includes(tools())));
  h.update({ready:true});await flush();assert.equal(h.location,'/exam-prep/sat?subject=math&unit=algebra&view=study');
 }finally{h.destroy();}
});

test('Listening deep links target one qualification-level lab and actor changes remount private attempts', async()=>{
 const unit='focused-international-v1-unit-ielts-academic-listening-listening-evidence';
 const h=harness({type:'ielts',search:`subject=listening&unit=${unit}&view=practice`,actor:'owner-a'});
 const tools=()=>nodes(h.tree).filter(node=>node.props?.examType==='ielts');
 try{h.setData({prepSubjects:[{id:'listening',examType:'IELTS',name:'Listening'}],prepUnits:[{id:unit,subjectId:'listening',name:'Listening evidence',ord:1}]});await flush();
  assert.equal(tools().length,1);assert.equal(tools()[0].props.autoOpenListening,true);assert.equal(tools()[0].key,'ielts:owner-a');
  h.update({actor:'owner-b'});await flush();assert.equal(tools()[0].props.actor,'owner-b');assert.equal(tools()[0].key,'ielts:owner-b');
  h.update({type:'ap',search:''});await flush();assert.equal(tools().length,0);
 }finally{h.destroy();}
});
test('Known preparation shells are generated without per-request inputs and unknown paths keep dynamic fallback',()=>{
 const module={exports:{}};
 vm.runInNewContext(wrapperCode,{module,exports:module.exports,require:name=>name.endsWith('practice-recall.mjs')?practiceRecall:name.endsWith('study-materials.mjs')?studyMaterials:name==='react/jsx-runtime'?{jsx:(type,props)=>({type,props})}:name.endsWith('/PreparationWorkspace')?{__esModule:true,default:'preparation-workspace'}:name.endsWith('/prep-navigation.mjs')?navigation:(()=>{throw Error(name)})()});
 assert.deepEqual(Array.from(module.exports.generateStaticParams(),row=>row.type),Object.keys(navigation.PREP_EXAM_TYPES));
 assert.equal(module.exports.dynamicParams,undefined);
 assert.equal(module.exports.default().type,'preparation-workspace');
});
test('A suspended query reader leaves the public heading and catalog shell visible in server HTML',()=>{
 const React=require('react'),{renderToString}=require('react-dom/server'),observer={exports:{}};
 const runtime=require('react/jsx-runtime'),pending=new Promise(()=>{});
 vm.runInNewContext(observerCode,{module:observer,exports:observer.exports,require:name=>name.endsWith('practice-recall.mjs')?practiceRecall:name.endsWith('study-materials.mjs')?studyMaterials:name==='react'?React:name==='react/jsx-runtime'?runtime:name==='next/navigation'?{useParams:()=>({type:'sat'}),useSearchParams:()=>{throw pending;}}:(()=>{throw Error(name)})()});
 const module={exports:{}};
 vm.runInNewContext(code,{module,exports:module.exports,require:name=>name.endsWith('practice-recall.mjs')?practiceRecall:name.endsWith('study-materials.mjs')?studyMaterials:name==='react'?React:name==='react/jsx-runtime'?runtime:name==='next/navigation'?{useParams:()=>({type:'sat'})}:name==='next/dynamic'?{__esModule:true,default:()=> 'deferred-study'}:name==='next/link'?{__esModule:true,default:({children,...props})=>React.createElement('a',props,children)}:name.endsWith('/PrepLocationSync')?{__esModule:true,default:observer.exports.default}:name.includes('DataContext')?{useData:()=>({prepSubjects:[],prepUnits:[],loading:true,dataReady:false})}:name.includes('AuthContext')?{useAuth:()=>({user:null})}:name.includes('LanguageContext')?{useLanguage:()=>({language:'en'})}:name.includes('use-prep-unit')?{usePrepUnit:()=>({materials:[],questions:[],flashcards:[],loading:false,error:'',flashcardsRequireSignIn:true})}:name.includes('/components/')?{__esModule:true,default:({children})=>React.createElement('section',null,children),ProductIcon:()=>null}:name.endsWith('subject-access.mjs')?subjectAccessLib:name.endsWith('/SubjectAccessNotice')?{__esModule:true,default:'subject-access-notice'}:name.endsWith('/ExamBlueprint')?{__esModule:true,default:()=>null,UnitWeight:()=>null}:name.includes('exam-blueprints')?examBlueprints:name.includes('official-paper-catalog')?{officialPaperCatalog}:name.includes('official-papers.mjs')?papers:name.includes('study-session.mjs')?studySession:name.includes('study-assessment-link.mjs')?studyAssessment:name.endsWith('pseudocode-block.mjs')?pseudocodeBlock:name.includes('prep-navigation.mjs')?navigation:name.endsWith('practice-bank.mjs')?practiceBank:name.endsWith('prep-catalog.mjs')?prepCatalog:name.endsWith('.css')?{__esModule:true,default:{}}:(()=>{throw Error(name)})()});
 const html=renderToString(React.createElement(module.exports.default));
 assert.match(html,/<h1>Choose your subject<\/h1>/);
 assert.match(html,/SAT.*Preparation/);
 assert.match(html,/Loading preparation content/);
 assert.match(html,/All exam preparation/);
});
test('The isolated query observer follows qualification and query history without redundant updates',()=>{
 let type='sat',search='subject=math&unit=advanced&view=practice',previous;
 const module={exports:{}},changes=[],onChange=value=>changes.push({...value});
 vm.runInNewContext(observerCode,{module,exports:module.exports,require:name=>name.endsWith('practice-recall.mjs')?practiceRecall:name.endsWith('study-materials.mjs')?studyMaterials:name==='react'?{Suspense:'suspense',useEffect:(effect,next)=>{if(!same(previous,next)){previous=next;effect();}}}:name==='react/jsx-runtime'?{jsx:(type,props)=>({type,props})}:name==='next/navigation'?{useParams:()=>({type}),useSearchParams:()=>new URLSearchParams(search)}:(()=>{throw Error(name)})()});
 const render=()=>{const boundary=module.exports.default({onChange});assert.equal(boundary.type,'suspense');assert.equal(boundary.props.fallback,null);boundary.props.children.type(boundary.props.children.props);};
 render();render();search='subject=math&unit=algebra&view=study';render();search='subject=math&unit=advanced&view=practice';render();type='ap';search='subject=ap-math&unit=limits&view=study';render();
 assert.deepEqual(changes,[{type:'sat',search:'subject=math&unit=advanced&view=practice'},{type:'sat',search:'subject=math&unit=algebra&view=study'},{type:'sat',search:'subject=math&unit=advanced&view=practice'},{type:'ap',search:'subject=ap-math&unit=limits&view=study'}]);
});
test('A cached shell never replaces a deep link before its query observer is ready',async()=>{
 const search='subject=math&unit=advanced&view=practice',h=harness({search,queryReady:false});
 try{await flush();assert.equal(h.title,'Choose your subject');assert.equal(h.writes.length,0);assert.equal(h.location,'/exam-prep/sat?'+search);h.update({queryReady:true});await flush();assert.equal(h.title,'Advanced Maths');assert.equal(h.writes.length,0);assert.equal(h.location,'/exam-prep/sat?'+search);}finally{h.destroy();}
});

test('A fast catalog cannot accept a subject click before pending query restoration is applied',async()=>{
 const h=harness({queryReady:false});
 const subject=()=>nodes(h.tree).find(node=>node.type==='button'&&nodes(node).some(child=>child.type==='h2'&&text(child)==='SAT Maths'));
 try{await flush();assert.equal(subject().props.disabled,true);assert.equal(h.writes.length,0);
  h.update({queryReady:true});await flush();assert.equal(subject().props.disabled,false);
  subject().props.onClick();await flush();assert.equal(h.title,'SAT Maths');assert.equal(h.location,'/exam-prep/sat?subject=math&view=study');
 }finally{h.destroy();}
});
test('Own tab URL writes preserve selection, and external navigation never writes the previous topic into its destination',async()=>{
 const h=harness({search:'subject=math&unit=algebra&view=study'});try{await flush();h.click('Practice');await flush();assert.equal(h.title,'Algebra');assert.equal(h.location,'/exam-prep/sat?subject=math&unit=algebra&view=practice');const before=h.writes.length;h.update({search:'subject=english&unit=reading&view=study'});await flush();assert.equal(h.title,'Reading');assert.equal(h.writes.length,before);assert.equal(h.location,'/exam-prep/sat?subject=english&unit=reading&view=study');}finally{h.destroy();}
});
test('An actor and qualification change cannot canonicalize stale subject state into the new route',async()=>{
 const h=harness({search:'subject=math&unit=algebra&view=practice',actor:'first'});try{await flush();const before=h.writes.length;h.update({actor:'second',type:'ap',search:'subject=ap-math&unit=limits&view=study'});await flush();assert.equal(h.title,'Limits');assert.equal(h.writes.length,before);assert.equal(h.location,'/exam-prep/ap?subject=ap-math&unit=limits&view=study');}finally{h.destroy();}
});
test('A qualification-only navigation cannot write the previous topic while the new query observer is pending',async()=>{
 const h=harness({search:'subject=math&unit=algebra&view=practice',actor:'same-account'});
 try{await flush();const before=h.writes.length;h.update({type:'ap',search:'subject=ap-math&unit=limits&view=study',queryReady:false});await flush();assert.equal(h.writes.length,before);assert.equal(h.location,'/exam-prep/ap?subject=ap-math&unit=limits&view=study');h.update({queryReady:true});await flush();assert.equal(h.title,'Limits');assert.equal(h.writes.length,before);}finally{h.destroy();}
});
test('A forged topic cannot cross subject boundaries and safely returns to its real unit chooser',async()=>{
 const h=harness({search:'subject=math&unit=reading&view=practice'});try{await flush();assert.equal(h.title,'SAT Maths');assert.equal(h.location,'/exam-prep/sat?subject=math&view=study');assert.match(text(h.tree),/saved topic is unavailable/);}finally{h.destroy();}
});
test('The unit switcher uses the selected subject only and opens the next unit in study mode',async()=>{
 const h=harness({search:'subject=math&unit=algebra&view=practice'});try{await flush();
  const options=nodes(h.tree).filter(row=>row.type==='option').map(row=>row.props.value);assert.deepEqual(options,['algebra','advanced']);
  h.selectUnit('reading');await flush();assert.equal(h.title,'Algebra');assert.equal(h.location,'/exam-prep/sat?subject=math&unit=algebra&view=practice');
  h.selectUnit('advanced');await flush();assert.equal(h.title,'Advanced Maths');assert.equal(h.location,'/exam-prep/sat?subject=math&unit=advanced&view=study');
 }finally{h.destroy();}
});
test('Study stays mounted with a stable unit key while the learner switches to practice and back',async()=>{
 const h=harness({search:'subject=math&unit=algebra&view=study'});try{await flush();
  const lesson=()=>nodes(h.tree).find(row=>typeof row.type==='function'&&row.type.name==='StudyMaterials');
  const key=lesson().props.unitId;assert.equal(lesson().props.active,true);
  h.click('Practice');await flush();assert.ok(lesson());assert.equal(lesson().props.unitId,key);assert.equal(lesson().props.active,false);
  h.click('Study');await flush();assert.equal(lesson().props.unitId,key);assert.equal(lesson().props.active,true);
 }finally{h.destroy();}
});

test('A topic-row practice action opens that exact unit and adds its current breadcrumb',async()=>{
 const h=harness({search:'subject=math&view=study'});try{
  await flush();const action=nodes(h.tree).find(node=>node.type==='button'&&node.props['aria-label']==='Practice: Advanced Maths');assert.ok(action);action.props.onClick();await flush();
  assert.equal(h.title,'Advanced Maths');assert.equal(h.location,'/exam-prep/sat?subject=math&unit=advanced&view=practice');
  const breadcrumb=nodes(h.tree).find(node=>node.type==='nav'&&node.props['aria-label']==='Preparation');
  assert.ok(nodes(breadcrumb).some(node=>node.props['aria-current']==='page'&&text(node)==='Advanced Maths'));
 }finally{h.destroy();}
});
