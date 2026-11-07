import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import * as validation from '../app/lib/exam-validation.mjs';
import * as classroomControls from '../app/lib/classroom-controls.mjs';
import { examTranscriptionCopy } from '../app/lib/exam-transcription-copy.mjs';

const require = createRequire(import.meta.url), swc = require('next/dist/build/swc');
await swc.loadBindings();
const compile = async file => (await swc.transform(readFileSync(file, 'utf8'), { filename:file, jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'} })).code;
const reviewCode = await compile('app/components/ExamTranscriptionReview.js');
const classCode = await compile('app/classroom/[classId]/summative/[summativeId]/student/[studentId]/page.js');
const flatten = node => !node || typeof node !== 'object' ? [] : Array.isArray(node) ? node.flatMap(flatten) : [node,...flatten(node.props?.children)];
const text = node => node == null || typeof node === 'boolean' ? '' : Array.isArray(node) ? node.map(text).join('') : typeof node === 'object' ? text(node.props?.children) : String(node);
const flush = async () => { for(let i=0;i<7;i++) await new Promise(done=>setTimeout(done,0)); };
const same=(a,b)=>a&&b&&a.length===b.length&&a.every((value,index)=>Object.is(value,b[index]));
const deferred=()=>{ let resolve,reject;const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});return{promise,resolve,reject}; };
function harness({classroom=false,props={},actor='teacher-a',role='teacher'}={}) {
    let tree,index=0,scheduled=false,dead=false;
    const hooks=[],effects=[],requests=[],confirmed=[],params={classId:'class-a',summativeId:'exam-a',studentId:'student-a'};
    const originalAnswers={1:'Original student answer'};
    const paper={answers:originalAnswers,files:[{name:'original.txt',type:'text/plain',base64:'YQ=='}],submitted_at:'2026-10-01T00:00:00Z'};
    const exam={id:'exam-a',name:'Test',totalMarks:1,questions:[{id:1,text:'Question',type:'short',marks:1}],studentPapers:{'student-a':paper}};
    const cls={id:'class-a',teacherId:'teacher-a',students:[{userId:'student-a',name:'Student A'},{userId:'student-b',name:'Student B'}],summatives:[exam]};
    const schedule=()=>{if(!scheduled&&!dead){scheduled=true;queueMicrotask(()=>{scheduled=false;render();});}};
    const react={useState(initial){const at=index++;hooks[at]??={value:typeof initial==='function'?initial():initial};return[hooks[at].value,next=>{const value=typeof next==='function'?next(hooks[at].value):next;if(!Object.is(value,hooks[at].value)){hooks[at].value=value;schedule();}}];},useRef(initial){const at=index++;return hooks[at]??={current:initial};},useEffect(fn,deps){const at=index++;if(!hooks[at]||!same(hooks[at].deps,deps)){const old=hooks[at];hooks[at]={deps};effects.push(()=>{old?.cleanup?.();hooks[at].cleanup=fn();});}}};
    const jsx=(type,props)=>({type,props});const module={exports:{}};
    vm.runInNewContext(classroom?classCode:reviewCode,{module,exports:module.exports,setInterval:()=>1,clearInterval(){},setTimeout,Uint8Array,atob,Date,require(name){
        if(name==='react')return react;
        if(name==='react/jsx-runtime')return{jsx,jsxs:jsx};
        if(name==='next/link')return{__esModule:true,default:'a'};
        if(name==='next/navigation')return{useParams:()=>params};
        if(name.endsWith('/AuthContext'))return{useAuth:()=>({user:{id:actor,role},loading:false})};
        if(name.endsWith('/LanguageContext'))return{useLanguage:()=>({language:'en'})};
        if(name.endsWith('/DataContext'))return{useData:()=>({getClass:()=>cls,loading:false,refreshAll:async()=>{},uploadStudentPaper:async()=>({success:true})})};
        if(name.endsWith('/api-client'))return{apiRequest:(url,body)=>{const gate=deferred();requests.push({url,body,...gate});return gate.promise;},authFetch(){throw Error('Unexpected chat request');}};
        if(name.endsWith('/exam-files'))return{readExamFiles:async rows=>rows};
        if(name.endsWith('/exam-validation.mjs'))return validation;
        if(name.endsWith('/classroom-controls.mjs'))return classroomControls;
        if(name.endsWith('/exam-transcription-copy.mjs'))return{examTranscriptionCopy};
        if(name.endsWith('/ExamTranscriptionReview'))return{__esModule:true,default:'review-panel',ExamTranscriptionEvidence:'readback-evidence'};
        if(name.endsWith('.module.css'))return{__esModule:true,default:{}};
        if(name.endsWith('/AICost'))return{__esModule:true,default:'ai-cost'};
        throw Error('Unexpected dependency '+name);
    }});
    const render=()=>{if(dead)return;index=0;tree=module.exports.default({...props,onConfirm:value=>confirmed.push(value)});for(const effect of effects.splice(0))effect();};render();
    return{requests,confirmed,paper,params,get tree(){return tree;},get text(){return text(tree);},button(label){const row=flatten(tree).find(node=>node.type==='button'&&text(node).trim()===label);assert.ok(row,'Missing button '+label);return row;},fill(value){const input=flatten(tree).find(node=>node.type==='textarea');input.props.onChange({target:{value}});},review(){return flatten(tree).find(node=>node.type==='review-panel');},setActor(id,nextRole=role){actor=id;role=nextRole;render();},route(studentId){params.studentId=studentId;render();},evidence(rows){return module.exports.ExamTranscriptionEvidence({rows});},destroy(){dead=true;for(const hook of hooks)hook?.cleanup?.();}};
}

test('readback asks for correction, preserves symbols and requires explicit confirmation',async()=>{
    const h=harness({props:{assessment:{questions:[{id:1}]},review:{extractedAnswers:{'1_(a)':'3x?'},reviewIssues:[{questionId:'1',partLabel:'(a)',status:'uncertain',reason:'Exponent is unclear.'}]},onCancel(){}}});
    try{await flush();assert.match(h.text,/No score has been produced/);assert.match(h.text,/Exponent is unclear/);h.fill('3x² + y = 4');await flush();assert.equal(h.confirmed.length,0);h.button('Use this corrected text').props.onClick();assert.equal(h.confirmed[0].answers['1_(a)'],'3x² + y = 4');h.fill('  ');await flush();assert.equal(h.button('Use this corrected text').props.disabled,true);}finally{h.destroy();}
});
test('readback evidence remains visibly provisional and preserves source document references',()=>{
    const h=harness({props:{review:{extractedPaperText:'1. Work'},onCancel(){}}});
    try{const row=h.evidence([{questionId:'1',partLabel:'a',status:'uncertain',sourceFiles:[2],sourcePages:[{fileIndex:2,page:3}],text:'3x?',note:'Check this symbol.'}]);assert.match(text(row),/compare with the original/);assert.match(text(row),/Question 1 \(a\)/);assert.match(text(row),/Student document: 2/);assert.match(text(row),/Page reference \(check against original\): Student document 2 · 3/);assert.match(text(row),/3x\?/);}finally{h.destroy();}
});

test('classroom paper-level corrected readback is shown once alongside question results',async()=>{
    const h=harness({classroom:true});
    try{h.paper.grading_results={evidenceSource:'teacher-confirmed-transcription',transcriptions:[{questionId:'paper',partLabel:'',status:'clear',sourceFiles:[],text:'Corrected full paper'}],results:[{questionId:1,marksAwarded:1,marksAvailable:1,feedback:'Reviewed.'}]};h.route('student-a');await flush();const rows=flatten(h.tree).filter(node=>node.type==='readback-evidence'&&node.props.rows.some(row=>row.questionId==='paper'));assert.equal(rows.length,1);assert.equal(rows[0].props.evidenceSource,'teacher-confirmed-transcription');assert.equal(rows[0].props.rows[0].text,'Corrected full paper');}finally{h.destroy();}
});
test('classroom teacher confirms corrected work without replacing the original submission',async()=>{
    const h=harness({classroom:true});
    try{await flush();const pending=h.button('Retry automated grading').props.onClick();await flush();h.requests[0].resolve({requiresTranscriptionReview:true,extractedAnswers:{1:'Original student answer\n3x?'},reviewIssues:[]});await pending;await flush();assert.ok(h.review());assert.match(h.text,/Review and correct/);const correction=h.review().props.onConfirm({answers:{1:'Original student answer\n3x²'},paperText:''});await flush();assert.equal(h.requests[1].body.confirmedTranscription,true);assert.equal(h.requests[1].body.paperFiles.length,0);assert.equal(h.requests[1].body.studentAnswers[1],'Original student answer\n3x²');assert.equal(h.paper.answers[1],'Original student answer');assert.equal(h.paper.files[0].name,'original.txt');h.requests[1].resolve({totalAwarded:1});await correction;await flush();assert.match(h.text,/Original submitted files and answers are preserved/);}finally{h.destroy();}
});
test('late classroom readback cannot become a correction panel for another student',async()=>{
    const h=harness({classroom:true});
    try{await flush();const pending=h.button('Retry automated grading').props.onClick();await flush();h.route('student-b');await flush();h.requests[0].resolve({requiresTranscriptionReview:true,extractedAnswers:{1:'Private answer from A'}});await pending;await flush();assert.equal(h.review(),undefined);assert.ok(!h.text.includes('Private answer from A'));}finally{h.destroy();}
});
test('student uploads receive a saved-review notice without an editable submitted-paper transcript',async()=>{
    const h=harness({classroom:true,actor:'student-a',role:'student'});
    try{h.paper.submitted_at=null;h.route('student-a');await flush();const input=flatten(h.tree).find(node=>node.type==='input'&&node.props.type==='file');assert.ok(input);const pending=input.props.onChange({target:{files:[{name:'scan.txt',type:'text/plain',base64:'YQ=='}]}});await flush();h.requests[0].resolve({requiresTranscriptionReview:true,extractedAnswers:{1:'Uncertain answer'}});await pending;await flush();assert.equal(h.review(),undefined);assert.match(h.text,/Paper saved.*handwriting needs teacher review/);assert.ok(!h.text.includes('Use this corrected text'));}finally{h.destroy();}
});
