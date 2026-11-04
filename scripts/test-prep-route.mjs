import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import * as navigation from '../app/lib/prep-navigation.mjs';
import * as papers from '../app/lib/official-papers.mjs';
import * as discovery from '../app/exam-prep/discovery.mjs';
import { discoveryCopy } from '../app/exam-prep/discovery-copy.mjs';
import {officialPaperCatalog} from '../content/official-paper-catalog.mjs';
const require=createRequire(import.meta.url),swc=require('next/dist/build/swc');await swc.loadBindings();
const {code}=await swc.transform(readFileSync('app/exam-prep/[type]/page.js','utf8'),{filename:'page.js',jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});
const text=node=>node==null?'':Array.isArray(node)?node.map(text).join(''):typeof node==='object'?text(node.props?.children):String(node);
const nodes=node=>node==null||typeof node!=='object'?[]:Array.isArray(node)?node.flatMap(nodes):[node,...nodes(node.props?.children)];
const same=(a,b)=>a&&b&&a.length===b.length&&a.every((v,i)=>Object.is(v,b[i]));
const flush=async()=>{for(let i=0;i<8;i++)await new Promise(done=>setTimeout(done,0));};
function harness({search='',type='sat',actor='guest',ready=true}={}){
 let current={search,type,actor,ready},tree,index=0,scheduled=false,dead=false;const hooks=[],effects=[],writes=[];
 const data={prepSubjects:[{id:'math',examType:'SAT',name:'SAT Maths'},{id:'english',examType:'SAT',name:'SAT English'},{id:'ap-math',examType:'AP',name:'AP Maths'}],prepUnits:[{id:'algebra',subjectId:'math',name:'Algebra',ord:1},{id:'advanced',subjectId:'math',name:'Advanced Maths',ord:2},{id:'reading',subjectId:'english',name:'Reading',ord:1},{id:'limits',subjectId:'ap-math',name:'Limits',ord:1}],dataErrors:[]};
 const schedule=()=>{if(!dead&&!scheduled){scheduled=true;queueMicrotask(()=>{scheduled=false;render();});}};
 const react={useState(initial){const i=index++;if(!hooks[i])hooks[i]={value:initial};return[hooks[i].value,next=>{const v=typeof next==='function'?next(hooks[i].value):next;if(!Object.is(v,hooks[i].value)){hooks[i].value=v;schedule();}}];},useRef(initial){const i=index++;return hooks[i]??={current:initial};},useEffect(fn,deps){const i=index++;if(!hooks[i]||!same(hooks[i].deps,deps)){const old=hooks[i];hooks[i]={deps};effects.push(()=>{old?.cleanup?.();hooks[i].cleanup=fn();});}}};
 const location={pathname:'/exam-prep/'+type,search:search?'?'+search:''};
 const window={location,history:{replaceState(_state,_title,url){writes.push(url);const parsed=new URL(url,'http://localhost');location.pathname=parsed.pathname;location.search=parsed.search;current.search=parsed.search.slice(1);schedule();}}};
 const jsx=(type,props)=>({type,props}),module={exports:{}};
 vm.runInNewContext(code,{module,exports:module.exports,window,require:name=>name==='react'?react:name==='react/jsx-runtime'?{jsx,jsxs:jsx}:name==='next/navigation'?{useParams:()=>({type:current.type}),useSearchParams:()=>new URLSearchParams(current.search)}:name==='next/link'?{__esModule:true,default:'link'}:name.includes('DataContext')?{useData:()=>({...data,dataReady:current.ready,loading:!current.ready})}:name.includes('AuthContext')?{useAuth:()=>({user:current.actor==='guest'?null:{id:current.actor}})}:name.includes('LanguageContext')?{useLanguage:()=>({language:'en'})}:name.includes('use-prep-unit')?{usePrepUnit:()=>({materials:[],questions:[],flashcards:[],flashcardsRequireSignIn:current.actor==='guest',loading:false,error:''})}:name.includes('/components/')?{__esModule:true,default:'component',ProductIcon:'icon'}:name.includes('official-paper-catalog')?{officialPaperCatalog}:name.includes('official-papers.mjs')?papers:name.includes('prep-navigation.mjs')?navigation:name.endsWith('/discovery.mjs')?discovery:name.endsWith('/discovery-copy.mjs')?{discoveryCopy}:name.endsWith('.css')?{__esModule:true,default:{}}:(()=>{throw Error(name)})()});
 function render(){if(dead)return;index=0;tree=module.exports.default();for(const effect of effects.splice(0))effect();}render();
 return{writes,get tree(){return tree;},get title(){return text(nodes(tree).find(row=>row.type==='h1'));},get location(){return location.pathname+location.search;},click(label){const b=nodes(tree).find(row=>row.type==='button'&&text(row)===label);assert.ok(b,label);b.props.onClick();},change(kind,value){const control=nodes(tree).find(row=>row.type===kind);assert.ok(control,kind);control.props.onChange({target:{value}});},get topicNames(){return nodes(tree).filter(row=>row.type==='strong').map(text);},update(next){current={...current,...next};location.pathname='/exam-prep/'+current.type;location.search=current.search?'?'+current.search:'';render();},destroy(){dead=true;for(const row of hooks)row?.cleanup?.();}};
}
test('A saved practice destination waits for native metadata and restores its exact subject/topic/mode',async()=>{
 const search='subject=math&unit=advanced&view=practice',h=harness({search,ready:false});try{await flush();assert.equal(h.writes.length,0);h.update({ready:true});await flush();assert.equal(h.title,'Advanced Maths');assert.equal(h.location,'/exam-prep/sat?'+search);assert.equal(h.writes.length,0);}finally{h.destroy();}
});
test('Own tab URL writes preserve selection, and external navigation never writes the previous topic into its destination',async()=>{
 const h=harness({search:'subject=math&unit=algebra&view=study'});try{await flush();h.click('Practise');await flush();assert.equal(h.title,'Algebra');assert.equal(h.location,'/exam-prep/sat?subject=math&unit=algebra&view=practice');const before=h.writes.length;h.update({search:'subject=english&unit=reading&view=study'});await flush();assert.equal(h.title,'Reading');assert.equal(h.writes.length,before);assert.equal(h.location,'/exam-prep/sat?subject=english&unit=reading&view=study');}finally{h.destroy();}
});
test('An actor and qualification change cannot canonicalize stale subject state into the new route',async()=>{
 const h=harness({search:'subject=math&unit=algebra&view=practice',actor:'first'});try{await flush();const before=h.writes.length;h.update({actor:'second',type:'ap',search:'subject=ap-math&unit=limits&view=study'});await flush();assert.equal(h.title,'Limits');assert.equal(h.writes.length,before);assert.equal(h.location,'/exam-prep/ap?subject=ap-math&unit=limits&view=study');}finally{h.destroy();}
});
test('A forged topic cannot cross subject boundaries and safely returns to its real unit chooser',async()=>{
 const h=harness({search:'subject=math&unit=reading&view=practice'});try{await flush();assert.equal(h.title,'SAT Maths');assert.equal(h.location,'/exam-prep/sat?subject=math&view=study');assert.match(text(h.tree),/saved topic is unavailable/);}finally{h.destroy();}
});

