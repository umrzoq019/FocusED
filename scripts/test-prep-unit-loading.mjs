import * as examBlueprints from '../content/exam-blueprints.mjs';
import * as practiceRecall from '../app/lib/practice-recall.mjs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import * as officialPapers from '../app/lib/official-papers.mjs';
import * as prepNavigation from '../app/lib/prep-navigation.mjs';
import * as prepCatalog from '../app/lib/prep-catalog.mjs';
import * as practiceBank from '../app/lib/practice-bank.mjs';
import * as studySession from '../app/lib/study-session.mjs';
import * as studyAssessment from '../app/lib/study-assessment-link.mjs';
import * as pseudocodeBlock from '../app/lib/pseudocode-block.mjs';
import {officialPaperCatalog} from '../content/official-paper-catalog.mjs';
import * as studyMaterials from '../app/lib/study-materials.mjs';
import * as subjectAccessLib from '../app/lib/subject-access.mjs';

const require=createRequire(import.meta.url),swc=require('next/dist/build/swc');
await swc.loadBindings();
const {code}=await swc.transform(readFileSync('app/lib/use-prep-unit.js','utf8'),{filename:'use-prep-unit.js',jsc:{parser:{syntax:'ecmascript'}},module:{type:'commonjs'}});
const same=(a,b)=>a&&b&&a.length===b.length&&a.every((value,index)=>Object.is(value,b[index]));
const flush=async()=>{for(let index=0;index<6;index++)await new Promise(done=>setTimeout(done,0));};
function harness({actor='guest',unitId='unit-a',includeFlashcards=true}={}){
    const hooks=[],effects=[],requests=[];
    let currentActor=actor,currentUnit=unitId,currentInclude=includeFlashcards,cursor=0,scheduled=false,dead=false,value;
    const schedule=()=>{if(!dead&&!scheduled){scheduled=true;queueMicrotask(()=>{scheduled=false;render();});}};
    const react={
        useState(initial){const at=cursor++;if(!hooks[at])hooks[at]={value:initial};return[hooks[at].value,next=>{if(dead)return;const result=typeof next==='function'?next(hooks[at].value):next;if(!Object.is(result,hooks[at].value)){hooks[at].value=result;schedule();}}];},
        useEffect(fn,deps){const at=cursor++;if(!hooks[at]||!same(hooks[at].deps,deps)){const old=hooks[at];hooks[at]={deps};effects.push(()=>{old?.cleanup?.();hooks[at].cleanup=fn();});}},
    };
    const supabase={from(table){
        const request={table,actor:currentActor,settled:false};requests.push(request);
        return{
            select(columns){request.columns=columns;return this;},
            eq(column,id){request.column=column;request.unitId=id;return this;},
            order(column){request.order=column;return this;},
            range(from,to){request.range=[from,to];return this;},
            abortSignal(signal){request.signal=signal;return new Promise((resolve,reject)=>{request.resolve=result=>{request.settled=true;resolve(result);};request.reject=error=>{request.settled=true;reject(error);};});},
        };
    }};
    const module={exports:{}};
    vm.runInNewContext(code,{module,exports:module.exports,AbortController,require:name=>name.endsWith('practice-recall.mjs')?practiceRecall:name.endsWith('study-materials.mjs')?studyMaterials:name==='react'?react:name==='./supabase'?{supabase}:name==='./study-materials.mjs'?studyMaterials:name==='../contexts/AuthContext'?{useAuth:()=>({user:currentActor==='guest'?null:{id:currentActor}})}:require(name)});
    function render(){if(dead)return;cursor=0;value=module.exports.usePrepUnit(currentUnit,{includeFlashcards:currentInclude});for(const effect of effects.splice(0))effect();}
    render();
    return{
        requests,get value(){return value;},
        update(next){if('actor'in next)currentActor=next.actor;if('unitId'in next)currentUnit=next.unitId;if('includeFlashcards'in next)currentInclude=next.includeFlashcards;render();},
        finish(batch=requests.filter(request=>!request.settled),{failure='',marker='current'}={}){for(const request of batch)request.resolve(request.table===failure?{data:null,error:{code:'42501',message:'Native read denied'}}:{data:[{id:marker+'-'+request.table,unit_id:request.unitId,body_text:marker}],error:null});},
        destroy(){dead=true;for(const hook of hooks)hook?.cleanup?.();},
    };
}
let passed=0;
async function test(name,fn){await fn();passed++;console.log('PASS '+name);}
const tables=requests=>requests.map(request=>request.table);
const assertEmpty=value=>{assert.equal(value.materials.length,0);assert.equal(value.questions.length,0);assert.equal(value.flashcards.length,0);};

