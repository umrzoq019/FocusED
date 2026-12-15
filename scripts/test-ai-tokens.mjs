import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import * as policy from '../app/lib/ai-costs.mjs';
const require = createRequire(import.meta.url), swc = require('next/dist/build/swc');
const { NextResponse } = require('next/server');
await swc.loadBindings();
const compile = async path => (await swc.transform(readFileSync(path, 'utf8'), { filename: path, jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } }, module: { type: 'commonjs' } })).code;
const balanceCode = await compile('app/api/ai-credits/route.js'), contextCode = await compile('app/contexts/AICreditsContext.js'), fetchCode = await compile('app/lib/api-client.js'), costCode = await compile('app/components/AICost.js');
const plain = value => JSON.parse(JSON.stringify(value));
const flush = async () => { for (let i = 0; i < 5; i++) await new Promise(resolve => setTimeout(resolve, 0)); };
const deferred = () => { let resolve, reject; const promise = new Promise((yes, no) => { resolve = yes; reject = no; }); return { promise, resolve, reject }; };

function balanceRoute({ profile = { id: 'me', role: 'student' }, row = { credits: 12, last_reset_date: new Date().toISOString() }, fail = false, authError = false, monthly = 30 } = {}) {
    const calls = [], module = { exports: {} };
    class AuthError extends Error { constructor(message, status = 401) { super(message); this.status = status; } }
    const admin = { from(table) { const call = {table}; calls.push(call); return { select(columns) {call.columns=columns;return this;}, eq(key,value) {call.filter=[key,value];return this;}, async maybeSingle() {return table==='premium_plan_config'?{data:{settings:{ai_credits_monthly:monthly}},error:null}:{data:row,error:fail?Error('controlled outage'):null};} }; } };
    const monthlyAICredits = async auth => { const { data } = await auth.admin.from('premium_plan_config').select('settings').eq('id', true).maybeSingle(); return data.settings.ai_credits_monthly; };
    vm.runInNewContext(balanceCode, { module, exports:module.exports, require:name=>name==='next/server'?{NextResponse}:name.endsWith('/ai-costs.mjs')?policy:{AuthError,monthlyAICredits,requireAuth:async()=>{if(authError)throw new AuthError('Sign in');return{profile,admin};},authErrorResponse:error=>NextResponse.json({success:false,error:error.message},{status:error.status||500})} });
    return { calls, get:()=>module.exports.GET({url:'https://focused.invalid/api/ai-credits?user_id=another-person'}) };
}

