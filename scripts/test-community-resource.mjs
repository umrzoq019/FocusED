import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url),swc=require('next/dist/build/swc');await swc.loadBindings();
const {code}=await swc.transform(readFileSync('app/lib/community-client.js','utf8'),{filename:'community-client.js',jsc:{parser:{syntax:'ecmascript'}},module:{type:'commonjs'}});
const same=(a,b)=>a&&b&&a.length===b.length&&a.every((value,index)=>Object.is(value,b[index]));
const flush=async()=>{for(let i=0;i<6;i++)await new Promise(done=>setTimeout(done,0));};
function harness(){
 let actor={id:'owner-a',role:'student'},value,index=0,scheduled=false,dead=false;
 const hooks=[],effects=[],requests=[],listeners=new Map();
 const schedule=()=>{if(!dead&&!scheduled){scheduled=true;queueMicrotask(()=>{scheduled=false;render();});}};
 const react={
  useState:initial=>{const at=index++;if(!hooks[at])hooks[at]={value:initial};return[hooks[at].value,next=>{const result=typeof next==='function'?next(hooks[at].value):next;if(!Object.is(result,hooks[at].value)){hooks[at].value=result;schedule();}}];},
  useRef:initial=>{const at=index++;return hooks[at]??={current:initial};},
  useCallback:(fn,deps)=>{const at=index++;if(!hooks[at]||!same(hooks[at].deps,deps))hooks[at]={fn,deps};return hooks[at].fn;},
  useEffect:(fn,deps)=>{const at=index++;if(!hooks[at]||!same(hooks[at].deps,deps)){const old=hooks[at];hooks[at]={deps};effects.push(()=>{old?.cleanup?.();hooks[at].cleanup=fn();});}},
 };
 const fetcher=(_url,options)=>new Promise(resolve=>requests.push({actor:actor.id,signal:options.signal,complete:body=>resolve({ok:true,json:async()=>body})}));
 const module={exports:{}};
 vm.runInNewContext(code,{module,exports:module.exports,AbortController,URL,window:{location:{origin:'http://localhost'},addEventListener(name,handler){listeners.set(name,handler);},removeEventListener(name){listeners.delete(name);}},document:{hidden:false},fetch:fetcher,setInterval,clearInterval,setTimeout,clearTimeout,require:name=>name==='react'?react:name.endsWith('/AuthContext')?{useAuth:()=>({user:actor,loading:false})}:name.endsWith('/api-client')?{authFetch:fetcher}:name.endsWith('/supabase')?{supabase:{}}:require(name)});
 function render(){if(dead)return;index=0;value=module.exports.useCommunityResource('/api/community?view=profile');for(const effect of effects.splice(0))effect();}
 render();
 return{get value(){return value;},requests,focus(){listeners.get('focus')?.();},switchActor(id){actor={id,role:'student'};render();},destroy(){dead=true;for(const hook of hooks)hook?.cleanup?.();}};
}
const profile=links=>({success:true,profile:{id:'owner-a',social_links:links,share_links:false},requests:[]});
let passed=0;
async function test(name,action){await action();passed++;console.log('PASS '+name);}
await test('Canonical saved contacts survive a late pre-save profile response',async()=>{
 const h=harness();try{h.requests[0].complete(profile({}));await flush();h.value.refresh();await flush();const oldRead=h.requests[1];h.value.apply(previous=>({...previous,profile:{...previous.profile,social_links:{telegram:'https://t.me/saved'}}}));await flush();oldRead.complete(profile({}));await flush();assert.equal(h.value.data.profile.social_links.telegram,'https://t.me/saved');}finally{h.destroy();}
});
await test('Refreshing after a save accepts the new read and rejects delayed old reads',async()=>{
 const h=harness();try{h.requests[0].complete(profile({}));await flush();h.value.refresh();await flush();const old=h.requests[1];h.value.apply(previous=>({...previous,profile:{...previous.profile,social_links:{github:'https://github.com/saved'}}}));h.value.refresh();await flush();h.requests[2].complete(profile({github:'https://github.com/saved'}));await flush();old.complete(profile({}));await flush();assert.equal(h.value.data.profile.social_links.github,'https://github.com/saved');assert.equal(h.value.loading,false);}finally{h.destroy();}
});
await test('An actor switch hides prior contacts and ignores the old actor response',async()=>{
 const h=harness();try{h.switchActor('owner-b');assert.equal(h.value.data,null);h.requests[0].complete(profile({phone:'tel:+998901234567'}));await flush();assert.equal(h.value.data,null);h.requests[1].complete({success:true,profile:{id:'owner-b',social_links:{}},requests:[]});await flush();assert.equal(h.value.data.profile.id,'owner-b');assert.equal(Object.hasOwn(h.value.data.profile.social_links,'phone'),false);}finally{h.destroy();}
});
await test('A saved response from an obsolete actor cannot replace the new profile',async()=>{
 const h=harness();try{h.requests[0].complete(profile({}));await flush();const oldApply=h.value.apply;h.switchActor('owner-b');h.requests[1].complete({success:true,profile:{id:'owner-b',social_links:{}},requests:[]});await flush();oldApply(()=>profile({phone:'tel:+998901234567'}));await flush();assert.equal(h.value.data.profile.id,'owner-b');}finally{h.destroy();}
});
await test('Overlapping background refreshes coalesce without aborting a slow response',async()=>{
 const h=harness();try{const first=h.requests[0];h.focus();h.focus();assert.equal(h.requests.length,1);assert.equal(first.signal.aborted,false);first.complete(profile({github:'https://github.com/first'}));await flush();assert.equal(h.value.data.profile.social_links.github,'https://github.com/first');assert.equal(h.requests.length,2);h.requests[1].complete(profile({github:'https://github.com/latest'}));await flush();assert.equal(h.value.data.profile.social_links.github,'https://github.com/latest');assert.equal(h.value.loading,false);}finally{h.destroy();}
});
await test('A confirmed local mutation remains visible while a queued refresh waits for an obsolete response',async()=>{
 const h=harness();try{h.requests[0].complete(profile({}));await flush();h.value.refresh();await flush();const stale=h.requests[1];h.focus();h.value.apply(previous=>({...previous,profile:{...previous.profile,social_links:{telegram:'https://t.me/confirmed'}}}));await flush();assert.equal(h.value.loading,false);stale.complete(profile({}));await flush();assert.equal(h.value.data.profile.social_links.telegram,'https://t.me/confirmed');assert.equal(h.requests.length,3);h.requests[2].complete(profile({telegram:'https://t.me/confirmed'}));await flush();assert.equal(h.value.data.profile.social_links.telegram,'https://t.me/confirmed');}finally{h.destroy();}
});
console.log(`${passed} controlled community resource checks passed. No live data changed.`);
