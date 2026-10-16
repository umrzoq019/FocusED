import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { randomUUID, randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
dotenv.config({path:'.env.local',quiet:true});
const url=process.env.NEXT_PUBLIC_SUPABASE_URL,options={auth:{persistSession:false,autoRefreshToken:false}};
const admin=createClient(url,process.env.SUPABASE_SERVICE_ROLE_KEY||process.env.SUPABASE_SECRET_KEY,options);
const anon=createClient(url,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,options);
const accountPath='.codex-temp/qa-accounts.json',accounts=JSON.parse(readFileSync(accountPath,'utf8'));
if(!accounts.security){
  const email='focused.qa.student.'+randomBytes(8).toString('hex')+'@example.com',password='FocusQA9!'+randomBytes(24).toString('base64url'),token=randomUUID();
  const {error:linkError}=await admin.from('auth_account_links').insert({token,email,approved_role:'student'});
  if(linkError)throw new Error('Could not prepare the disposable security account.');
  const {data,error}=await admin.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{first_name:'FocusED',surname:'Security QA',username:'qa_security_'+randomBytes(4).toString('hex'),account_link_token:token}});
  if(error)throw new Error('Could not create the disposable security account.');
  accounts.security={email,password,profileId:data.user.id,authUserId:data.user.id};
  writeFileSync(accountPath,JSON.stringify(accounts,null,2),{mode:0o600});
}
const results=[],sessions=[],storagePaths=[];
const check=(name,pass,detail)=>results.push({name,pass,...(detail?{detail}:{})});
const must=async(query,label)=>{const result=await query;if(result.error)throw new Error(label+' failed ('+result.error.code+').');return result.data;};
const clientFor=async key=>{
  const client=createClient(url,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,options);
  const {data,error}=await client.auth.signInWithPassword({email:accounts[key].email,password:accounts[key].password});
  check(key+' native verified session',!error&&!!data.session);
  if(error)throw new Error('Disposable QA sign-in failed.');
  sessions.push(client);return client;
};
const courseIds=Array.from({length:6},()=>randomUUID()),unitId=randomUUID(),lessonIds=[randomUUID(),randomUUID()],noteId='qa_note_'+randomUUID();
const secretKeys=['api_key','service_role_key','private_configuration','Secret_Value','refresh_token','db_password'].map(key=>'qa_'+randomUUID().replaceAll('-','')+'_'+key);
const securityId=accounts.security.profileId,classId='qa_security_'+randomUUID(),examId='qa_security_'+randomUUID(),messageId='qa_security_'+randomUUID(),postId='qa_security_'+randomUUID(),privatePostId='qa_security_'+randomUUID(),groupId='qa_security_'+randomUUID();
const forgedMessageId='qa_forged_'+randomUUID();
try{
  const profiles=await must(admin.from('users').select('id,auth_user_id,role,disabled_at'),'Profile inventory');
  check('Correct configured cloud project',new URL(url).hostname==='ibizdudgcrimzqmhzpui.supabase.co');
  check('All original and QA profiles linked to native Auth',profiles.length>=6&&profiles.every(row=>row.auth_user_id));
  for(const table of ['users','messages','student_papers','summatives','exams','uni_journeys','user_notes','auth_account_links']){
    const {data,error}=await anon.from(table).select(table==='users'?'id,password_hash':'*').limit(1);check('Anonymous private access denied: '+table,!!error||!data?.length);
  }
  for(const table of ['courses','prep_subjects','universities','system_settings']){
    const {error}=await anon.from(table).select('*').limit(1);check('Public catalogue readable: '+table,!error,error?.code);
  }
  const {data:publicSettings,error:settingsError}=await anon.from('system_settings').select('key');
  const secretPattern=/(^api_|api_?key|service_?role|private|secret|token|password)/i;
  check('Secrets and promocodes hidden publicly',!settingsError&&!(publicSettings||[]).some(row=>secretPattern.test(row.key)||/^promo/i.test(row.key)));
  await must(admin.from('system_settings').insert(secretKeys.map(key=>({key,value:'disposable-secret-fixture'}))),'Secret settings fixture');
  const student=await clientFor('security'),teacher=await clientFor('teacher'),administrator=await clientFor('admin');
  for(const [role,client,key] of [['student',student,'security'],['teacher',teacher,'teacher'],['admin',administrator,'admin']]){
    const profile=accounts[key],{data:own,error:ownError}=await client.from('users').select('id,role,email').eq('auth_user_id',profile.authUserId).single();
    check(role+' mapped profile readable',!ownError&&own?.id===profile.profileId);
    const {error:hashError}=await client.from('users').select('password_hash').eq('id',profile.profileId);check(role+' credential read denied',!!hashError);
    const {data:secrets,error:secretError}=await client.from('system_settings').select('key,value').in('key',secretKeys);check(role+' arbitrary secret settings unavailable',!secretError&&secrets?.length===0);
    const {data:directory,error:directoryError}=await client.rpc('user_directory');check(role+' scoped member directory',!directoryError&&directory?.length===(role==='admin'?profiles.filter(row=>!row.disabled_at).length:1)&&(role==='admin'||directory.every(row=>row.id===profile.profileId))&&!directory.some(row=>'email' in row||'password_hash' in row));
  }
  const {data:others}=await student.from('users').select('id').neq('id',securityId);check('Student cannot read other private profiles',others?.length===0);
  for(const [column,value] of [['role','admin'],['is_premium',true],['xp',9999],['admin_permissions',{can_manage_users:true}]]){
    const {error}=await student.from('users').update({[column]:value}).eq('id',securityId);check('Student cannot change privileged profile field: '+column,!!error);
  }
  for(const [rpc,args] of [['consume_ai_credit',{profile_id:securityId,credit_cost:-5}],['award_focus_points',{profile_id:securityId,points:100}],['redeem_promo',{profile_id:securityId,promo_code:'test'}]]){
    const {error}=await student.rpc(rpc,args);check('Browser cannot invoke privileged RPC: '+rpc,!!error);
  }
  await must(student.from('user_notes').insert({id:noteId,user_id:securityId,title:'Disposable verification note'}),'Own note save');
  const {data:otherNote}=await teacher.from('user_notes').select('id').eq('id',noteId);check('Private notes remain owner-only',otherNote?.length===0);
  const {error:forgedNoteError}=await student.from('user_notes').insert({id:'qa_forged_'+randomUUID(),user_id:accounts.teacher.profileId,title:'Forged owner'});check('Student cannot assign another note owner',!!forgedNoteError);
  const avatarPath=securityId+'/security-'+randomUUID()+'.txt';storagePaths.push({bucket:'avatars',path:avatarPath});
  const {error:avatarError}=await student.storage.from('avatars').upload(avatarPath,Buffer.from('FocusED disposable verification'),{contentType:'text/plain'});check('Own avatar upload allowed',!avatarError);
  const {error:upsertError}=await student.storage.from('avatars').upload(avatarPath,Buffer.from('Replaced disposable verification'),{contentType:'text/plain',upsert:true});check('Own avatar replacement allowed',!upsertError);
  const {error:otherAvatarError}=await teacher.storage.from('avatars').upload(avatarPath,Buffer.from('Forged replacement'),{contentType:'text/plain',upsert:true});check('Other user cannot overwrite an avatar',!!otherAvatarError);
  const essayPath=securityId+'/security-'+randomUUID()+'.txt';storagePaths.push({bucket:'essays',path:essayPath});
  const {error:essayError}=await student.storage.from('essays').upload(essayPath,Buffer.from('Private essay'),{contentType:'text/plain'});check('Own private essay upload allowed',!essayError);
  const {error:essayReadError}=await teacher.storage.from('essays').download(essayPath);check('Other user cannot read private essay',!!essayReadError);
  await must(teacher.from('classes').insert({id:classId,name:'Disposable security class',subject:'Math',teacher_id:accounts.teacher.profileId,teacher_name:'QA teacher',code:'QA'+randomBytes(8).toString('hex')}),'Class fixture');
  await must(teacher.from('summatives').insert({id:examId,class_id:classId,name:'Disposable rubric',questions:[{id:'q1',question:'2+2?',answer:'4',marks:10}],mark_scheme:{answer:'4'},total_marks:10,results_visible:false}),'Assessment fixture');
  const paperPath=securityId+'/'+examId+'/paper-'+randomUUID()+'.txt';storagePaths.push({bucket:'papers',path:paperPath});
  await must(student.storage.from('papers').upload(paperPath,Buffer.from('Private assessment submission'),{contentType:'text/plain'}),'Paper upload');
  const {error:teacherReadError}=await teacher.storage.from('papers').download(paperPath);check('Owning teacher can read uploaded assessment paper',!teacherReadError);
  const {error:anonPaperError}=await anon.storage.from('papers').download(paperPath);check('Anonymous cannot download an assessment paper',!!anonPaperError);
  const attachmentPath=securityId+'/messages/security-'+randomUUID()+'.txt';storagePaths.push({bucket:'attachments',path:attachmentPath});
  await must(student.storage.from('attachments').upload(attachmentPath,Buffer.from('Private message attachment'),{contentType:'text/plain'}),'Attachment upload');
  const attachment={bucket:'attachments',path:attachmentPath,name:'security.txt',type:'text/plain',size:26};
  const {error:beforeShareError}=await teacher.storage.from('attachments').download(attachmentPath);check('Unshared attachment remains owner-only',!!beforeShareError);
  await must(student.from('messages').insert({id:messageId,from_id:securityId,from_name:'QA security',to_id:accounts.teacher.profileId,text:'Disposable attachment',attachments:[attachment]}),'Message attachment save');
  const {error:recipientError}=await teacher.storage.from('attachments').download(attachmentPath);check('Message recipient can download referenced attachment',!recipientError);
  const {error:unrelatedError}=await administrator.storage.from('attachments').download(attachmentPath);check('Unrelated administrator cannot read private message attachment',!!unrelatedError);
  const {error:recipientEditError}=await teacher.from('messages').update({attachments:[]}).eq('id',messageId);check('Message recipient cannot replace sender attachments',!!recipientEditError);
  const {error:forgedMessageError}=await teacher.from('messages').insert({id:forgedMessageId,from_id:accounts.teacher.profileId,from_name:'QA teacher',to_id:accounts.admin.profileId,text:'Forged file reference',attachments:[attachment]});check('Another author cannot grant access by referencing someone else file',!!forgedMessageError);
  await must(student.from('messages').delete().eq('id',messageId),'Message deletion');
  const {data:remainingMessage,error:remainingMessageError}=await admin.from('messages').select('id').eq('id',messageId);
  check('Message deletion persists in cloud',!remainingMessageError&&remainingMessage?.length===0);
  const {error:afterDeleteError}=await teacher.storage.from('attachments').createSignedUrl(attachmentPath,300);check('Removing message revokes new signed attachment access',!!afterDeleteError);
  await must(student.from('community_groups').insert({id:groupId,owner_id:securityId,owner_name:'QA security',name:'Disposable private group',is_private:true,password:'qa-only'}),'Private group fixture');
  await must(student.from('uni_posts').insert({id:privatePostId,author_id:securityId,author_name:'QA security',group_id:groupId,title:'Disposable private post',content:'Private audience',attachments:[attachment],type:'resource',edu_level:'Bachelor',status:null}),'Private post fixture');
  const {error:privatePostError}=await teacher.storage.from('attachments').createSignedUrl(attachmentPath,300);check('Private community attachment blocks new nonmember access',!!privatePostError);
  await must(student.from('uni_posts').insert({id:postId,author_id:securityId,author_name:'QA security',title:'Disposable public post',content:'Readable community audience',attachments:[attachment],type:'discussion',edu_level:'IGCSE',status:null}),'Public post fixture');
  const {error:publicPostError}=await teacher.storage.from('attachments').download(attachmentPath);check('Readable community post shares its attachment',!publicPostError);
  const {error:publicAnonError}=await anon.storage.from('attachments').download(attachmentPath);check('Community attachment requires native sign-in',!!publicAnonError);
  await must(admin.from('courses').insert(courseIds.map((id,index)=>({id,code:'QA-'+id,name:'Disposable security course '+index,teacher_id:securityId}))),'Course fixtures');
  await must(admin.from('course_subtopics').insert({id:unitId,course_id:courseIds[0],title:'Disposable unit'}),'Course unit fixture');
  await must(admin.from('course_lectures').insert(lessonIds.map((id,index)=>({id,subtopic_id:unitId,title:'Disposable lesson '+index}))),'Lesson fixtures');
  for(const id of courseIds.slice(0,2))await must(student.from('user_courses').insert({user_id:securityId,course_id:id}),'Standard enrollment');
  const {error:standardLimitError}=await student.from('user_courses').insert({user_id:securityId,course_id:courseIds[2]});check('Standard course limit enforced by database',!!standardLimitError&&/limit is 2/.test(standardLimitError.message));
  await must(student.from('user_courses').update({completed_lectures:[lessonIds[0],lessonIds[0],randomUUID()],progress:100}).eq('user_id',securityId).eq('course_id',courseIds[0]),'Progress save');
  const progress=await must(student.from('user_courses').select('progress,completed_lectures').eq('user_id',securityId).eq('course_id',courseIds[0]).single(),'Progress read');check('Progress derives from valid completed lessons',progress.progress===50&&progress.completed_lectures.length===1&&progress.completed_lectures[0]===lessonIds[0]);
  const {error:courseSwapError}=await student.from('user_courses').update({course_id:courseIds[2]}).eq('user_id',securityId).eq('course_id',courseIds[0]);check('Student cannot reassign enrollment identity',!!courseSwapError);
  const {error:invalidProgressError}=await student.from('user_courses').update({completed_lectures:{invalid:true}}).eq('user_id',securityId).eq('course_id',courseIds[0]);check('Invalid progress shape rejected',!!invalidProgressError);
  await must(admin.from('users').update({is_premium:true}).eq('id',securityId),'Disposable premium enable');
  for(const id of courseIds.slice(2,5))await must(student.from('user_courses').insert({user_id:securityId,course_id:id}),'Premium enrollment');
  const {error:premiumLimitError}=await student.from('user_courses').insert({user_id:securityId,course_id:courseIds[5]});check('Premium course limit enforced by database',!!premiumLimitError&&/limit is 5/.test(premiumLimitError.message));
  const {data:teacherCourses}=await teacher.from('user_courses').select('course_id').eq('user_id',securityId);check('Other users cannot see private course progress',teacherCourses?.length===0);
  await must(student.from('user_courses').update({completed_lectures:lessonIds}).eq('user_id',securityId).eq('course_id',courseIds[0]),'Completed course save');
  const complete=await must(student.from('user_courses').select('progress').eq('user_id',securityId).eq('course_id',courseIds[0]).single(),'Completed course read');check('Course completion persists at 100 percent',complete.progress===100);
}finally{
  await admin.from('users').update({is_premium:false}).eq('id',securityId);
  await admin.from('system_settings').delete().in('key',secretKeys);
  await admin.from('user_notes').delete().eq('id',noteId).eq('user_id',securityId);
  await admin.from('courses').delete().in('id',courseIds).eq('teacher_id',securityId);
  await admin.from('classes').delete().eq('id',classId).eq('teacher_id',accounts.teacher.profileId);
  await admin.from('messages').delete().in('id',[messageId,forgedMessageId]);
  await admin.from('uni_posts').delete().in('id',[postId,privatePostId]).eq('author_id',securityId);
  await admin.from('community_groups').delete().eq('id',groupId).eq('owner_id',securityId);
  for(const file of storagePaths)await admin.storage.from(file.bucket).remove([file.path]);
  for(const client of sessions)await client.auth.signOut({scope:'local'});
}
console.log(JSON.stringify({passed:results.filter(r=>r.pass).length,total:results.length,results},null,2));
if(results.some(r=>!r.pass))process.exitCode=1;