test('Costs retain the actual debit policy, with difficulty-specific prices and free objective checks', () => {
    assert.deepEqual(['easy','medium','hard'].map(d=>policy.aiCost('exam',d)),[1,3,5]);
    for(const [feature,cost] of Object.entries({chat:1,grade:2,writing:2,plan:1,university:1,objective:0}))assert.equal(policy.aiCost(feature),cost);
    assert.throws(()=>policy.aiCost('unknown'));
});
test('Balances retain zero and actual allocations, using only the existing monthly reset and exemptions', () => {
    const now=new Date('2026-11-07T00:00:00Z'),current='2026-11-01T00:00:00Z';
    assert.deepEqual(policy.effectiveAICredits({}, {credits:0,last_reset_date:current},now),{balance:0,bonus:0,unlimited:false});
    // Weekly contest prize credits add to the balance and survive the monthly reset.
    assert.deepEqual(policy.effectiveAICredits({}, {credits:4,bonus_credits:30,last_reset_date:current},now),{balance:34,bonus:30,unlimited:false});
    assert.deepEqual(policy.effectiveAICredits({}, {credits:0,bonus_credits:20,last_reset_date:'2026-10-31T23:59:59Z'},now),{balance:50,bonus:20,unlimited:false});
    assert.throws(()=>policy.effectiveAICredits({}, {credits:4,bonus_credits:-1,last_reset_date:current},now));
    assert.equal(policy.effectiveAICredits({}, {credits:817,last_reset_date:current},now).balance,817);
    assert.equal(policy.effectiveAICredits({}, {credits:817,last_reset_date:'2026-10-31T23:59:59Z'},now).balance,30);
    assert.equal(policy.effectiveAICredits({},null,now).balance,30);
    for(const profile of [{role:'admin'},{is_premium:true}])assert.deepEqual(policy.effectiveAICredits(profile,null,now),{balance:null,unlimited:true});
    for(const credits of [-1,NaN,1.5,null,undefined])assert.throws(()=>policy.effectiveAICredits({}, {credits,last_reset_date:current},now));
});
test('Balance endpoint scopes to the authenticated profile and never caches account information', async () => {
    const h=balanceRoute({row:{credits:0,last_reset_date:new Date().toISOString()}}),response=await h.get();
    assert.equal(response.status,200);assert.deepEqual(await response.json(),{balance:0,bonus:0,unlimited:false});
    const read=h.calls.find(call=>call.table==='user_credits');assert.deepEqual(read.filter,['user_id','me']);assert.equal(response.headers.get('cache-control'),'no-store');
});
test('Balance read failures stay unavailable instead of inventing an allowance; unlimited users need no balance query',async()=>{
    for(const option of [{fail:true},{row:{credits:null,last_reset_date:new Date().toISOString()}}]){const response=await balanceRoute(option).get();assert.equal(response.status,503);assert.equal(response.headers.get('cache-control'),'no-store');assert.equal((await response.json()).balance,undefined);}
    const h=balanceRoute({profile:{id:'admin',role:'admin'}}),response=await h.get();assert.deepEqual(await response.json(),{balance:null,unlimited:true});assert.equal(h.calls.length,0);
    assert.equal((await balanceRoute({authError:true}).get()).status,401);
});
test('A monthly allowance of -1 reports unlimited without reading any balance; positive amounts reset to the configured value',async()=>{
    const h=balanceRoute({monthly:-1,row:{credits:0,last_reset_date:new Date().toISOString()}}),response=await h.get();
    assert.deepEqual(await response.json(),{balance:null,unlimited:true});assert.equal(h.calls.some(call=>call.table==='user_credits'),false);
    const stale=balanceRoute({monthly:75,row:{credits:1,last_reset_date:'2020-01-01T00:00:00Z'}});assert.deepEqual(await (await stale.get()).json(),{balance:75,bonus:0,unlimited:false});
    assert.deepEqual(policy.effectiveAICredits({},null,new Date(),-1),{balance:null,unlimited:true});
    assert.equal(policy.effectiveAICredits({},null,new Date(),12).balance,12);
});
test('Authenticated AI requests refresh balances after success, refusal and uncertain network outcomes, without refreshing normal reads',async()=>{
    const events=[],module={exports:{}},response={ok:true};let fail=false;
    vm.runInNewContext(fetchCode,{module,exports:module.exports,Headers,Event,window:{dispatchEvent:event=>events.push(event.type)},fetch:async()=>{if(fail)throw Error('network');return response;},require:name=>name.endsWith('/ai-costs.mjs')?policy:{supabase:{auth:{getSession:async()=>({data:{session:{access_token:'controlled'}}})}}}});
    assert.equal(await module.exports.authFetch('/api/chat'),response);assert.deepEqual(events,[policy.AI_CREDIT_CHANGED]);
    await module.exports.authFetch('/api/exam-scope');assert.equal(events.length,1);
    fail=true;await assert.rejects(()=>module.exports.authFetch('/api/grade-paper'));assert.equal(events.length,2);
    assert.equal(policy.isAICreditRequest('/api/chat-admin'),false);
});

