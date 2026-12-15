import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import * as model from '../app/lib/university-workspace.mjs';
import { catalogParameters, selectCatalog } from '../app/lib/university-catalog.mjs';
import * as match from '../app/lib/university-match.mjs';
const require = createRequire(import.meta.url), swc = require('next/dist/build/swc');
await swc.loadBindings();
const code = (await swc.transform(readFileSync('app/components/university-catalog.js','utf8'), { filename:'app/components/university-catalog.js', jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'} })).code;
const same = (left,right) => left && right && left.length===right.length && left.every((value,index)=>Object.is(value,right[index]));
const nodes = node => Array.isArray(node) ? node.flatMap(nodes) : !node || typeof node!=='object' ? [] : [node,...nodes(node.props?.children)];
const text = node => Array.isArray(node) ? node.map(text).join(' ') : typeof node==='string'||typeof node==='number' ? String(node) : !node||typeof node!=='object' ? '' : text(node.props?.children);
const flush = async()=>{for(let index=0;index<8;index++)await new Promise(done=>setTimeout(done,0));};
const university = (id,name) => ({id,name,location:'United States',tags:['Computer science'],description:'A controlled institution overview.',requirements:'Use the controlled programme-specific requirement checklist.',tuition:'Controlled fee guidance',scholarship:'Controlled funding guidance'});
const fact = (id,universityId,rank,provider='QS World University Rankings') => ({id,university_id:universityId,metric:'ranking',value_text:`#${rank}`,numeric_value:rank,period:'2027',provider,source_url:'https://university.edu/ranking',verified_at:'2026-10-16',published:true});
const rows = [university('alpha','Alpha University'),university('beta','Beta University'),university('gamma','Gamma University')];
const facts = [fact('alpha-rank','alpha',99),fact('beta-rank','beta',1,'Another ranking provider'),fact('gamma-rank','gamma',3)];
function harness({error=false,pageSize=12,signedIn=true}={}) {
    const hooks=[],effects=[],changes=[],saves=[];
    let position=0,scheduled=false,component,output,currentError=error,refreshes=0,reads=0;
    const applicant={draft:{preferences:model.emptyApplicantWorkspace().preferences,shortlist:[]},workspace:{user_id:'controlled-student'},loading:false,busy:false,dirty:[],change:(section,updater)=>{changes.push(section);applicant.draft[section]=updater(applicant.draft[section]);applicant.dirty=[...new Set([...applicant.dirty,section])];render();},save:async section=>saves.push(section)};
    const render=()=>{position=0;output=component({universities:rows,applicant,signedIn,dataLoading:false,refreshCatalog:()=>{refreshes++;}});while(effects.length)effects.shift()();};
    const schedule=()=>{if(scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;render();});};
    const react={
        useState:initial=>{const index=position++;hooks[index]??={value:initial};return[hooks[index].value,next=>{const value=typeof next==='function'?next(hooks[index].value):next;if(!Object.is(value,hooks[index].value)){hooks[index].value=value;schedule();}}];},
        useRef:initial=>{const index=position++;return hooks[index]??={current:initial};},
        useMemo:(create,deps)=>{const index=position++;if(!hooks[index]||!same(hooks[index].deps,deps))hooks[index]={value:create(),deps};return hooks[index].value;},
        useEffect:(effect,deps)=>{const index=position++;if(!hooks[index]||!same(hooks[index].deps,deps)){const previous=hooks[index];hooks[index]={deps};effects.push(()=>{previous?.cleanup?.();hooks[index].cleanup=effect();});}},
    };
    const query={select(){return this;},eq(){return this;},order(){return this;},async limit(){reads++;return{data:currentError?null:facts,error:currentError?{message:'Controlled unavailable sources'}:null};}};
    const module={exports:{}};
    vm.runInNewContext(code,{module,exports:module.exports,console,URLSearchParams,AbortController,setTimeout,clearTimeout,fetch:async url=>{reads++;if(currentError)return{ok:false,json:async()=>({success:false,error:'The university catalog could not be loaded.'})};const options=catalogParameters(new URL(url,'https://focused.test').searchParams);options.pageSize=pageSize;const selected=selectCatalog(rows,facts,options);return{ok:true,json:async()=>({success:true,...selected,universities:selected.ids.map(id=>rows.find(row=>row.id===id)),facts:facts.filter(row=>selected.ids.includes(row.university_id))})};},crypto:{randomUUID:()=> 'controlled-shortlist'},document:{activeElement:null,body:{style:{}},addEventListener(){},removeEventListener(){}},require:name=>{
        if(name==='react')return react;
        if(name==='react/jsx-runtime')return{jsx:(type,props,key)=>({type,props,key}),jsxs:(type,props,key)=>({type,props,key})};
        if(name.endsWith('/supabase'))return{supabase:{from:()=>query}};
        if(name.endsWith('/university-workspace.mjs'))return model;
        if(name.endsWith('/university-match.mjs'))return match;
        if(name.endsWith('/university-major-discovery'))return{__esModule:true,default:'major-discovery'};
        if(name.endsWith('/UniversitySourceDetails'))return{__esModule:true,default:'university-source-details'};
        if(name.endsWith('.module.css'))return{__esModule:true,default:new Proxy({},{get:(_,key)=>String(key)})};
        if (String(name).endsWith('ui-locale.mjs')) return { uiLocale: () => 'en-GB' };
        throw new Error('Unexpected import '+name);
    }});
    component=module.exports.default;render();
    return{changes,saves,applicant,get output(){return output;},get text(){return text(output);},get reads(){return reads;},get refreshes(){return refreshes;},get cardNames(){return nodes(output).filter(node=>node.type==='h3').map(text);},select(label,value){const target=nodes(output).find(node=>node.type==='label'&&text(node).startsWith(label));const select=nodes(target).find(node=>node.type==='select');assert.ok(select);select.props.onChange({target:{value}});},click(label,index=0){const button=nodes(output).filter(node=>node.type==='button'&&text(node)===label)[index];assert.ok(button,'Missing button '+label);button.props.onClick();},sourcesAvailable(){currentError=false;},destroy(){hooks.forEach(hook=>hook?.cleanup?.());}};
}
let passed=0;
async function test(name,run){await run();passed++;console.log('PASS '+name);}
await test('Default ranked cards compare a single provider and keep missing ranks last',async()=>{const view=harness();try{await flush();assert.deepEqual(view.cardNames,['Gamma University','Alpha University','Beta University']);assert.match(view.text,/Not recorded in this edition/);assert.doesNotMatch(view.text,/#1\s+Another ranking provider/);}finally{view.destroy();}});
await test('Changing ranking provider uses that table instead of mixing incompatible ranks',async()=>{const view=harness();try{await flush();view.select('Ranking provider and edition',JSON.stringify(['Another ranking provider','2027']));await flush();assert.deepEqual(view.cardNames,['Beta University','Alpha University','Gamma University']);}finally{view.destroy();}});
await test('University details expose original overview, entry guidance, costs and funding',async()=>{const view=harness();try{await flush();view.click('Details');await flush();assert.match(view.text,/Application planning/);assert.match(view.text,/Controlled fee guidance/);assert.match(view.text,/Controlled funding guidance/);assert.match(view.text,/Academic eligibility.*have not been assessed/);assert.ok(nodes(view.output).some(node=>node.props?.role==='dialog'));}finally{view.destroy();}});
await test('Source failure hides numeric ranks and a retry recovers without catalog writes',async()=>{const view=harness({error:true});try{await flush();assert.match(view.text,/The university catalog could not be loaded/);assert.doesNotMatch(view.text,/#99|#3/);view.sourcesAvailable();view.click('Retry catalog');await flush();assert.match(view.text,/#99/);assert.equal(view.changes.length,0);assert.equal(view.reads,2);}finally{view.destroy();}});
await test('Guests can browse and compare without access to private shortlist controls', async () => {
    const view = harness({ signedIn: false });
    try {
        await flush();
        assert.match(view.text, /Gamma University/);
        assert.doesNotMatch(view.text, /Add to shortlist|Save matching preferences/);
        view.click('Compare');
        await flush();
        assert.match(view.text, /Compare your choices/);
        assert.deepEqual(view.changes, []);
    } finally { view.destroy(); }
});
await test('Adding a university changes the owned shortlist draft, requiring an explicit save',async()=>{const view=harness();try{await flush();view.click('Add to shortlist');await flush();assert.equal(view.applicant.draft.shortlist.length,1);assert.equal(view.applicant.draft.shortlist[0].universityId,'gamma');assert.deepEqual(view.saves,[]);assert.match(view.text,/unsaved changes/);view.click('Save shortlist');assert.deepEqual(view.saves,['shortlist']);}finally{view.destroy();}});
await test('Major exploration updates the subject preference without silently persisting or changing profile records',async()=>{const view=harness();try{await flush();const discovery=nodes(view.output).find(node=>node.type==='major-discovery');assert.ok(discovery);discovery.props.onChoose('Computer science');await flush();assert.equal(view.applicant.draft.preferences.subject,'Computer science');assert.deepEqual(view.changes,['preferences']);assert.deepEqual(view.saves,[]);assert.match(view.text,/Save matching preferences/);}finally{view.destroy();}});
await test('Comparison retains loaded institutions across result pages',async()=>{const view=harness({pageSize:1});try{await flush();view.click('Compare');view.click('Next page');await flush();assert.deepEqual(view.cardNames.filter(name=>!name.startsWith('Compare your choices')),['Alpha University']);view.click('Compare');view.click('Next page');await flush();view.click('Compare');await flush();assert.match(view.text,/Compare your choices \(\s*3\s*\/\s*4\s*\)/);for(const name of ['Alpha University','Beta University','Gamma University'])assert.match(view.text,new RegExp(name));view.click('Details',1);await flush();assert.ok(nodes(view.output).some(node=>node.props?.role==='dialog'));}finally{view.destroy();}});
console.log(`University catalog: ${passed}/${passed} checks passed.`);
