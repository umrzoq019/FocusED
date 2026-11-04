/** Explicit, disposable native Supabase QA. No originals are edited/deleted.
 * Run after applying the reviewed migration: node scripts/verify-admin-permanent-deletion.mjs --run
 * Recovery: node scripts/verify-admin-permanent-deletion.mjs --cleanup
 * This exercises real Auth, Storage and SQL through the production helper, not a
 * replacement in-memory purge. HTTP/UI deployment QA remains a separate check.
 */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import * as primary from '../app/lib/primary-admin.mjs';
dotenv.config({path:'.env.local',quiet:true});
const mode=process.argv[2];
if(!['--run','--cleanup'].includes(mode))throw new Error('Use --run or --cleanup explicitly.');
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
if(new URL(url).hostname!=='ibizdudgcrimzqmhzpui.supabase.co')throw new Error('Unexpected Supabase project; no fixture action was performed.');
const options={auth:{persistSession:false,autoRefreshToken:false}}, admin=createClient(url,process.env.SUPABASE_SERVICE_ROLE_KEY||process.env.SUPABASE_SECRET_KEY,options);
const ledgerPath='.codex-temp/admin-permanent-deletion-ledger.json',resultPath='.codex-temp/admin-permanent-deletion-results.json';
const columns='id,auth_user_id,username,email,first_name,surname,role,is_primary_admin,admin_permissions,disabled_at,is_premium,badges,avatar,study_plans,bio,language,vision_mode,xp,level,streak,telegram_id';
const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const checked=async(query,label)=>{const r=await query;if(r.error)throw new Error(label+' failed ('+(r.error.code||r.error.status||'unavailable')+').');return r.data;};
const profiles=async()=>checked(admin.from('users').select(columns).order('id'),'Profile preservation snapshot');
let ledger;
const save=()=>writeFileSync(ledgerPath,JSON.stringify(ledger,null,2),{mode:0o600});
const proof=(name)=>{ledger.passed.push(name);save();console.log('PASS '+name);};
const ownsId=id=>typeof id==='string'&&id.startsWith(ledger.prefix+'_');
const fixturePerson=row=>ledger.people.some(person=>person.authUserId===row.id||person.profileId===row.id||person.email===row.email);
async function preserve(){const now=await profiles();const kept=now.filter(row=>!fixturePerson(row));assert.equal(digest(kept),ledger.originalProfileDigest,'Original account/profile data changed during QA.');}
async function cleanup(){
 if(!ledger||ledger.project!=='ibizdudgcrimzqmhzpui'||!/^qa_purge_[a-z0-9]{8}$/.test(ledger.prefix))throw new Error('Invalid fixture ledger; cleanup refused.');
 for(const person of ledger.people){
  if(!person.email.startsWith(ledger.prefix+'.')||!person.email.endsWith('@example.invalid')||!person.username.startsWith(ledger.prefix+'_'))throw new Error('Fixture identity guard failed.');
  // Recover a lost createUser response through its unique nonce-owned profile.
  // Do not enumerate or touch unrelated native identities.
  if(!person.authUserId){
   const found=await checked(admin.from('users').select('id,auth_user_id,username,email,is_primary_admin').eq('email',person.email).maybeSingle(),'Recover fixture create response');
   if(found){if(found.username!==person.username||found.is_primary_admin||!found.auth_user_id)throw new Error('Recovered fixture ownership could not be verified.');person.profileId=found.id;person.authUserId=found.auth_user_id;save();}
  }
  const auth=person.authUserId?await admin.auth.admin.getUserById(person.authUserId):null;
  if(auth?.data?.user&&auth.data.user.email!==person.email)throw new Error('Fixture Auth identity changed; cleanup refused.');
  if(auth?.error&&auth.error.status!==404&&auth.error.code!=='user_not_found')throw new Error('Fixture Auth lookup unavailable; cleanup retained.');
 }
 // Exact owned IDs only. No bulk prefix deletes or original classroom mutations.
 for(const [table,id]of ledger.ownedRows){
  if(!ownsId(id))throw new Error('Fixture content identity guard failed.');
  await checked(admin.from(table).delete().eq('id',id),'Cleanup '+table);
 }
 for(const file of ledger.files){
  if(!ledger.people.some(person=>file.path.startsWith(person.profileId+'/')))throw new Error('Fixture file identity guard failed.');
  const removed=await admin.storage.from(file.bucket).remove([file.path]);if(removed.error)throw new Error('Fixture file cleanup unavailable.');
 }
 for(const person of ledger.people){
  if(person.profileId){
   const profile=await checked(admin.from('users').select('id,username,email,is_primary_admin').eq('id',person.profileId).maybeSingle(),'Fixture cleanup profile');
   if(profile&&(profile.username!==person.username||profile.email!==person.email||profile.is_primary_admin))throw new Error('Fixture profile changed; cleanup refused.');
   await checked(admin.from('admin_account_deletions').delete().eq('profile_id',person.profileId),'Deletion audit fixture cleanup');
  }
  if(person.authUserId){const removed=await admin.auth.admin.deleteUser(person.authUserId,false);if(removed.error&&removed.error.status!==404&&removed.error.code!=='user_not_found')throw new Error('Fixture native Auth cleanup unavailable.');}
  if(person.profileId)await checked(admin.from('users').delete().eq('id',person.profileId),'Fixture profile cleanup');
  await checked(admin.from('auth_account_links').delete().eq('token',person.linkToken),'Fixture account handoff cleanup');
 }
 await preserve();
 unlinkSync(ledgerPath);
}
if(mode==='--cleanup'){
 if(!existsSync(ledgerPath))throw new Error('No tracked account deletion QA fixture exists.');
 ledger=JSON.parse(readFileSync(ledgerPath,'utf8'));await cleanup();console.log('Tracked fixture removed; original profiles preserved.');
}else{
 if(existsSync(ledgerPath))throw new Error('An earlier fixture is tracked. Run --cleanup before starting another verification.');
 const primaryRows=await checked(admin.from('users').select(columns).eq('is_primary_admin',true),'Primary authority migration');
 assert.equal(primaryRows.length,1);const main=primaryRows[0];assert.equal(main.role,'admin');assert.equal(main.disabled_at,null);assert.equal(main.username,'venerable');assert.equal(main.email.toLowerCase(),'umrzoqprimqulov48@gmail.com');
 const mainNative=await admin.auth.admin.getUserById(main.auth_user_id);assert.equal(mainNative.error,null);assert.equal(mainNative.data.user.email.toLowerCase(),main.email.toLowerCase());
 mkdirSync('.codex-temp',{recursive:true});
 ledger={project:'ibizdudgcrimzqmhzpui',prefix:'qa_purge_'+randomBytes(4).toString('hex'),createdAt:new Date().toISOString(),originalProfileDigest:digest(await profiles()),people:[],ownedRows:[],files:[],passed:[]};save();
 let failure;
 try{
  const require=createRequire(import.meta.url),swc=require('next/dist/build/swc');await swc.loadBindings();
  class AuthError extends Error{constructor(message,status){super(message);this.status=status;}}
  const module={exports:{}};const code=(await swc.transform(readFileSync('app/lib/admin-account-deletion.js','utf8'),{filename:'app/lib/admin-account-deletion.js',jsc:{parser:{syntax:'ecmascript'}},module:{type:'commonjs'}})).code;
  vm.runInNewContext(code,{module,exports:module.exports,Map,require:name=>name==='node:crypto'?require(name):name.includes('serverAuth')?{AuthError}:name.includes('primary-admin')?primary:(()=>{throw new Error('Unexpected helper dependency.');})()});
  const purge=module.exports.permanentlyDeleteAccount;
  async function person(label,role){
   const p={email:`${ledger.prefix}.${label}@example.invalid`,username:`${ledger.prefix}_${label}`,linkToken:randomUUID(),password:'QAa9!'+randomBytes(24).toString('base64url')};ledger.people.push(p);save();
   await checked(admin.from('auth_account_links').insert({token:p.linkToken,email:p.email,approved_role:role}),'Prepare fixture identity');
   const native=await admin.auth.admin.createUser({email:p.email,password:p.password,email_confirm:true,user_metadata:{first_name:'Disposable',surname:'QA',username:p.username,account_link_token:p.linkToken}});
   if(native.error||!native.data?.user)throw new Error('Fixture account creation failed.');
   p.authUserId=native.data.user.id;p.profileId=p.authUserId;save();
   p.profile=await checked(admin.from('users').select(columns).eq('auth_user_id',p.authUserId).single(),'Fixture profile linkage');
   assert.equal(p.profile.username,p.username);assert.equal(p.profile.role,role);save();return p;
  }
  const actor=await person('a','admin'),target=await person('t','teacher'),peer=await person('p','student'),secondary=await person('s','admin');
  // Keep native RPC error diagnostics visible in QA without exposing account data.
  const nativeRpc=admin.rpc.bind(admin);
  admin.rpc=async(name,args)=>{const response=await nativeRpc(name,args);if(response.error&&name==='mark_admin_account_auth_removed')console.error('Deletion mark diagnostic:',response.error.code||'unknown',response.error.message||'unavailable');return response;};
  const auth={admin,profile:actor.profile};
  const adminBrowser=createClient(url,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,options);
  const signedAdmin=await adminBrowser.auth.signInWithPassword({email:actor.email,password:actor.password});if(signedAdmin.error)throw new Error('Secondary fixture admin sign-in failed.');
  const beforeCredits=await checked(admin.from('user_credits').select('credits').eq('user_id',secondary.profileId).single(),'Administrator credit baseline');
  const directCredits=await adminBrowser.from('user_credits').update({credits:999999}).eq('user_id',secondary.profileId);assert.ok(directCredits.error);
  assert.deepEqual(await checked(admin.from('user_credits').select('credits').eq('user_id',secondary.profileId).single(),'Protected credit readback'),beforeCredits);
  proof('Signed secondary administrator cannot bypass account controls through direct balance REST writes');
  async function row(table,suffix,data){const id=ledger.prefix+'_'+suffix;ledger.ownedRows.push([table,id]);save();await checked(admin.from(table).insert({id,...data}),'Seed fixture '+table);return id;}
  const groupId=await row('community_groups','g',{owner_id:target.profileId,owner_name:'Disposable QA',name:'Disposable private group',is_private:true});
  const classId=await row('classes','c',{name:'Disposable preservation classroom',subject:'QA',teacher_id:target.profileId,teacher_name:'Disposable QA',code:randomBytes(5).toString('hex').toUpperCase(),group_chat_id:groupId});
  await checked(admin.from('class_students').insert({class_id:classId,user_id:peer.profileId,name:'Peer QA'}),'Seed peer membership');
  const space=await row('community_spaces','sp',{name:'Disposable approved private group',creator_id:target.profileId,is_public:false});
  await checked(admin.from('community_memberships').insert([{group_id:space,user_id:target.profileId,role:'owner'},{group_id:space,user_id:peer.profileId,role:'member'}]),'Seed approved memberships');
  const parentMessage=await row('community_messages','m',{group_id:space,author_id:target.profileId,body:'Disposable private author payload'});
  const reply=await row('community_messages','r',{group_id:space,author_id:peer.profileId,body:'Preserve peer reply',reply_to:parentMessage});
  const legacyPost=await row('uni_posts','post',{author_id:target.profileId,author_name:'Disposable QA',author_avatar:'QA',title:'Disposable application',content:'Private application context',edu_level:'A-levels',university:'Disposable University',type:'application',status:'applied',tags:['private'],attachments:[],likes:[peer.profileId]});
  const legacyReply=await row('post_comments','reply',{post_id:legacyPost,author_id:peer.profileId,author_name:'Peer QA',text:'Preserve the peer response'});
  const peerPost=await row('uni_posts','peer_post',{author_id:peer.profileId,author_name:'Peer QA',title:'Peer post',content:'Preserve the peer post',edu_level:'SAT',university:'Peer University',type:'discussion',status:'studying'});
  await row('messages','dm',{from_id:target.profileId,from_name:'Disposable QA',from_avatar:'QA',to_id:peer.profileId,text:'Delete disposable DM',is_group:false});
  await row('user_notes','n',{user_id:target.profileId,title:'Disposable private note',content:'Remove me'});
  const recycleId=await row('bin','b',{owner_id:target.profileId,type:'note',data:{title:'Disposable recycled private content'}});
  await checked(admin.from('applicant_workspaces').insert({user_id:target.profileId,payload:{bio:'Disposable private admissions data'}}),'Seed private applicant record');
  await checked(admin.from('tutor_conversations').insert({user_id:target.profileId,title:'Disposable QA history',messages:[{role:'user',content:'Disposable question'}]}),'Seed private AI history');
  const client=createClient(url,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,options),signed=await client.auth.signInWithPassword({email:target.email,password:target.password});
  if(signed.error)throw new Error('Fixture sign-in proof failed.');
  const file={bucket:'applicant_records',path:target.profileId+'/qa-owned.txt'};ledger.files.push(file);save();
  const uploaded=await client.storage.from(file.bucket).upload(file.path,new TextEncoder().encode('Disposable QA file'),{contentType:'text/plain'});if(uploaded.error)throw new Error('Native private fixture upload failed.');
  const sharedFile={bucket:'course_materials',path:target.profileId+'/qa-shared.txt'};ledger.files.push(sharedFile);save();
  const sharedBytes=new TextEncoder().encode('Preserve these exact shared teaching bytes.');
  const sharedUpload=await client.storage.from(sharedFile.bucket).upload(sharedFile.path,sharedBytes,{contentType:'text/plain'});if(sharedUpload.error)throw new Error('Native shared fixture upload failed.');
  const liveTarget=await checked(admin.from('users').select(columns).eq('id',target.profileId).single(),'Fixture before cleanup');
  proof('Native fixtures created without email delivery or AI/provider calls');
  const escalation=await admin.from('users').update({is_primary_admin:true}).eq('id',peer.profileId);assert.ok(escalation.error);proof('Service profile writes cannot assign another primary administrator');
  const anonymous=createClient(url,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,options);
  const denied=await anonymous.rpc('begin_admin_account_deletion',{p_actor_id:actor.profileId,p_profile_id:target.profileId,p_username:target.username});assert.ok(denied.error);proof('Browser-anonymous roles cannot invoke privileged purge RPCs');
  await assert.rejects(()=>purge(auth,secondary.profile,'DELETE',secondary.username),error=>error.status===403);proof('Secondary administrators cannot permanently delete another administrator');
  await assert.rejects(()=>purge(auth,liveTarget,'DELETE',target.username),error=>error.status===409&&/shared teaching files/i.test(error.message));
  const afterRefusal=await checked(admin.from('users').select(columns).eq('id',target.profileId).single(),'Shared-asset refusal preserves profile');assert.deepEqual(afterRefusal,liveTarget);
  const stillNative=await admin.auth.admin.getUserById(target.authUserId);assert.equal(stillNative.error,null);
  const sharedReadback=await admin.storage.from(sharedFile.bucket).download(sharedFile.path);if(sharedReadback.error)throw new Error('Shared teaching file unavailable after refusal.');assert.equal(digest(Array.from(new Uint8Array(await sharedReadback.data.arrayBuffer()))),digest(Array.from(sharedBytes)));
  assert.equal((await checked(admin.from('class_students').select('user_id').eq('class_id',classId),'Classmate remains after refusal')).some(r=>r.user_id===peer.profileId),true);
  proof('Shared teaching assets block deletion before restriction, preserving account, file and classmate');
  const removeShared=await admin.storage.from(sharedFile.bucket).remove([sharedFile.path]);if(removeShared.error)throw new Error('Disposable shared fixture removal failed.');
  const result=await purge(auth,liveTarget,'DELETE',target.username);assert.equal(result.accountDeleted,true);assert.equal(result.transferredClasses,1);assert.equal(result.transferredGroups,1);
  const removedAuth=await admin.auth.admin.getUserById(target.authUserId);assert.ok(removedAuth.error?.status===404||removedAuth.error?.code==='user_not_found');
  assert.equal(await checked(admin.from('users').select('id').eq('id',target.profileId).maybeSingle(),'Deleted profile absence'),null);proof('Native Auth identity and original profile are hard-deleted');
  for(const table of['user_notes','applicant_workspaces','tutor_conversations','user_credits']){assert.equal((await checked(admin.from(table).select('user_id').eq('user_id',target.profileId),'Private account cleanup '+table)).length,0);}
  assert.equal((await checked(admin.from('bin').select('id').eq('id',recycleId),'Recycled private content absence')).length,0);
  assert.equal((await checked(admin.from('messages').select('id').eq('id',ledger.prefix+'_dm'),'DM payload absence')).length,0);
  const remaining=await admin.storage.from(file.bucket).list(target.profileId);if(remaining.error)throw new Error('Native file removal readback failed.');assert.equal(remaining.data.length,0);proof('Private admissions, AI history, notes, credits, DM payload and stored file are removed');
  const classroom=await checked(admin.from('classes').select('teacher_id').eq('id',classId).single(),'Preserved classroom');assert.equal(classroom.teacher_id,actor.profileId);
  assert.equal((await checked(admin.from('class_students').select('user_id').eq('class_id',classId),'Preserved classmate')).some(r=>r.user_id===peer.profileId),true);
  assert.equal((await checked(admin.from('community_memberships').select('role').eq('group_id',space).eq('user_id',actor.profileId).single(),'Transferred approved owner')).role,'owner');
  const messages=await checked(admin.from('community_messages').select('id,author_id,body,reply_to,removed_at').eq('group_id',space),'Preserved reply chain');
  assert.equal(messages.find(r=>r.id===parentMessage).author_id,null);assert.ok(messages.find(r=>r.id===parentMessage).removed_at);assert.equal(messages.find(r=>r.id===reply).body,'Preserve peer reply');assert.equal(messages.find(r=>r.id===reply).reply_to,parentMessage);proof('Shared classroom, classmate membership and other members’ replies survive with transferred management');
  const removedPost=await checked(admin.from('uni_posts').select('id,author_id,author_name,author_avatar,title,content,edu_level,university,type,status,tags,attachments,likes').eq('id',legacyPost).single(),'Anonymized legacy post');
  assert.equal(removedPost.author_id,'deleted-user');assert.equal(removedPost.author_name,'Deleted user');assert.equal(removedPost.author_avatar,'');assert.equal(removedPost.title,'Removed post');assert.equal(removedPost.content,'Post removed with its author account.');
  for(const key of ['edu_level','university','type','status'])assert.equal(removedPost[key],null);assert.deepEqual(removedPost.tags,[]);assert.deepEqual(removedPost.attachments,[]);assert.deepEqual(removedPost.likes,[peer.profileId]);
  const preservedComment=await checked(admin.from('post_comments').select('post_id,author_id,text').eq('id',legacyReply).single(),'Preserved legacy post reply');assert.deepEqual(preservedComment,{post_id:legacyPost,author_id:peer.profileId,text:'Preserve the peer response'});
  const untouchedPeerPost=await checked(admin.from('uni_posts').select('author_id,title,content,edu_level,university,type,status').eq('id',peerPost).single(),'Unchanged peer post');assert.deepEqual(untouchedPeerPost,{author_id:peer.profileId,title:'Peer post',content:'Preserve the peer post',edu_level:'SAT',university:'Peer University',type:'discussion',status:'studying'});proof('Removed legacy posts clear application details while preserving another user’s reply and unrelated post');
  const mainContext={admin,profile:main};assert.equal((await purge(mainContext,secondary.profile,'DELETE',secondary.username)).success,true);proof('Verified primary administrator can permanently delete another disposable administrator');
  await preserve();proof('All original profile records remain byte-for-byte unchanged');
 }catch(error){failure=error;}
 try{await cleanup();}catch(error){failure=failure||error;}
 writeFileSync(resultPath,JSON.stringify({ok:!failure,at:new Date().toISOString(),passed:ledger.passed,fixtureCleaned:!existsSync(ledgerPath),originalProfilesPreserved:!existsSync(ledgerPath),error:failure?.message||null},null,2));
 if(failure)throw failure;
 console.log('Native account deletion QA passed; disposable data removed and original users preserved.');
}
