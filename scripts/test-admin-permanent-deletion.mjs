import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import * as primary from '../app/lib/primary-admin.mjs';

const require=createRequire(import.meta.url), swc=require('next/dist/build/swc');
await swc.loadBindings();
class AuthError extends Error { constructor(message,status=401){super(message);this.status=status;} }
const module={exports:{}};
const source=(await swc.transform(readFileSync('app/lib/admin-account-deletion.js','utf8'),{filename:'app/lib/admin-account-deletion.js',jsc:{parser:{syntax:'ecmascript'}},module:{type:'commonjs'}})).code;
vm.runInNewContext(source,{module,exports:module.exports,Map,require:name=>name==='node:crypto'?require(name):name.includes('serverAuth')?{AuthError}:name.includes('primary-admin')?primary:(()=>{throw new Error('Unexpected import '+name);})()});
const purge=module.exports.permanentlyDeleteAccount;
const actor={id:'actor',role:'admin',is_primary_admin:true,admin_permissions:{}};
const student={id:'member',username:'member',role:'student',auth_user_id:'native-member'};
const request={requestId:'request',profileId:'member',authUserId:'native-member',state:'reserved',files:[{bucket:'applicant_records',path:'member/document.pdf'}],sharedFiles:[]};
function harness(overrides={}){
 const calls=[], errors={...overrides.errors}; let nativeExists=overrides.nativeExists!==false, retained=false,infos=0;
 const admin={rpc:async(name,args)=>{calls.push({kind:'rpc',name,args}); if(errors[name])return{error:errors[name]}; return{data:name==='begin_admin_account_deletion'?{...request,...overrides.request}:{success:true,transferredClasses:2,transferredGroups:1}};},
  storage:{from:bucket=>({remove:async paths=>{calls.push({kind:'files',bucket,paths});return{error:errors.files};},
    info:async path=>{calls.push({kind:'info',bucket,path});infos++;return{data:{size:5,version:overrides.changedSharedVersion&&infos>1?'changed':'v1',contentType:'text/plain',cacheControl:'public, max-age=600'},error:errors.info};},
    download:async path=>{calls.push({kind:'download',bucket,path});return{data:new Blob([retained&&overrides.corruptShared?'other':'bytes']),error:errors.download};},
    update:async(path,bytes,options)=>{calls.push({kind:'retain',bucket,path,bytes:Array.from(bytes),options});retained=true;return{error:errors.retain};},
  })},
  auth:{admin:{getUserById:async id=>{calls.push({kind:'get',id});return errors.get?{error:errors.get}:nativeExists?{data:{user:{id}}}:{error:{status:404}};},
  updateUserById:async(id,payload)=>{calls.push({kind:'ban',id,payload});return{error:errors.ban};},
  deleteUser:async(id,soft)=>{calls.push({kind:'delete',id,soft});if(!errors.delete||overrides.lostResponse)nativeExists=false;return{error:errors.delete};}}}};
 const auth={profile:overrides.actor||actor,admin};
 return{calls,run:(target=student,confirmation='DELETE',username=target.username)=>purge(auth,target,confirmation,username)};
}
let passed=0;
const test=async(name,run)=>{await run();passed++;console.log('PASS '+name);};
const rejects=(fn,status,pattern)=>assert.rejects(fn,error=>error instanceof AuthError&&error.status===status&&(!pattern||pattern.test(error.message)));
await test('Primary authority comes only from a native boolean flag and active admin role',()=>{
 assert.equal(primary.isPrimaryAdmin(actor),true); for(const p of [{...actor,is_primary_admin:'true'},{...actor,role:'student'},{...actor,disabled_at:'2026-10-01'},{role:'admin',username:'venerable',email:'umrzoqprimqulov48@gmail.com'}])assert.equal(primary.isPrimaryAdmin(p),false);
 assert.equal(primary.canManageAdministratorAccounts({...actor,is_primary_admin:false,admin_permissions:null}),false);
});
await test('Permanent removal requires both exact typed confirmations before mutations',async()=>{for(const [confirmation,username]of[['DISABLE','member'],['DELETE','Member'],['DELETE',''],['DELETE',null]]){const h=harness();await rejects(()=>h.run(student,confirmation,username),400);assert.equal(h.calls.length,0);}});
await test('Primary, self and other-admin protection rejects without beginning a deletion',async()=>{
 for(const [target,settings,status]of[[{...student,role:'admin',is_primary_admin:true},{},403],[{...student,id:'actor'},{},400],[{...student,role:'admin'},{actor:{...actor,is_primary_admin:false,admin_permissions:null}},403]]){const h=harness(settings);await rejects(()=>h.run(target),status);assert.equal(h.calls.length,0);}
});
await test('Successful deletion removes real files, hard Auth identity, then private profile data',async()=>{
 const h=harness(),result=await h.run();assert.equal(result.accountDeleted,true);assert.equal(result.transferredClasses,2);
 assert.deepEqual(h.calls.map(x=>x.kind==='rpc'?x.name:x.kind),['begin_admin_account_deletion','files','get','ban','delete','mark_admin_account_auth_removed','finish_admin_account_deletion']);
 assert.equal(h.calls.find(x=>x.kind==='delete').soft,false);assert.equal(h.calls[0].args.p_username,'member');assert.equal(h.calls[0].args.p_actor_id,'actor');
});
await test('A database authorization or reservation failure cannot delete native Auth or files',async()=>{const h=harness({errors:{begin_admin_account_deletion:{message:'denied'}}});await rejects(()=>h.run(),409);assert.equal(h.calls.length,1);});
await test('A storage failure stops before native Auth removal and truthfully retains the restricted retry',async()=>{const h=harness({errors:{files:{message:'offline'}}});await rejects(()=>h.run(),503,/remains restricted.*retry permanent deletion/i);assert.equal(h.calls.some(x=>x.kind==='delete'||x.kind==='ban'),false);});
await test('Unexpected inventory identity and unsafe paths fail closed',async()=>{for(const changed of[{profileId:'someone-else'},{files:[{bucket:'applicant_records',path:'member/../other.pdf'}]},{files:[{bucket:'x',path:'/outside'}]},{files:null}]){const h=harness({request:changed});await rejects(()=>h.run(),503);assert.equal(h.calls.length,1);}});
await test('File removals are batched to 100 and grouped by exact bucket',async()=>{const h=harness({request:{files:Array.from({length:201},(_,i)=>({bucket:'applicant_records',path:`member/${i}.pdf`}))}});await h.run();assert.deepEqual(h.calls.filter(x=>x.kind==='files').map(x=>x.paths.length),[100,100,1]);});
await test('Shared teaching file preflight blocks before any Auth or file mutation',async()=>{
 const h=harness({errors:{begin_admin_account_deletion:{message:'Shared teaching files must be transferred before this account can be permanently deleted'}}});await rejects(()=>h.run(),409,/shared teaching files/i);assert.equal(h.calls.length,1);
 const race=harness({request:{sharedFiles:[{bucket:'course_materials',path:'member/lesson.txt'}]}});await rejects(()=>race.run(),503,/shared teaching files/i);assert.equal(race.calls.length,1);
});
await test('A native account lookup failure never assumes deletion already happened',async()=>{const h=harness({errors:{get:{status:503}}});await rejects(()=>h.run(),503);assert.equal(h.calls.some(x=>x.kind==='delete'||x.kind==='ban'),false);});
await test('A failed native ban cannot continue to hard-delete Auth',async()=>{const h=harness({errors:{ban:{status:503}}});await rejects(()=>h.run(),503);assert.equal(h.calls.some(x=>x.kind==='delete'),false);});
await test('A failed Auth deletion stops before claiming database cleanup',async()=>{const h=harness({errors:{delete:{status:503}}});await rejects(()=>h.run(),503);assert.equal(h.calls.some(x=>x.name==='finish_admin_account_deletion'),false);});
await test('A lost deletion response is recovered only after native absence is confirmed',async()=>{const h=harness({errors:{delete:{status:503}},lostResponse:true});assert.equal((await h.run()).success,true);assert.equal(h.calls.filter(x=>x.kind==='get').length,2);});
await test('A retry with Auth already missing finishes without repeating ban or deletion',async()=>{const h=harness({nativeExists:false});assert.equal((await h.run()).success,true);assert.equal(h.calls.some(x=>x.kind==='ban'||x.kind==='delete'),false);});
await test('An unlinked legacy account can still remove its profile and private data',async()=>{const h=harness({request:{authUserId:null}});assert.equal((await h.run()).success,true);assert.equal(h.calls.some(x=>['get','ban','delete'].includes(x.kind)),false);});
await test('Auth-removed jobs resume cleanup without invoking native Auth again',async()=>{const h=harness({request:{state:'auth_removed',files:[]}});assert.equal((await h.run()).success,true);assert.equal(h.calls.some(x=>['get','ban','delete'].includes(x.kind)),false);});
await test('Failed native-removal verification and final cleanup stay retryable and explicit',async()=>{for(const name of['mark_admin_account_auth_removed','finish_admin_account_deletion']){const h=harness({errors:{[name]:{message:'offline'}}});await rejects(()=>h.run(),503,/remains restricted/);}});
console.log(`\n${passed} permanent deletion and authority checks passed. No real accounts or files were touched.`);
