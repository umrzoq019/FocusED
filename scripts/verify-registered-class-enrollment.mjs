import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { randomUUID } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
dotenv.config({path:'.env.local',quiet:true});
const accounts=JSON.parse(readFileSync('.codex-temp/qa-accounts.json','utf8'));
const config={auth:{persistSession:false,autoRefreshToken:false}};
const service=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,config);
const clients=[];
async function signIn(role){
  const client=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,config);
  const {error}=await client.auth.signInWithPassword({email:accounts[role].email,password:accounts[role].password});
  if(error)throw new Error('Disposable account sign-in failed.');
  clients.push(client);return client;
}
async function requireResult(request){const {data,error}=await request;if(error)throw new Error(error.message);return data;}
const teacher=await signIn('teacher'), student=await signIn('security');
const suffix=randomUUID().replaceAll('-','');
const ownClass='qa_enroll_'+suffix, otherClass='qa_enroll_other_'+suffix, invalidClass='qa_enroll_invalid_'+suffix;
const ownGroup='qa_enroll_group_'+suffix, otherGroup='qa_enroll_other_group_'+suffix, unlinked='qa_enroll_unlinked_'+suffix;
const results=[];
const check=(name,pass)=>{results.push({name,pass});writeFileSync('.codex-temp/registered-enrollment-results.json',JSON.stringify({passed:results.filter(r=>r.pass).length,total:results.length,results},null,2));console.log((pass?'PASS ':'FAIL ')+name);};
const enroll=(client,classId,studentId=accounts.security.profileId)=>client.rpc('enroll_class_student',{target_class:classId,target_student:studentId});
try{
  await requireResult(service.from('community_groups').insert([
    {id:ownGroup,name:'Disposable enrollment group',owner_id:accounts.teacher.profileId,owner_name:'QA teacher',is_private:true,password:'Disposable-only'},
    {id:otherGroup,name:'Disposable other-owner group',owner_id:accounts.admin.profileId,owner_name:'QA admin',is_private:true,password:'Disposable-only'},
  ]));
  await requireResult(service.from('classes').insert([
    {id:ownClass,name:'Disposable enrollment class',subject:'Mathematics',teacher_id:accounts.teacher.profileId,teacher_name:'QA teacher',code:'QA'+suffix.slice(0,12),group_chat_id:ownGroup},
    {id:otherClass,name:'Disposable other-owner class',subject:'Mathematics',teacher_id:accounts.admin.profileId,teacher_name:'QA admin',code:'QB'+suffix.slice(0,12),group_chat_id:otherGroup},
    {id:invalidClass,name:'Disposable invalid-group class',subject:'Mathematics',teacher_id:accounts.teacher.profileId,teacher_name:'QA teacher',code:'QC'+suffix.slice(0,12),group_chat_id:otherGroup},
  ]));
  await requireResult(service.from('users').insert({id:unlinked,first_name:'Disposable',surname:'Unlinked',username:unlinked,email:unlinked+'@example.invalid',password_hash:'non-authenticating-disposable-test',role:'student'}));
  check('Owned teacher can enroll a registered student',!(await enroll(teacher,ownClass)).error);
  check('Repeated enrollment is idempotent',!(await enroll(teacher,ownClass)).error);
  const memberships=await requireResult(service.from('class_students').select('user_id,name').eq('class_id',ownClass));
  check('Roster stores one real student identity and actual name',memberships.length===1 && memberships[0].user_id===accounts.security.profileId && !memberships[0].user_id.startsWith('manual_') && !!memberships[0].name);
  const classes=await requireResult(student.from('classes').select('id').eq('id',ownClass));
  check('Enrolled account can open classroom',classes.length===1);
  const groups=await requireResult(student.from('community_groups').select('id').eq('id',ownGroup));
  check('Enrolled account can open private class community',groups.length===1);
  check('Teacher cannot enroll students in another owner classroom',!!(await enroll(teacher,otherClass)).error);
  check('Student cannot call teacher enrollment',!!(await enroll(student,ownClass,accounts.student.profileId)).error);
  check('Placeholder identity is rejected',!!(await enroll(teacher,ownClass,'manual_'+suffix)).error);
  check('Profile without native Auth account is rejected',!!(await enroll(teacher,ownClass,unlinked)).error);
  check('Parent account is rejected as a student',!!(await enroll(teacher,ownClass,accounts.parent.profileId)).error);
  check('Teacher account is rejected as a student',!!(await enroll(teacher,ownClass,accounts.teacher.profileId)).error);
  check('Class enrollment remains usable when its optional private group is unrelated',!(await enroll(teacher,invalidClass,accounts.student.profileId)).error);
  const invalidRoster=await requireResult(service.from('class_students').select('id').eq('class_id',invalidClass));
  const unrelatedMembership=await requireResult(service.from('community_group_members').select('id').eq('group_id',otherGroup).eq('user_id',accounts.student.profileId));
  check('Unrelated discussion is inaccessible while classroom membership is saved',invalidRoster.length===1 && unrelatedMembership.length===0);
  const anonymous=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,config);
  check('Anonymous enrollment is forbidden',!!(await enroll(anonymous,ownClass)).error);
}catch(error){check('Verification completed without unexpected failure',false);console.error(error.message);}
finally{
  const classDelete=await service.from('classes').delete().in('id',[ownClass,otherClass,invalidClass]).in('teacher_id',[accounts.teacher.profileId,accounts.admin.profileId]);
  const groupDelete=await service.from('community_groups').delete().in('id',[ownGroup,otherGroup]).in('owner_id',[accounts.teacher.profileId,accounts.admin.profileId]);
  const profileDelete=await service.from('users').delete().eq('id',unlinked).is('auth_user_id',null);
  check('Disposable enrollment fixtures removed',!classDelete.error&&!groupDelete.error&&!profileDelete.error);
  for(const client of clients)await client.auth.signOut({scope:'local'});
}
if(results.some(result=>!result.pass))process.exitCode=1;