await test('No selected unit performs no database reads',async()=>{
    const h=harness({unitId:null});try{await flush();assert.equal(h.requests.length,0);assert.equal(h.value.loading,false);assert.equal(h.value.error,'');assert.equal(h.value.flashcardsRequireSignIn,true);assertEmpty(h.value);}finally{h.destroy();}
});
await test('Guests load public materials and questions without requesting private flashcards',async()=>{
    const h=harness();try{await flush();assert.deepEqual(tables(h.requests),['prep_materials','prep_questions']);assert.equal(h.value.loading,true);h.finish();await flush();assert.equal(h.value.loading,false);assert.equal(h.value.error,'');assert.equal(h.value.materials[0].unitId,'unit-a');assert.equal(h.value.questions[0].bodyText,'current');assert.equal(h.value.flashcards.length,0);assert.equal(h.value.flashcardsRequireSignIn,true);}finally{h.destroy();}
});
await test('Unenrolled signed-in readers never request private cards and permission loss clears in-flight cards',async()=>{const h=harness({actor:'student-a',includeFlashcards:false});try{await flush();assert.deepEqual(tables(h.requests),['prep_materials','prep_questions']);h.finish();await flush();assert.equal(h.value.flashcards.length,0);h.update({includeFlashcards:true});await flush();const previous=h.requests.slice(2);assert.deepEqual(tables(previous),['prep_materials','prep_questions','prep_flashcards']);h.update({includeFlashcards:false});assertEmpty(h.value);await flush();assert.ok(previous.every(r=>r.signal.aborted));h.finish(previous);h.finish(h.requests.slice(5));await flush();assert.equal(h.value.flashcards.length,0);}finally{h.destroy();}});
await test('Signed-in accounts query all resources using the selected unit and native abort signal',async()=>{
    const h=harness({actor:'student-a'});try{await flush();assert.deepEqual(tables(h.requests),['prep_materials','prep_questions','prep_flashcards']);for(const request of h.requests){assert.equal(request.columns,'*');assert.equal(request.column,'unit_id');assert.equal(request.unitId,'unit-a');assert.equal(request.order,'id');assert.deepEqual(request.range,[0,499]);assert.equal(request.signal.aborted,false);}h.finish();await flush();assert.equal(h.value.flashcards.length,1);assert.equal(h.value.flashcardsRequireSignIn,false);assert.equal(h.value.error,'');}finally{h.destroy();}
});
await test('Large unit banks load every ordered page beyond the REST cap without exposing partial content',async()=>{
    const h=harness({actor:'student-a'});
    try{
        for(const [offset,count] of [[0,500],[500,500],[1000,37]]){
            await flush();const batch=h.requests.filter(request=>!request.settled);
            assert.deepEqual(tables(batch),['prep_materials','prep_questions','prep_flashcards']);
            for(const request of batch){
                assert.deepEqual(request.range,[offset,offset+499]);assert.equal(request.unitId,'unit-a');assert.equal(request.order,'id');
                request.resolve({data:Array.from({length:count},(_,index)=>({id:request.table+'-'+(offset+index),unit_id:'unit-a',body_text:'Full text '+(offset+index)})),error:null});
            }
            if(count===500){await flush();assert.equal(h.value.loading,true);assertEmpty(h.value);}
        }
        await flush();assert.equal(h.value.loading,false);assert.equal(h.value.error,'');
        for(const rows of [h.value.materials,h.value.questions,h.value.flashcards]){
            assert.equal(rows.length,1037);assert.equal(new Set(rows.map(row=>row.id)).size,1037);assert.equal(rows.find(row=>row.id.endsWith('-1036')).bodyText,'Full text 1036');assert.ok(rows.every(row=>row.unitId==='unit-a'));
        }
        assert.equal(h.requests.length,9);
    }finally{h.destroy();}
});
await test('An exactly full page requests an empty continuation before publishing the complete unit',async()=>{
    const h=harness();try{
        await flush();const first=h.requests.slice();
        first[0].resolve({data:[],error:null});first[1].resolve({data:Array.from({length:500},(_,index)=>({id:'q-'+index,unit_id:'unit-a'})),error:null});
        await flush();assert.equal(h.value.loading,true);assertEmpty(h.value);assert.equal(h.requests.length,3);assert.deepEqual(h.requests[2].range,[500,999]);
        h.requests[2].resolve({data:[],error:null});await flush();assert.equal(h.value.loading,false);assert.equal(h.value.questions.length,500);assert.equal(h.requests.length,3);
    }finally{h.destroy();}
});
await test('A later page failure discards incomplete banks and retry restarts at the first page',async()=>{
    const h=harness();try{
        await flush();h.requests[0].resolve({data:[{id:'material',unit_id:'unit-a'}],error:null});h.requests[1].resolve({data:Array.from({length:500},(_,index)=>({id:'q-'+index,unit_id:'unit-a'})),error:null});
        await flush();h.requests[2].resolve({data:null,error:{message:'Later page denied'}});await flush();assert.equal(h.value.loading,false);assert.ok(h.value.error.includes('Retry'));assertEmpty(h.value);
        h.value.retry();await flush();const retried=h.requests.slice(3);assert.deepEqual(tables(retried),['prep_materials','prep_questions']);assert.ok(retried.every(request=>request.range[0]===0));
        h.finish(retried,{marker:'retry-from-start'});await flush();assert.equal(h.value.error,'');assert.equal(h.value.questions[0].bodyText,'retry-from-start');
    }finally{h.destroy();}
});
await test('An account change during pagination aborts later pages and prevents continuation or stale publication',async()=>{
    const h=harness({actor:'student-a'});try{
        await flush();for(const request of h.requests.slice())request.resolve({data:Array.from({length:500},(_,index)=>({id:request.table+'-'+index,unit_id:'unit-a'})),error:null});
        await flush();const oldPages=h.requests.slice(3);assert.equal(oldPages.length,3);assert.ok(oldPages.every(request=>request.range[0]===500));
        h.update({actor:'student-b',unitId:'unit-b'});assertEmpty(h.value);await flush();assert.ok(oldPages.every(request=>request.signal.aborted));
        const current=h.requests.slice(6);h.finish(current,{marker:'student-b'});await flush();
        for(const request of oldPages)request.resolve({data:Array.from({length:500},(_,index)=>({id:'stale-'+index,unit_id:'unit-a'})),error:null});
        await flush();assert.equal(h.requests.length,9);assert.equal(h.value.error,'');assert.equal(h.value.questions.length,1);assert.equal(h.value.questions[0].bodyText,'student-b');assert.equal(h.value.questions[0].unitId,'unit-b');assert.equal(h.value.flashcards[0].bodyText,'student-b');
    }finally{h.destroy();}
});
await test('Signed-in flashcard errors remain visible and retry reloads every resource',async()=>{
    const h=harness({actor:'student-a'});try{await flush();h.finish(undefined,{failure:'prep_flashcards'});await flush();assert.equal(h.value.loading,false);assert.ok(h.value.error.includes('Retry'));assertEmpty(h.value);h.value.retry();await flush();assert.equal(h.value.loading,true);assert.equal(h.requests.length,6);h.finish(h.requests.slice(3),{marker:'retried'});await flush();assert.equal(h.value.error,'');assert.equal(h.value.flashcards[0].bodyText,'retried');}finally{h.destroy();}
});
await test('Public query failures are reported rather than pretending the unit is empty',async()=>{
    const h=harness();try{await flush();h.finish(undefined,{failure:'prep_questions'});await flush();assert.ok(h.value.error);assert.equal(h.value.loading,false);assertEmpty(h.value);h.value.retry();await flush();assert.deepEqual(tables(h.requests.slice(2)),['prep_materials','prep_questions']);h.finish(h.requests.slice(2));await flush();assert.equal(h.value.error,'');assert.equal(h.value.questions.length,1);}finally{h.destroy();}
});
await test('Rapid unit changes abort and reject late results from the previous unit',async()=>{
    const h=harness({actor:'student-a'});try{await flush();const old=h.requests.slice();h.update({unitId:'unit-b'});assertEmpty(h.value);assert.equal(h.value.loading,true);await flush();assert.ok(old.every(request=>request.signal.aborted));h.finish(h.requests.slice(3),{marker:'unit-b'});await flush();h.finish(old,{marker:'obsolete-unit-a'});await flush();assert.equal(h.value.materials[0].unitId,'unit-b');assert.equal(h.value.questions[0].bodyText,'unit-b');assert.equal(h.value.flashcards[0].bodyText,'unit-b');}finally{h.destroy();}
});
await test('Signing out immediately hides private cards and aborts the former account requests',async()=>{
    const h=harness({actor:'student-a'});try{await flush();h.finish();await flush();assert.equal(h.value.flashcards.length,1);h.update({actor:'guest'});assertEmpty(h.value);assert.equal(h.value.flashcardsRequireSignIn,true);await flush();assert.ok(h.requests.slice(0,3).every(request=>request.signal.aborted));assert.deepEqual(tables(h.requests.slice(3)),['prep_materials','prep_questions']);h.finish(h.requests.slice(3),{marker:'guest'});await flush();assert.equal(h.value.questions[0].bodyText,'guest');assert.equal(h.value.flashcards.length,0);}finally{h.destroy();}
});
await test('Actor changes reject stale guest failures and stale signed-in completions',async()=>{
    const h=harness();try{await flush();const guest=h.requests.slice();h.update({actor:'student-a'});await flush();const firstAccount=h.requests.slice(2);h.update({actor:'student-b'});assertEmpty(h.value);await flush();h.finish(h.requests.slice(5),{marker:'student-b'});await flush();guest[0].reject(new Error('Late guest failure'));guest[1].resolve({data:[],error:null});h.finish(firstAccount,{marker:'private-student-a'});await flush();assert.equal(h.value.error,'');assert.equal(h.value.questions[0].bodyText,'student-b');assert.equal(h.value.flashcards[0].bodyText,'student-b');assert.equal(h.value.flashcardsRequireSignIn,false);}finally{h.destroy();}
});
await test('Unmounting aborts active native reads and accepts no late content',async()=>{
    const h=harness({actor:'student-a'});await flush();h.destroy();assert.ok(h.requests.every(request=>request.signal.aborted));h.finish(undefined,{marker:'too-late'});await flush();assertEmpty(h.value);
});

