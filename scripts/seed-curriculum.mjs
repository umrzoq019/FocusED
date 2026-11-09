// Persist the curriculum already shipped with FocusED. Never replace edited rows.
import fs from 'node:fs';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { buildSeededAlevelCoursePrepRows } from './lib/seeded-alevel-prep-links.mjs';
dotenv.config({path:'.env.local',quiet:true});

function readDefaults(file,prefix){
    let source=fs.readFileSync(file,'utf8');
    const imports={physicsQA:JSON.parse(fs.readFileSync('app/lib/physics-qa.json','utf8')),chemistryQA:JSON.parse(fs.readFileSync('app/lib/chemistry-qa.json','utf8'))};
    source=source.replace(/^import .*?;\r?\n/gm,'').replaceAll('export const ','const ');
    const names=['PREP_SUBJECTS','PREP_UNITS','PREP_MATERIALS','PREP_QUESTIONS','PREP_FLASHCARDS','COURSES','COURSE_SUBTOPICS','COURSE_LECTURES'];
    const sandbox={...imports,result:null};
    vm.runInNewContext(source+'\nresult={'+names.map(name=>name+':'+prefix+name).join(',')+'};',sandbox);
    return sandbox.result;
}
const physics=readDefaults('app/lib/default-physics.js','DEFAULT_'),chemistry=readDefaults('app/lib/default-chemistry.js','CHEM_');
const merged=Object.fromEntries(Object.keys(physics).map(key=>[key,[...physics[key],...chemistry[key]]]));
const uuid=id=>{const hex=createHash('sha256').update('focused-curriculum:'+id).digest('hex').slice(0,32);return hex.slice(0,8)+'-'+hex.slice(8,12)+'-4'+hex.slice(13,16)+'-a'+hex.slice(17,20)+'-'+hex.slice(20);};
const tables=[
 ['prep_subjects',merged.PREP_SUBJECTS.map(row=>({id:row.id,exam_type:row.examType,name:row.name}))],
 ['prep_units',merged.PREP_UNITS.map(row=>({id:row.id,subject_id:row.subjectId,name:row.name,ord:row.ord||0}))],
 ['prep_materials',merged.PREP_MATERIALS.map(row=>({id:row.id,unit_id:row.unitId,title:row.title,type:row.type,url:row.url||''}))],
 ['prep_questions',merged.PREP_QUESTIONS.map(row=>({id:row.id,unit_id:row.unitId,question:row.question,answer:row.answer}))],
 ['prep_flashcards',merged.PREP_FLASHCARDS.map(row=>({id:row.id,unit_id:row.unitId,subject_id:row.subjectId,front:row.front,back:row.back}))],
 ['courses',merged.COURSES.map(row=>({id:uuid(row.id),code:row.id.toUpperCase(),name:row.title,description:row.description,metadata:{curriculum:'A-level',source:'FocusED existing curriculum'}}))],
 ['course_prep_subjects',buildSeededAlevelCoursePrepRows()],
 ['course_subtopics',merged.COURSE_SUBTOPICS.map(row=>({id:uuid(row.id),course_id:uuid(row.courseId),title:row.title,ord:row.ord||0}))],
 ['course_lectures',merged.COURSE_LECTURES.map(row=>({id:uuid(row.id),subtopic_id:uuid(row.subtopicId),title:row.title,video_url:row.videoUrl||null,content:row.content||'',ord:row.ord||0}))],
];
if(!process.argv.includes('--apply')){console.log(JSON.stringify({mode:'preview',tables:tables.map(([table,rows])=>({table,rows:rows.length}))}));process.exit(0);}
const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}});
for(const [table,rows] of tables){
 const onConflict=table==='course_prep_subjects'?'course_id,subject_id':'id';
 for(let i=0;i<rows.length;i+=100){const {error}=await db.from(table).upsert(rows.slice(i,i+100),{onConflict,ignoreDuplicates:true});if(error)throw new Error(table+': '+error.message);}
 const {count,error}=await db.from(table).select('id',{count:'exact',head:true});if(error)throw error;
 console.log(JSON.stringify({table,sourceRows:rows.length,cloudRows:count}));
}