function contextHarness() {
    let actor='first',index=0,result,scheduled=false,disposed=false;
    const slots=[],effects=[],requests=[],listeners=new Map();
    const same=(a,b)=>a&&b&&a.length===b.length&&a.every((x,i)=>Object.is(x,b[i]));
    const renderLater=()=>{if(!scheduled&&!disposed){scheduled=true;queueMicrotask(()=>{scheduled=false;render();});}};
    const react={createContext:()=>({Provider:'provider'}),useState(initial){const i=index++;if(!(i in slots))slots[i]=initial;return[slots[i],value=>{const next=typeof value==='function'?value(slots[i]):value;if(next!==slots[i]){slots[i]=next;renderLater();}}];},useRef(initial){const i=index++;if(!(i in slots))slots[i]={current:initial};return slots[i];},useEffect(fn,deps){const i=index++;if(!same(slots[i]?.deps,deps)){const old=slots[i];slots[i]={deps};effects.push(()=>{old?.cleanup?.();if(!disposed)slots[i].cleanup=fn();});}},useCallback(fn,deps){const i=index++;if(!same(slots[i]?.deps,deps))slots[i]={deps,fn};return slots[i].fn;}};
    const eventTarget={addEventListener:(event,fn)=>{const set=listeners.get(event)||new Set();set.add(fn);listeners.set(event,set);},removeEventListener:(event,fn)=>listeners.get(event)?.delete(fn)};
    const supabase={channel:()=>({on(){return this;},subscribe(){return this;}}),removeChannel(){}};
    const module={exports:{}};
    vm.runInNewContext(contextCode,{module,exports:module.exports,window:eventTarget,document:{...eventTarget,visibilityState:'visible'},require:name=>name==='react'?react:name==='react/jsx-runtime'?{jsx:(type,props)=>({type,props})}:name.endsWith('/AuthContext')?{useAuth:()=>({user:actor?{id:actor,role:'student'}:null})}:name.endsWith('/api-client')?{authFetch:()=>{const pending=deferred();requests.push({...pending,actor});return pending.promise;}}:name.endsWith('/ai-costs.mjs')?policy:{supabase}});
    function render(){index=0;result=module.exports.AICreditsProvider({children:null});while(effects.length)effects.shift()();}
    render();return {requests,get value(){return result.props.value;},switchUser(id){actor=id;render();},emit(){for(const fn of listeners.get(policy.AI_CREDIT_CHANGED)||[])fn();},dispose(){disposed=true;for(const slot of slots)slot?.cleanup?.();}};
}
test('Live token balance clears immediately on account switches and rejects old, out-of-order and failed refreshes',async()=>{
    const h=contextHarness();assert.equal(h.value.status,'loading');const first=h.requests[0];
    h.switchUser('second');assert.equal(h.value.balance,null);first.resolve({ok:true,json:async()=>({balance:999,unlimited:false})});await flush();assert.equal(h.value.balance,null);
    h.requests[1].resolve({ok:true,json:async()=>({balance:8,unlimited:false})});await flush();assert.equal(h.value.balance,8);
    h.emit();h.emit();const older=h.requests[2],newer=h.requests[3];newer.resolve({ok:true,json:async()=>({balance:7,unlimited:false})});await flush();older.resolve({ok:true,json:async()=>({balance:8,unlimited:false})});await flush();assert.equal(h.value.balance,7);
    h.emit();h.requests[4].reject(Error('outage'));await flush();assert.equal(h.value.status,'error');assert.equal(h.value.balance,null);
    h.dispose();
});
test('Action price badges show canonical amounts, free objective marking and existing unlimited exemptions',()=>{
    const text=value=>Array.isArray(value)?value.map(text).join(''):value&&typeof value==='object'?text(value.props?.children):value==null?'':String(value);
    for(const user of [{role:'student'},{role:'admin'},{isPremium:true}]){
        const module={exports:{}};
        vm.runInNewContext(costCode,{module,exports:module.exports,require:name=>name==='react/jsx-runtime'?{jsx:(type,props)=>({type,props}),jsxs:(type,props)=>({type,props})}:name.endsWith('/AuthContext')?{useAuth:()=>({user})}:name.endsWith('/ai-costs.mjs')?policy:{__esModule:true,default:name.endsWith('.css')?{}:'token-icon'}});
        const cost=module.exports.default;
        assert.equal(text(cost({feature:'exam',difficulty:'hard'})),user.role==='admin'||user.isPremium?'AI included':'5 AI tokens');
        assert.equal(text(cost({feature:'objective'})),user.role==='admin'||user.isPremium?'AI included':'0 AI tokens');
    }
});
