import {FOCUSED_DEPTH_PACKS,FOCUSED_DEPTH_VERSION} from '../../content/focused-practice-expansion.mjs';
import {SAT_IELTS_SUBJECTS} from '../../content/sat-ielts-curriculum.mjs';
import {CAMBRIDGE_SUBJECTS} from '../../content/cambridge-curriculum.mjs';
import {AP_SUBJECTS} from '../../content/ap-curriculum.mjs';
import {curriculumUUID} from './international-prep-import.mjs';

export const DEPTH_TABLE_ORDER=['prep_questions','prep_materials','course_lectures'];
export const DEPTH_SUBJECT_KEYS=['cambridge-9709-as-mathematics','cambridge-9709-a2-mathematics','ielts-academic-listening','ielts-academic-reading','ielts-academic-writing','ielts-academic-speaking','calculus-ab','calculus-bc'];
const subjects=[...SAT_IELTS_SUBJECTS,...CAMBRIDGE_SUBJECTS,...AP_SUBJECTS].filter(row=>DEPTH_SUBJECT_KEYS.includes(row.key));
const baselinePrefix='focused-international-v1';
const stable=(...parts)=>[FOCUSED_DEPTH_VERSION,...parts].join('-');
const text=(value,label,min=1)=>{if(typeof value!=='string'||value.trim().split(/\s+/).length<min)throw new Error(`${label}: completed original text required.`);};
const validKey=value=>/^[a-z][a-z0-9-]*$/.test(value||'');
export function validateDepthPacks(packs=FOCUSED_DEPTH_PACKS){
    if(!Array.isArray(packs)||!packs.length)throw new Error('No completed depth packs.');
    const expected=new Map(subjects.flatMap(subject=>subject.units.map(unit=>[`${subject.key}/${unit.key}`,{subject,unit}]))),seen=new Set(),prompts=new Set();
    for(const pack of packs){
        const scope=`${pack.subjectKey}/${pack.unitKey}`;
        if(!expected.has(scope)||seen.has(scope))throw new Error(`Unreleased or duplicate unit: ${scope}.`);
        seen.add(scope);text(pack.studyNotes,scope+' study notes',75);
        if(!Array.isArray(pack.questions)||pack.questions.length<3)throw new Error(`Insufficient worked practice: ${scope}.`);
        const keys=new Set();
        for(const row of pack.questions){
            if(!validKey(row.key)||keys.has(row.key))throw new Error(`Invalid/duplicate practice key: ${scope}.`);keys.add(row.key);
            text(row.skill,'Skill',2);text(row.question,'Question');text(row.answer,'Worked solution');
            // Mathematical notation can encode many steps without spaces. Use
            // character length here rather than treating formulae as one word.
            if(row.question.trim().length<20||row.answer.trim().length<170)throw new Error(`${scope}/${row.key}: incomplete prompt or worked solution.`);
            if(!Number.isInteger(row.minutes)||row.minutes<2||row.minutes>60)throw new Error('Invalid suggested practice time.');
            const prompt=row.question.trim().toLowerCase().replace(/\s+/g,' ');if(prompts.has(prompt))throw new Error('Repeated prompt does not add practice depth.');prompts.add(prompt);
            if(row.sourceType&&row.sourceType!=='original')throw new Error('Only original work is imported; official papers stay external.');
        }
    }
    if(seen.size!==expected.size)throw new Error('The existing focus sequence has missing depth packs.');
    return true;
}
export function buildDepthTables(packs=FOCUSED_DEPTH_PACKS){
    validateDepthPacks(packs);
    const tables=Object.fromEntries(DEPTH_TABLE_ORDER.map(table=>[table,[]]));
    for(const pack of packs){
        const subject=subjects.find(row=>row.key===pack.subjectKey),unit=subject.units.find(row=>row.key===pack.unitKey),unitKey=subject.key+'-'+unit.key;
        const unitId=`${baselinePrefix}-unit-${unitKey}`,topicId=curriculumUUID('unit',unitKey);
        for(const row of pack.questions)tables.prep_questions.push({id:stable('question',unitKey,row.key),unit_id:unitId,question:`Original FocusED practice · ${row.skill}\nSuggested time: ${row.minutes} minutes\n\n${row.question}`,answer:`Original worked solution / review guide\n\n${row.answer}`});
        const [example,independent,check]=pack.questions,title='Practice workshop: '+unit.name;
        const body=`${title}\nOriginal FocusED teaching and practice · English\n\nStudy method\nRead the method notes, solve the worked example on paper before comparing, then complete the independent task and self-check. Suggested times are study guidance, not official exam timings. The original bank contains all three tasks for separate practice.\n\nMethod notes\n${pack.studyNotes}\n\nWorked example: ${example.skill}\n${example.question}\n\nWorked solution\n${example.answer}\n\nTry independently: ${independent.skill}\n${independent.question}\n\nSelf-check: ${check.skill}\n${check.question}\n\nAnswers\nIndependent task: ${independent.answer}\n\nSelf-check: ${check.answer}\n\nReview your reasoning\nRecord the first step where your answer diverged. Explain why the method applies, then redo the task with the solution hidden. For open writing or speaking tasks, use the review criteria and qualified human feedback; no checklist or model response establishes an official band. These are original FocusED tasks, not reproduced past-paper questions.`;
        tables.prep_materials.push({id:stable('workshop',unitKey),unit_id:unitId,title,type:'Text',url:body});
        tables.course_lectures.push({id:curriculumUUID(FOCUSED_DEPTH_VERSION,'workshop',unitKey),subtopic_id:topicId,title,content:body,video_url:null,ord:20});
    }
    return tables;
}
export function depthParentRows(){
    return {
        prep_subjects:subjects.map(s=>({id:`${baselinePrefix}-subject-${s.key}`,exam_type:s.examType})),
        prep_units:subjects.flatMap(s=>s.units.map(u=>({id:`${baselinePrefix}-unit-${s.key}-${u.key}`,subject_id:`${baselinePrefix}-subject-${s.key}`}))),
        courses:subjects.map(s=>({id:curriculumUUID('course',s.key),code:'FOCUSED-'+s.key.toUpperCase()})),
        course_subtopics:subjects.flatMap(s=>s.units.map(u=>({id:curriculumUUID('unit',s.key+'-'+u.key),course_id:curriculumUUID('course',s.key)}))),
    };
}
const parentFields={prep_subjects:'exam_type',prep_units:'subject_id',courses:'code',course_subtopics:'course_id'};
const childFields={prep_questions:'unit_id',prep_materials:'unit_id',course_lectures:'subtopic_id'};
export function planDepthImport(tables,existing={}){
    return DEPTH_TABLE_ORDER.map(table=>{
        const saved=new Map((existing[table]||[]).map(row=>[row.id,row]));
        for(const row of tables[table])if(saved.has(row.id)&&saved.get(row.id)[childFields[table]]!==row[childFields[table]])throw new Error(`${table}: administrator moved a depth record; review its parent before importing. No writes started.`);
        return {table,sourceRows:tables[table].length,preservedRows:tables[table].filter(row=>saved.has(row.id)).length,missingRows:tables[table].filter(row=>!saved.has(row.id))};
    });
}
async function readRows(db,table,rows,field){
    const collected=[];
    for(let start=0;start<rows.length;start+=75){
        const {data,error}=await db.from(table).select(`id,${field}`).in('id',rows.slice(start,start+75).map(row=>row.id));
        if(error||!Array.isArray(data))throw new Error(`${table}: depth preflight failed; no writes started.`);
        collected.push(...data);
    }
    return collected;
}
export async function inspectDepthImport(db,tables=buildDepthTables()){
    const parents=depthParentRows();
    for(const [table,rows]of Object.entries(parents)){
        const field=parentFields[table],saved=new Map((await readRows(db,table,rows,field)).map(row=>[row.id,row]));
        for(const row of rows)if(!saved.has(row.id)||saved.get(row.id)[field]!==row[field])throw new Error(`${table}: a published parent is missing or administrator-moved. No writes started.`);
    }
    const existing={};for(const table of DEPTH_TABLE_ORDER)existing[table]=await readRows(db,table,tables[table],childFields[table]);
    return planDepthImport(tables,existing);
}
export async function applyDepthImport(db,tables=buildDepthTables()){
    const plan=await inspectDepthImport(db,tables),report=[];
    for(const item of plan){
        let insertedRows=0;
        for(let start=0;start<item.missingRows.length;start+=40){
            const {data,error}=await db.from(item.table).upsert(item.missingRows.slice(start,start+40),{onConflict:'id',ignoreDuplicates:true}).select('id');
            if(error||!Array.isArray(data))throw new Error(`${item.table}: depth import interrupted. Earlier inserts are retained; retry safely preserves existing edits.`);
            insertedRows+=data.length;
        }
        report.push({table:item.table,sourceRows:item.sourceRows,preservedRows:item.preservedRows,insertedRows});
    }
    const checked=await inspectDepthImport(db,tables);if(checked.some(row=>row.missingRows.length))throw new Error('Depth verification found missing rows; retry the resumable import.');
    return {complete:true,tables:report};
}
