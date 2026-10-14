import dotenv from 'dotenv';
import {createClient} from '@supabase/supabase-js';
import {randomUUID} from 'node:crypto';
import {readFileSync,writeFileSync,existsSync,copyFileSync} from 'node:fs';
dotenv.config({path:'.env.local',quiet:true});
const accounts=JSON.parse(readFileSync('.codex-temp/qa-accounts.json','utf8'));
const options={auth:{persistSession:false,autoRefreshToken:false}},url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const service=createClient(url,process.env.SUPABASE_SERVICE_ROLE_KEY||process.env.SUPABASE_SECRET_KEY,options);
const outsiderRole=accounts.security?'security':'admin';
let outsiderOriginal=null;
for(const key of ['teacher','student',outsiderRole]){
  const account=accounts[key];
  if(!account?.email?.startsWith('focused.qa.')||!account.email.endsWith('@example.com')||!account.authUserId||!account.profileId)throw new Error('Disposable archive account tracking guard failed.');
  const {data:profile,error}=await service.from('users').select('id,auth_user_id,email,role,admin_permissions').eq('id',account.profileId).single();
  const native=await service.auth.admin.getUserById(account.authUserId);
  if(error||native.error||profile.auth_user_id!==account.authUserId||profile.email!==account.email||native.data.user?.email!==account.email||profile.role!==(key==='security'?'student':key))throw new Error('Disposable archive native identity guard failed.');
  if(key===outsiderRole)outsiderOriginal=profile;
}
const teacher=createClient(url,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,options),outsider=createClient(url,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,options);
for(const [client,key] of [[teacher,'teacher'],[outsider,outsiderRole]]){const {error}=await client.auth.signInWithPassword({email:accounts[key].email,password:accounts[key].password});if(error)throw new Error('Disposable native sign-in failed.');}
const classId='qa_archive_'+randomUUID(),examId='qa_archive_'+randomUUID(),groupId='qa_archive_'+randomUUID(),postId='qa_archive_'+randomUUID(),binId='qa_archive_'+randomUUID(),unrelatedClassId='qa_archive_unauthorized_'+randomUUID(),legacyGroupId='qa_archive_legacy_group_'+randomUUID();
const sessionId='qa_archive_session_'+randomUUID();
const sessionFixture={id:sessionId,class_id:classId,title:'Preserved cancelled live lesson',description:'Private external meeting instructions',meeting_url:'https://meet.google.com/abc-defg-hij',starts_at:'2030-10-12T09:00:00.000Z',ends_at:'2030-10-12T10:00:00.000Z',status:'cancelled',created_at:'2026-10-01T09:00:00.000Z',updated_at:'2026-10-02T09:00:00.000Z'};
let outsiderRestricted=false;
if(existsSync('.codex-temp/class-archive-results.json')&&!existsSync('.codex-temp/class-archive-before-sessions-results.json'))copyFileSync('.codex-temp/class-archive-results.json','.codex-temp/class-archive-before-sessions-results.json');
const results=[],check=(name,pass)=>results.push({name,pass});
async function must(query,label){const result=await query;if(result.error)throw new Error(label+' failed ('+result.error.code+').');return result.data;}
const native=(row,fields)=>Object.fromEntries(fields.flatMap(key=>{const camel=key.replace(/_([a-z])/g,(_,letter)=>letter.toUpperCase()),value=Object.hasOwn(row,key)?row[key]:row[camel];return value===undefined?[]:[[key,value]];}));
const createdAt='2026-10-01T09:00:00.000Z';
try{
  if(outsiderRole==='admin'){
    await must(service.from('users').update({admin_permissions:{}}).eq('id',accounts.admin.profileId).eq('auth_user_id',accounts.admin.authUserId),'Disposable unrelated admin restriction');
    outsiderRestricted=true;
  }
  await must(teacher.from('community_groups').insert({id:groupId,owner_id:accounts.teacher.profileId,owner_name:'QA teacher',name:'Preserved original group name',description:'Preserved original description',is_private:true,password:randomUUID()}),'Group fixture');
  await must(teacher.from('community_group_members').insert([{group_id:groupId,user_id:accounts.teacher.profileId},{group_id:groupId,user_id:accounts.student.profileId}]),'Group membership fixture');
  await must(teacher.from('uni_posts').insert({id:postId,author_id:accounts.teacher.profileId,author_name:'QA teacher',group_id:groupId,title:'Private archive discussion',content:'Must remain private through classroom archive and restore'}),'Private post fixture');
  await must(teacher.from('classes').insert({id:classId,name:'Disposable archive verification',subject:'Math',teacher_id:accounts.teacher.profileId,teacher_name:'QA teacher',code:'QA'+randomUUID().replaceAll('-','').slice(0,12),group_chat_id:groupId,created_at:createdAt}),'Class fixture');
  await must(teacher.from('class_students').insert({class_id:classId,user_id:accounts.student.profileId,name:'QA student',joined_at:createdAt}),'Class member fixture');
  await must(teacher.from('class_sessions').insert(sessionFixture),'Live session fixture');
  await must(teacher.from('summatives').insert({id:examId,class_id:classId,name:'Archive marks and rubric',total_marks:10,questions:[{id:'q1',text:'2+2?',answer:'4',marks:10}],mark_scheme:[{questionId:'q1',answer:'4',marks:10}],difficulty:'easy',is_ai_exam:true,results_visible:false,time_limit:0,available_from:null,available_until:null,timer_mode:'on_open',results_mode:'manual',proctoring:false,curriculum:'Custom',subject:'Math',language:'en',exam_type:'online',created_at:createdAt}),'Assessment fixture');
  await must(teacher.from('student_papers').insert({class_id:classId,summative_id:examId,student_id:accounts.student.profileId,mark:0,total_marks:10,answers:{q1:'5'},files:[{name:'example.txt',type:'text/plain',base64:'NQ=='}],feedback:null,comments:null,is_ai_submission:true,uploaded_at:createdAt,started_at:createdAt,submitted_at:createdAt,violations:[{trigger:'tab_switch'}],progress:{question:1},grading_results:{score:0,totalMarks:10},question_marks:[{questionId:'q1',score:0}]}),'Submission fixture');
  const cls=await must(teacher.from('classes').select('*').eq('id',classId).single(),'Class snapshot');
  const members=await must(teacher.from('class_students').select('*').eq('class_id',classId),'Member snapshot');
  const sums=await must(teacher.from('summatives').select('*').eq('class_id',classId),'Assessment snapshot');
  const papers=await must(teacher.from('student_papers').select('*').eq('class_id',classId),'Submission snapshot');
  const liveSessions=await must(teacher.from('class_sessions').select('*').eq('class_id',classId),'Raw live session snapshot');
  const snapshot={...cls,liveSessions,students:members.map(row=>({userId:row.user_id,name:row.name,joinedAt:row.joined_at})),summatives:sums.map(exam=>({...exam,studentPapers:Object.fromEntries(papers.filter(paper=>paper.summative_id===exam.id).map(paper=>[paper.student_id,paper]))}))};
  await must(teacher.from('bin').insert({id:binId,owner_id:accounts.teacher.profileId,type:'class',data:snapshot}),'Archive snapshot');
  await must(teacher.from('classes').delete().eq('id',classId),'Class archive deletion');
  const removed=await must(service.from('student_papers').select('id').eq('summative_id',examId),'Archived child removal');
  check('Class archive removes active child submission rows',removed.length===0);
  const retained=await must(teacher.from('uni_posts').select('id,group_id').eq('id',postId).single(),'Retained discussion');
  check('Class archive retains private group discussions',retained.group_id===groupId);
  const hidden=await must(outsider.from('uni_posts').select('id').eq('id',postId),'Archive privacy');
  check('Archived class discussions stay outside unrelated audience',hidden.length===0);
  const item=(await must(teacher.from('bin').select('data').eq('id',binId).single(),'Cloud archive reload')).data;
  const removedSessions=await must(service.from('class_sessions').select('id').eq('class_id',classId),'Archived session removal');
  check('Raw archive keeps live session fields while active sessions cascade away',removedSessions.length===0&&item.liveSessions?.length===1&&item.liveSessions[0].id===sessionId&&item.liveSessions[0].status==='cancelled'&&item.liveSessions[0].meeting_url===sessionFixture.meeting_url&&Date.parse(item.liveSessions[0].starts_at)===Date.parse(sessionFixture.starts_at));
  const originalId=item.id;
  const classRow={id:originalId,...native(item,['name','subject','teacher_id','teacher_name','code','group_chat_id','created_at'])};
  async function restoreClassRow(){
    const existingClass=await must(teacher.from('classes').select('id').eq('id',originalId).maybeSingle(),'Class restore ownership lookup');
    await must(existingClass?teacher.from('classes').update(classRow).eq('id',originalId):teacher.from('classes').insert(classRow),'Class restore');
  }
  await restoreClassRow();
  await restoreClassRow();
  check('Class restore can retry an already restored original ID',Boolean(await must(teacher.from('classes').select('id').eq('id',originalId).single(),'Retried class restore')));
  const unrelatedRestore=await outsider.from('classes').insert({...classRow,id:unrelatedClassId,code:'QA'+randomUUID().replaceAll('-','').slice(0,12)});
  check('Unrelated account cannot restore a teacher-owned class',unrelatedRestore.error?.code==='42501');
  await must(teacher.from('class_students').upsert(item.students.map(student=>({class_id:originalId,user_id:student.userId,name:student.name,joined_at:student.joinedAt})),{onConflict:'class_id,user_id'}),'Member restore');
  async function restoreSessions(){
    for(const session of item.liveSessions||[]){
      const sessionRow={...native(session,['id','title','description','meeting_url','starts_at','ends_at','status','created_at','updated_at']),class_id:originalId};
      const exists=await must(teacher.from('class_sessions').select('id').eq('id',sessionRow.id).maybeSingle(),'Live session restore lookup');
      await must(exists?teacher.from('class_sessions').update(sessionRow).eq('id',sessionRow.id).select('id').single():teacher.from('class_sessions').insert(sessionRow).select('id').single(),'Live session restore');
    }
  }
  await restoreSessions();
  await must(teacher.from('class_sessions').update({status:'scheduled',title:'Partial live session restore',meeting_url:'https://zoom.us/j/123456789'}).eq('id',sessionId),'Partial session restore change');
  await restoreSessions();
  const restoredSession=await must(teacher.from('class_sessions').select('*').eq('id',sessionId).single(),'Restored live session verification');
  check('Retried restore preserves original session ID, cancelled status, dates and meeting link',restoredSession.id===sessionId&&restoredSession.class_id===classId&&restoredSession.title===sessionFixture.title&&restoredSession.description===sessionFixture.description&&restoredSession.status==='cancelled'&&restoredSession.meeting_url===sessionFixture.meeting_url&&Date.parse(restoredSession.starts_at)===Date.parse(sessionFixture.starts_at)&&Date.parse(restoredSession.ends_at)===Date.parse(sessionFixture.ends_at)&&Date.parse(restoredSession.created_at)===Date.parse(sessionFixture.created_at)&&Date.parse(restoredSession.updated_at)===Date.parse(sessionFixture.updated_at));
  for(const exam of item.summatives){
    const restoredExam={...native(exam,['id','name','total_marks','questions','mark_scheme','difficulty','results_visible','time_limit','available_from','available_until','timer_mode','results_mode','proctoring','curriculum','subject','language','exam_type','created_at']),class_id:originalId,is_ai_exam:exam.isAIExam??exam.is_ai_exam??false};
    await must(teacher.from('summatives').upsert(restoredExam),'Assessment restore');
    const restoredPapers=Object.entries(exam.studentPapers).map(([studentId,paper])=>({...native(paper,['id','mark','total_marks','files','feedback','answers','started_at','submitted_at','uploaded_at','progress','violations','grading_results','question_marks','comments','is_ai_submission']),class_id:originalId,summative_id:exam.id,student_id:studentId}));
    await must(teacher.from('student_papers').upsert(restoredPapers,{onConflict:'summative_id,student_id'}),'Submission restore');
    await must(teacher.from('summatives').update({available_from:createdAt,available_until:createdAt}).eq('id',exam.id),'Partial restore availability change');
    await must(teacher.from('student_papers').update({feedback:'Partial restore note',comments:'Partial restore comment'}).eq('summative_id',exam.id),'Partial restore comment change');
    await must(teacher.from('summatives').upsert(restoredExam),'Retried assessment restore');
    await must(teacher.from('student_papers').upsert(restoredPapers,{onConflict:'summative_id,student_id'}),'Retried submission restore');
  }
  async function restoreGroup(targetId){
    const existingGroup=await must(teacher.from('community_groups').select('id').eq('id',targetId).maybeSingle(),'Group restore ownership lookup');
    if(!existingGroup)await must(teacher.from('community_groups').insert({id:targetId,owner_id:accounts.teacher.profileId,owner_name:'QA teacher',name:'Generated replacement name',description:'Generated replacement description',is_private:true,password:cls.code}),'Private group restore');
  }
  await restoreGroup(groupId);
  const restored=await must(teacher.from('student_papers').select('*').eq('summative_id',examId).single(),'Restored submission read');
  const exam=await must(teacher.from('summatives').select('*').eq('id',examId).single(),'Restored assessment read');
  check('Native teacher restore retains original paper ID and zero mark',restored.id===papers[0].id&&restored.mark===0&&restored.total_marks===10);
  check('Submission restore preserves null comments and feedback',restored.comments===null&&restored.feedback===null);
  check('Submission restore preserves answer and file payloads',JSON.stringify(restored.answers)===JSON.stringify(papers[0].answers)&&JSON.stringify(restored.files)===JSON.stringify(papers[0].files));
  check('Submission restore preserves grading and proctor data',JSON.stringify(restored.grading_results)===JSON.stringify(papers[0].grading_results)&&JSON.stringify(restored.question_marks)===JSON.stringify(papers[0].question_marks)&&JSON.stringify(restored.violations)===JSON.stringify(papers[0].violations)&&JSON.stringify(restored.progress)===JSON.stringify(papers[0].progress)&&restored.is_ai_submission===true);
  check('Assessment restore preserves rubric and hidden result settings',JSON.stringify(exam.mark_scheme)===JSON.stringify(sums[0].mark_scheme)&&JSON.stringify(exam.questions)===JSON.stringify(sums[0].questions)&&exam.results_visible===false&&exam.time_limit===0&&exam.proctoring===false);
  check('Retried assessment restore resets original null availability',exam.available_from===null&&exam.available_until===null);
  const group=await must(teacher.from('community_groups').select('name,description').eq('id',groupId).single(),'Preserved group read');
  check('Restoring existing group preserves original metadata',group.name==='Preserved original group name'&&group.description==='Preserved original description');
  await restoreGroup(legacyGroupId);
  const legacyGroup=await must(teacher.from('community_groups').select('id,is_private').eq('id',legacyGroupId).single(),'Restored legacy group read');
  const hiddenLegacy=await must(outsider.from('community_groups').select('id').eq('id',legacyGroupId),'Legacy group privacy');
  check('Older archive can recreate a private group without exposing it',legacyGroup.is_private===true&&hiddenLegacy.length===0);
  const restoredMembers=await must(teacher.from('class_students').select('user_id,joined_at').eq('class_id',classId),'Restored membership');
  check('Class restore preserves original student enrollment',restoredMembers.length===1&&restoredMembers[0].user_id===accounts.student.profileId&&Date.parse(restoredMembers[0].joined_at)===Date.parse(createdAt));
  await must(teacher.from('bin').delete().eq('id',binId),'Successful archive removal');
}catch(error){
  check('Archive verification completed without unexpected failure',false);
  console.error(error.message);
}finally{
  const cleanupErrors=[];
  if(outsiderRestricted)try{await must(service.from('users').update({admin_permissions:outsiderOriginal.admin_permissions}).eq('id',accounts.admin.profileId).eq('auth_user_id',accounts.admin.authUserId),'Disposable admin grants restoration');}catch(error){cleanupErrors.push(error.message);}
  const cleanup=[
    [service.from('bin').delete().eq('id',binId).eq('owner_id',accounts.teacher.profileId),'Archive fixture cleanup'],
    [service.from('classes').delete().eq('id',classId).eq('teacher_id',accounts.teacher.profileId),'Class fixture cleanup'],
    [service.from('classes').delete().eq('id',unrelatedClassId).eq('teacher_id',accounts.teacher.profileId),'Unauthorized class fixture cleanup'],
    [service.from('community_groups').delete().eq('id',groupId).eq('owner_id',accounts.teacher.profileId),'Group fixture cleanup'],
    [service.from('community_groups').delete().eq('id',legacyGroupId).eq('owner_id',accounts.teacher.profileId),'Legacy group fixture cleanup'],
  ];
  for(const [query,label] of cleanup)try{await must(query,label);}catch(error){cleanupErrors.push(error.message);}
  let preserved=false;
  try{
    const finalProfile=await must(service.from('users').select('role,admin_permissions').eq('id',accounts[outsiderRole].profileId).single(),'Disposable account restoration verification');
    const remaining=await must(service.from('class_sessions').select('id').eq('id',sessionId),'Archived session fixture cleanup verification');
    preserved=finalProfile.role===outsiderOriginal.role&&JSON.stringify(finalProfile.admin_permissions)===JSON.stringify(outsiderOriginal.admin_permissions)&&remaining.length===0;
  }catch(error){cleanupErrors.push(error.message);}
  check('Archive fixtures removed and disposable account permissions restored',cleanupErrors.length===0&&preserved);
  cleanupErrors.forEach(error=>console.error(error));
  for(const client of [teacher,outsider])await client.auth.signOut({scope:'local'});
}
const report={passed:results.filter(row=>row.pass).length,total:results.length,results};
writeFileSync('.codex-temp/class-archive-results.json',JSON.stringify(report,null,2));
writeFileSync('.codex-temp/class-archive-session-results.json',JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
if(results.some(row=>!row.pass))process.exitCode=1;