test('Topic search and sorting restore from shareable URLs without changing authored unit numbers',async()=>{
 const h=harness({search:'subject=math&view=study&sort=name'});try{await flush();assert.deepEqual(h.topicNames,['Advanced Maths','Algebra']);assert.match(text(h.tree),/Unit 2Advanced Maths/);h.change('input','ALGEBRA');await flush();assert.deepEqual(h.topicNames,['Algebra']);assert.equal(h.location,'/exam-prep/sat?subject=math&view=study&q=ALGEBRA&sort=name');h.click('Reset search and filters');await flush();assert.deepEqual(h.topicNames,['Algebra','Advanced Maths']);assert.equal(h.location,'/exam-prep/sat?subject=math&view=study');}finally{h.destroy();}
});
test('Subject discovery searches actual topics and external query navigation replaces filters safely',async()=>{
 const h=harness({search:'q=algebra'});try{await flush();assert.match(text(h.tree),/SAT Maths/);assert.doesNotMatch(text(h.tree),/SAT English/);h.update({search:'subject=english&view=study&q=reading'});await flush();assert.equal(h.title,'SAT English');assert.deepEqual(h.topicNames,['Reading']);assert.equal(h.location,'/exam-prep/sat?subject=english&view=study&q=reading');}finally{h.destroy();}
});