await test('All five guest interfaces explain protected flashcards and offer a safe sign-in return',async()=>{
    const pageSource=readFileSync('app/exam-prep/[type]/PreparationWorkspace.js','utf8')+'\nexport { COPY };';
    const compiled=await swc.transform(pageSource,{filename:'page.js',jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});
    const nodes=node=>node==null||typeof node!=='object'?[]:Array.isArray(node)?node.flatMap(nodes):[node,...nodes(node.props?.children)];
    const text=node=>node==null?'':Array.isArray(node)?node.map(text).join(''):typeof node==='object'?text(node.props?.children):String(node);
    for(const language of ['en','uz','ru','ko','zh']){
        const state=[null,null,'dashboard',false,0,false,'',null,''];let cursor=0,tree;
        const Link=()=>null,jsx=(type,props)=>({type,props});
        const module={exports:{}};
        vm.runInNewContext(compiled.code,{module,exports:module.exports,require:name=>name.endsWith('practice-recall.mjs')?practiceRecall:name.endsWith('study-materials.mjs')?studyMaterials:name==='react'?{
            useState(initial){const at=cursor++;if(!(at in state))state[at]=initial;return[state[at],next=>{state[at]=typeof next==='function'?next(state[at]):next;render();}];},useEffect(){},useRef(){return{current:null};},
        }:name==='react/jsx-runtime'?{jsx,jsxs:jsx}:name==='next/navigation'?{useParams:()=>({type:'sat'}),useSearchParams:()=>new URLSearchParams()}:name==='next/link'?{__esModule:true,default:Link}:name.endsWith('.module.css')?{__esModule:true,default:{}}:name.includes('DataContext')?{useData:()=>({loading:false,dataReady:true,dataErrors:[],prepSubjects:[{id:'subject-a',examType:'SAT',name:'Existing SAT subject'}],prepUnits:[{id:'unit-a',subjectId:'subject-a',name:'Existing algebra unit',ord:1}]})}:name.includes('AuthContext')?{useAuth:()=>({user:null})}:name.includes('LanguageContext')?{useLanguage:()=>({language})}:name.includes('use-prep-unit')?{usePrepUnit:()=>({materials:[],questions:[{id:'q-a',question:'Existing question',answer:'Existing answer'}],flashcards:[],flashcardsRequireSignIn:true,loading:false,error:''})}:name.endsWith('/PrepLocationSync')?{__esModule:true,default:'prep-location-sync'}:name.includes('/components/')?{__esModule:true,default:'component',ProductIcon:'icon'}:name.endsWith('subject-access.mjs')?subjectAccessLib:name.endsWith('/SubjectAccessNotice')?{__esModule:true,default:'subject-access-notice'}:name.endsWith('/ExamBlueprint')?{__esModule:true,default:()=>null,UnitWeight:()=>null}:name.includes('exam-blueprints')?examBlueprints:name.includes('official-paper-catalog')?{officialPaperCatalog}:name.includes('official-papers.mjs')?officialPapers:name.includes('study-session.mjs')?studySession:name.includes('study-assessment-link.mjs')?studyAssessment:name.endsWith('pseudocode-block.mjs')?pseudocodeBlock:name.includes('prep-navigation.mjs')?prepNavigation:name.endsWith('practice-bank.mjs')?practiceBank:name.endsWith('prep-catalog.mjs')?prepCatalog:require(name)});
        function render(){cursor=0;tree=module.exports.default();const study=nodes(tree).find(node=>typeof node.type==='function'&&node.type.name==='StudyMaterials');if(study)study.props.children=study.type(study.props);}
        render();nodes(tree).find(node=>node.type==='button'&&text(node).includes('Existing SAT subject')).props.onClick();
        // A unit with no linked course still offers a worksheet: its own questions as a printable sheet.
        if(language==='en')assert.ok(nodes(tree).some(node=>node.type==='button'&&node.props['aria-label']==='Create worksheet: Existing algebra unit'));
        nodes(tree).find(node=>node.type==='button'&&text(node).includes('Existing algebra unit')).props.onClick();
        const copy=module.exports.COPY[language];assert.ok(copy.cardsSignInHint);assert.ok(text(tree).includes(copy.cardsSignInHint));
        let signIn=nodes(tree).find(node=>node.type===Link&&text(node).includes(copy.cardsSignInAction));assert.ok(signIn);assert.equal(signIn.props.href,'/login?next='+encodeURIComponent(prepNavigation.prepHref('sat','subject-a','unit-a','flashcards')));
        nodes(tree).find(node=>node.type==='button'&&text(node)===copy.cards).props.onClick();
        const guestCards=nodes(tree).find(node=>node.type==='section'&&node.props['aria-label']===copy.cards);assert.ok(guestCards);assert.ok(text(guestCards).includes(copy.cardsSignInHint));assert.ok(!text(guestCards).includes(copy.noCards));
        signIn=nodes(guestCards).find(node=>node.type===Link);assert.equal(signIn.props.href,'/login?next='+encodeURIComponent(prepNavigation.prepHref('sat','subject-a','unit-a','flashcards')));
    }
});
console.log(`${passed} preparation unit loading checks passed.`);
