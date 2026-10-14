import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
dotenv.config({path:'.env.local',quiet:true});
const accounts=JSON.parse(readFileSync('.codex-temp/qa-accounts.json','utf8'));
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const sessions=[];
const client=async role=>{
  const value=createClient(url,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
  const {error}=await value.auth.signInWithPassword({email:accounts[role].email,password:accounts[role].password});
  if(error)throw new Error('Disposable classroom QA sign-in failed.');
  sessions.push(value);return value;
};
const teacher=await client('teacher'),student=await client('student');
const admin=createClient(url,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}});
const classId='qa_class_'+randomUUID(),examId='qa_exam_'+randomUUID(),classCode='QA'+randomUUID().replaceAll('-','').slice(0,8);
const results=[]; const check=(name,pass,detail)=>results.push({name,pass,...(detail?{detail}:{})});
try{
  const {error:createError}=await teacher.from('classes').insert({id:classId,name:'Disposable policy verification',subject:'Mathematics',teacher_id:accounts.teacher.profileId,teacher_name:'FocusED QA Teacher',code:classCode});
  check('Teacher can create own classroom',!createError,createError?.message);
  if(createError)throw new Error('Classroom creation test failed.');
  const {data:joined,error:joinError}=await student.rpc('join_class_by_code',{class_code:classCode});
  check('Secure class-code join works',!joinError && joined?.id===classId,joinError?.message);
  const {error:examError}=await teacher.from('summatives').insert({id:examId,class_id:classId,name:'Disposable hidden rubric',total_marks:10,questions:[{id:'q1',question:'What is 2+2?',answer:'4',marks:10}],mark_scheme:{questions:[{id:'q1',answer:'4',marks:10}]},results_visible:false});
  check('Teacher can save own rubric',!examError,examError?.message);
  const {data:rawExams,error:rawExamError}=await student.from('summatives').select('*').eq('id',examId);
  check('Student raw rubric cannot be read',!!rawExamError || rawExams?.length===0);
  const {error:paperError}=await teacher.from('student_papers').insert({class_id:classId,summative_id:examId,student_id:accounts.student.profileId,mark:8,total_marks:10,feedback:'Hidden teacher feedback',grading_results:{score:8}});
  check('Teacher can save class grade',!paperError,paperError?.message);
  const {data:rawPapers,error:rawPaperError}=await student.from('student_papers').select('*').eq('summative_id',examId);
  check('Student raw grade cannot be read',!!rawPaperError || rawPapers?.length===0);
  const {error:forgedPaperError}=await student.from('student_papers').insert({class_id:classId,summative_id:examId,student_id:accounts.student.profileId,mark:10});
  check('Student cannot forge direct paper or grade',!!forgedPaperError);
  const {error:changedGradeError}=await student.from('student_papers').update({mark:10}).eq('summative_id',examId).select('id').single();
  check('Student cannot change teacher grade',!!changedGradeError);
}finally{
  const {error}=await admin.from('classes').delete().eq('id',classId).eq('teacher_id',accounts.teacher.profileId);
  check('Disposable classroom and linked papers removed',!error);
  for(const session of sessions)await session.auth.signOut({scope:'local'});
}
console.log(JSON.stringify({passed:results.filter(r=>r.pass).length,total:results.length,results},null,2));
if(results.some(r=>!r.pass))process.exitCode=1;
