// Real Auth/RPC QA, exact disposable IDs only; supports interrupted-run cleanup.
import assert from 'node:assert/strict';
import { randomBytes, randomUUID, createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, existsSync, unlinkSync } from 'node:fs';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
const mode=process.argv[2];
assert.ok(['--baseline','--run','--cleanup'].includes(mode),'Use --baseline, --run or --cleanup explicitly.');
dotenv.config({path:process.env.FOCUSED_ENV_FILE||'.env.local',quiet:true});
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
assert.equal(new URL(url).hostname,'ibizdudgcrimzqmhzpui.supabase.co');
const options={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
const admin=createClient(url,process.env.SUPABASE_SERVICE_ROLE_KEY,options);
const ledgerPath='.codex-temp/classroom-membership-ledger.json',resultPath='.codex-temp/classroom-membership-results.json';
mkdirSync('.codex-temp',{recursive:true});
const report={mode,checks:[],cleaned:false,preserved:false};
const digest=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const checked=async(q,label)=>{const r=await q;if(r.error)throw Error(label+': '+r.error.message);return r.data;};
const snapshots=async()=>{
 const result={};
 for(const table of ['users','classes','class_students','class_teachers','community_groups','community_group_members']){
  const r=await admin.from(table).select('*',{count:'exact'}).order(table==='class_teachers'?'class_id':'id').limit(2000);
  assert.ok(!r.error&&r.count===r.data.length,'Snapshot incomplete: '+table);
  result[table]=digest(r.data);
 }
 return result;
};
let ledger;
const save=()=>writeFileSync(ledgerPath,JSON.stringify(ledger,null,2),{mode:0o600});
const pass=name=>{report.checks.push(name);console.log('PASS '+name);};
const own=id=>typeof id==='string'&&id.startsWith(ledger.prefix+'_');
async function cleanup(){
 assert.match(ledger.prefix,/^qa_cj_[a-f0-9]{8}$/);assert.equal(ledger.project,'ibizdudgcrimzqmhzpui');
 for(const person of ledger.people){
  assert.equal(person.email,`${ledger.prefix}.${person.label}@example.invalid`);
  if(!person.id){const p=await checked(admin.from('users').select('id,auth_user_id,email,username').eq('email',person.email).maybeSingle(),'Recover fixture');if(p){assert.equal(p.username,person.username);assert.equal(p.id,p.auth_user_id);person.id=p.id;save();}}
  if(person.id){const r=await admin.auth.admin.getUserById(person.id);if(r.data?.user){assert.equal(r.data.user.email,person.email);assert.equal(r.data.user.user_metadata?.focused_qa_nonce,person.nonce);}else assert.ok(r.error?.status===404);}
 }
 for(const item of ledger.classes){assert.ok(own(item.id));const row=await checked(admin.from('classes').select('teacher_id').eq('id',item.id).maybeSingle(),'Class cleanup guard');if(row)assert.equal(row.teacher_id,ledger.people[0].id);await checked(admin.from('classes').delete().eq('id',item.id).eq('teacher_id',ledger.people[0].id),'Class cleanup');}
 for(const item of ledger.groups){assert.ok(own(item.id));const row=await checked(admin.from('community_groups').select('owner_id').eq('id',item.id).maybeSingle(),'Group cleanup guard');if(row)assert.equal(row.owner_id,item.owner);await checked(admin.from('community_groups').delete().eq('id',item.id).eq('owner_id',item.owner),'Group cleanup');}
 for(const person of ledger.people){if(person.id){await checked(admin.from('user_credits').delete().eq('user_id',person.id),'Credits cleanup');await checked(admin.from('users').delete().eq('id',person.id).eq('email',person.email),'Profile cleanup');const r=await admin.auth.admin.deleteUser(person.id);assert.ok(!r.error||r.error.status===404);}await checked(admin.from('auth_account_links').delete().eq('token',person.nonce).eq('email',person.email),'Handoff cleanup');}
 assert.deepEqual(await snapshots(),ledger.original,'Original account/classroom records changed.');report.preserved=true;report.cleaned=true;unlinkSync(ledgerPath);
}
try{
 if(mode==='--cleanup'){ledger=JSON.parse(readFileSync(ledgerPath,'utf8'));await cleanup();}
 else{
  assert.ok(!existsSync(ledgerPath),'Recover the existing fixture with --cleanup first.');
  ledger={project:'ibizdudgcrimzqmhzpui',prefix:'qa_cj_'+randomBytes(4).toString('hex'),original:await snapshots(),people:[],classes:[],groups:[]};save();
  async function person(label,role){
   const p={label,nonce:randomUUID(),email:`${ledger.prefix}.${label}@example.invalid`,username:ledger.prefix+'_'+label,password:'QA9!'+randomBytes(24).toString('base64url')};ledger.people.push(p);save();
   await checked(admin.from('auth_account_links').insert({token:p.nonce,email:p.email,approved_role:role}),'Create handoff');
   const r=await admin.auth.admin.createUser({email:p.email,password:p.password,email_confirm:true,user_metadata:{username:p.username,first_name:'Disposable',surname:'Class QA',account_link_token:p.nonce,focused_qa_nonce:p.nonce}});
   assert.ok(!r.error&&r.data?.user?.id,'Create fixture native account');p.id=r.data.user.id;save();
   const profile=await checked(admin.from('users').select('role,auth_user_id').eq('id',p.id).single(),'Fixture linkage');assert.equal(profile.role,role);assert.equal(profile.auth_user_id,p.id);
   const client=createClient(url,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,options);const signed=await client.auth.signInWithPassword({email:p.email,password:p.password});assert.ok(!signed.error&&signed.data?.session);return {p,client};
  }
  const teacher=await person('t','teacher'),student=await person('s','student');
  async function group(label,owner=teacher.p.id,isPrivate=true){const id=ledger.prefix+'_g_'+label;ledger.groups.push({id,owner});save();await checked(admin.from('community_groups').insert({id,owner_id:owner,owner_name:'Disposable QA',name:'Disposable classroom discussion',is_private:isPrivate,password:'QA-only'}),'Create group');return id;}
  const valid=await group('valid'),mismatch=await group('mismatch',student.p.id),shared=await group('shared'),publicGroup=await group('public',teacher.p.id,false);
  async function classroom(label,groupId){const id=ledger.prefix+'_c_'+label,code='Q'+randomBytes(5).toString('hex').slice(0,5).toUpperCase();ledger.classes.push({id,code,label});save();await checked(teacher.client.from('classes').insert({id,code,name:'Disposable join verification',subject:'QA',teacher_id:teacher.p.id,teacher_name:'QA Teacher',group_chat_id:groupId}),'Create class');return {id,code,label,groupId};}
  const cases=[await classroom('valid',valid),await classroom('missing',ledger.prefix+'_g_missing'),await classroom('mismatch',mismatch),await classroom('shared',shared),await classroom('public',publicGroup)];
  await classroom('shared_peer',shared);
  const member=async(c,table='class_students')=>checked(admin.from(table).select('*').eq('class_id',c.id).eq('user_id',student.p.id),'Read fixture membership');
  if(mode==='--baseline'){
   const missing=cases[1];const join=await student.client.rpc('join_class_by_code',{class_code:missing.code});assert.equal(join.error?.code,'23503');assert.equal((await member(missing)).length,0);pass('Baseline reproduces missing-group foreign key rollback on student join');
   const add=await teacher.client.rpc('manage_classroom',{target_class:missing.id,requested_action:'add_member',details:{username:student.p.username,role:'student'}});assert.equal(add.error?.code,'22023');assert.match(add.error.message,/community.*unavailable/);pass('Baseline reproduces unavailable-community rejection on teacher username add');
  }else{
   for(const c of cases){
    const r=await student.client.rpc('join_class_by_code',{class_code:' '+c.code.toLowerCase()+' '});assert.equal(r.error,null,`${c.label} join`);assert.equal(r.data?.id,c.id);assert.equal((await member(c)).length,1);
    const repeat=await student.client.rpc('join_class_by_code',{class_code:c.code});assert.equal(repeat.error,null);assert.equal((await member(c)).length,1);
    const memberships=await checked(admin.from('community_group_members').select('group_id').eq('user_id',student.p.id),'Discussion access');assert.ok(memberships.every(row=>row.group_id===valid),'Unsafe discussion membership');
    pass(`Student code join and repeat succeed for ${c.label} discussion linkage without unrelated access`);
    await checked(admin.from('class_students').delete().eq('class_id',c.id).eq('user_id',student.p.id),'Reset fixture roster');
    for(const role of ['student','teacher','student']){const added=await teacher.client.rpc('manage_classroom',{target_class:c.id,requested_action:'add_member',details:{username:student.p.username.toUpperCase(),role}});assert.equal(added.error,null,`${c.label} username ${role}`);assert.equal(added.data.member.role,role);assert.equal((await member(c,role==='teacher'?'class_teachers':'class_students')).length,1);}
    const legacy=await teacher.client.rpc('enroll_class_student',{target_class:c.id,target_student:student.p.id});assert.equal(legacy.error,null,`${c.label} registered-student enrollment`);
    pass(`Teacher username add and classroom-role changes succeed for ${c.label} linkage`);
   }
   const groups=await checked(admin.from('community_group_members').select('group_id').eq('user_id',student.p.id),'Final group access');assert.deepEqual(groups.map(r=>r.group_id),[valid]);pass('Valid private discussion is preserved and missing/mismatched/shared/public groups remain inaccessible');
   const invalid=await student.client.rpc('join_class_by_code',{class_code:'NOPE!!'});assert.equal(invalid.error?.code,'22023');
   const anonymous=createClient(url,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,options);assert.ok((await anonymous.rpc('join_class_by_code',{class_code:cases[0].code})).error);
   const denied=await student.client.rpc('manage_classroom',{target_class:cases[0].id,requested_action:'add_member',details:{username:teacher.p.username,role:'teacher'}});assert.equal(denied.error?.code,'42501');
   const profile=await checked(admin.from('users').select('role').eq('id',student.p.id).single(),'Global role integrity');assert.equal(profile.role,'student');pass('Invalid/anonymous/unauthorized requests fail and classroom roles never elevate the global account');
  }
 }
}catch(error){report.error=error.message;process.exitCode=1;}
finally{if(ledger&&!report.cleaned)try{await cleanup();}catch(error){report.cleanupError=error.message;process.exitCode=1;}writeFileSync(resultPath,JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));}
