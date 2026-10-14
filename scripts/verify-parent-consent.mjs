import dotenv from 'dotenv';
import {createClient} from '@supabase/supabase-js';
import {randomUUID,randomBytes} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
dotenv.config({path:'.env.local',quiet:true});
const options={auth:{persistSession:false,autoRefreshToken:false}},url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const admin=createClient(url,process.env.SUPABASE_SERVICE_ROLE_KEY||process.env.SUPABASE_SECRET_KEY,options);
const path='.codex-temp/qa-accounts.json',accounts=JSON.parse(readFileSync(path,'utf8'));
if(!accounts.parent){
  const email='focused.qa.parent.'+randomBytes(8).toString('hex')+'@example.com',password='FocusQA9!'+randomBytes(24).toString('base64url'),token=randomUUID();
  const {error:linkError}=await admin.from('auth_account_links').insert({token,email,approved_role:'parent'});
  if(linkError)throw new Error('Disposable parent preparation failed.');
  const {data,error}=await admin.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{first_name:'FocusED',surname:'Parent QA',username:'qa_parent_'+randomBytes(4).toString('hex'),account_link_token:token}});
  if(error)throw new Error('Disposable parent creation failed.');
  accounts.parent={email,password,profileId:data.user.id,authUserId:data.user.id};
  writeFileSync(path,JSON.stringify(accounts,null,2),{mode:0o600});
}
const sessions=[];
async function clientFor(key){const client=createClient(url,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,options);const {error}=await client.auth.signInWithPassword({email:accounts[key].email,password:accounts[key].password});if(error)throw new Error('Disposable sign-in failed.');sessions.push(client);return client;}
const results=[],check=(name,pass)=>results.push({name,pass}),must=async query=>{const result=await query;if(result.error)throw new Error('Consent fixture operation failed ('+result.error.code+').');return result.data;};
const parent=await clientFor('parent'),student=await clientFor('security'),teacher=await clientFor('teacher'),administrator=await clientFor('admin'),anon=createClient(url,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,options);
let linkId;
try{
  const link=await must(parent.from('parent_student_links').insert({parent_id:accounts.parent.profileId,student_id:accounts.security.profileId}).select('*').single());linkId=link.id;
  check('Parent can request pending student consent',link.status==='pending'&&link.responded_at===null);
  const {error:forgedApproval}=await parent.from('parent_student_links').update({status:'approved'}).eq('id',link.id);check('Parent cannot forge student approval',!!forgedApproval);
  const {data:approved,error:approvalError}=await student.from('parent_student_links').update({status:'approved'}).eq('id',link.id).select('*').single();check('Student can approve access with server timestamp',!approvalError&&approved?.status==='approved'&&!!approved.responded_at&&approved.created_at===link.created_at);
  const {data:parentProfiles}=await parent.from('users').select('id,email').eq('id',accounts.security.profileId);check('Consent does not expose raw student profile',parentProfiles?.length===0);
  const {data:parentClasses}=await parent.from('classes').select('id');check('Consent does not expose raw classrooms',parentClasses?.length===0);
  const {data:parentPapers}=await parent.from('student_papers').select('id');check('Consent does not expose raw assessment papers',parentPapers?.length===0);
  const {data:otherLinks}=await teacher.from('parent_student_links').select('id').eq('id',link.id);check('Unrelated teacher cannot read consent',otherLinks?.length===0);
  const {error:reassignError}=await parent.from('parent_student_links').update({student_id:accounts.student.profileId}).eq('id',link.id);check('Participants cannot reassign consent identity',!!reassignError);
  const {data:revoked,error:revocationError}=await student.from('parent_student_links').update({status:'revoked'}).eq('id',link.id).select('status').single();check('Student can revoke approved parent access',!revocationError&&revoked?.status==='revoked');
  const {error:studentRerequest}=await student.from('parent_student_links').update({status:'pending'}).eq('id',link.id);check('Student cannot issue a parent rerequest',!!studentRerequest);
  const {data:pending,error:rerequestError}=await parent.from('parent_student_links').update({status:'pending'}).eq('id',link.id).select('status,responded_at').single();check('Parent can request fresh consent after revocation',!rerequestError&&pending?.status==='pending'&&pending.responded_at===null);
  const {data:deleted}=await parent.from('parent_student_links').delete().eq('id',link.id).select('id');check('Parent cannot delete consent history',deleted?.length===0);
  const {data:anonymousLinks,error:anonError}=await anon.from('parent_student_links').select('id');check('Anonymous consent reads denied',!!anonError||anonymousLinks?.length===0);
  const {data:adminApproved,error:adminError}=await administrator.from('parent_student_links').update({status:'approved'}).eq('id',link.id).select('status').single();check('User-management administrator can manage consent',!adminError&&adminApproved?.status==='approved');
}finally{
  if(linkId)await admin.from('parent_student_links').delete().eq('id',linkId).eq('parent_id',accounts.parent.profileId).eq('student_id',accounts.security.profileId);
  for(const client of sessions)await client.auth.signOut({scope:'local'});
}
console.log(JSON.stringify({passed:results.filter(row=>row.pass).length,total:results.length,results},null,2));
if(results.some(row=>!row.pass))process.exitCode=1;
