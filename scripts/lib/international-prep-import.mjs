import { createHash } from 'node:crypto';
import { RELEASED_UNIT_COUNTS } from '../../content/curriculum-release.mjs';

export const INTERNATIONAL_TABLE_ORDER = ['prep_subjects','prep_units','prep_materials','prep_questions','prep_flashcards','courses','course_subtopics','course_lectures'];
const namespace = 'focused-international-v1';
const stable = (...keys) => [namespace,...keys].join('-');
export function curriculumUUID(...keys) {
    const digest = createHash('sha256').update([namespace,...keys].join(':')).digest('hex').slice(0,32).split('');
    digest[12] = '8'; digest[16] = '89ab'[parseInt(digest[16],16)%4];
    const value = digest.join('');
    return `${value.slice(0,8)}-${value.slice(8,12)}-${value.slice(12,16)}-${value.slice(16,20)}-${value.slice(20)}`;
}
const meaningful = (value,label) => { if (typeof value !== 'string' || !value.trim()) throw new Error(`${label} must contain text.`); };
const validKey = (key,label) => { if (!/^[a-z][a-z0-9-]*$/.test(key || '')) throw new Error(`${label}: invalid stable key.`); };
function uniqueKeys(rows,label) {
    if (!Array.isArray(rows) || !rows.length) throw new Error(`${label}: no completed content.`);
    const keys = new Set();
    for (const row of rows) { validKey(row.key,label); if (keys.has(row.key)) throw new Error(`${label}: duplicate key ${row.key}.`); keys.add(row.key); }
}
export function validateInternationalSubjects(subjects) {
    uniqueKeys(subjects,'Subjects');
    for (const subject of subjects) {
        if (!['SAT','IELTS','A-level','IGCSE','AP'].includes(subject.examType)) throw new Error(`Unsupported priority qualification: ${subject.key}.`);
        for (const field of ['name','board','code','years','scope']) meaningful(subject[field],`${subject.key} ${field}`);
        if (!Array.isArray(subject.sources) || !subject.sources.length) throw new Error(`Missing official sources: ${subject.key}.`);
        for (const source of subject.sources) {
            meaningful(source.title,'Source title'); const url = new URL(source.url);
            if (url.protocol !== 'https:' || url.username || url.password || !['collegeboard.org','ielts.org','cambridgeinternational.org'].some(host => url.hostname === host || url.hostname.endsWith('.'+host))) throw new Error(`Use an official qualification source: ${subject.key}.`);
        }
        uniqueKeys(subject.units,`${subject.key} units`);
        if (subject.overviewUnitKey && !subject.units.some(unit => unit.key === subject.overviewUnitKey)) throw new Error(`Missing overview unit: ${subject.key}.`);
        if (!RELEASED_UNIT_COUNTS[subject.key] || subject.units.length !== RELEASED_UNIT_COUNTS[subject.key]) throw new Error(`Unfinished or unreleased syllabus sequence: ${subject.key}.`);
        const orders = new Set();
        for (const unit of subject.units) {
            meaningful(unit.name,'Unit name');
            if (!Number.isInteger(unit.order) || unit.order < 1 || orders.has(unit.order)) throw new Error(`Invalid unit order: ${subject.key}/${unit.key}.`);
            orders.add(unit.order);
            if (!Array.isArray(unit.topics) || !unit.topics.length) throw new Error(`Missing topic mapping: ${unit.key}.`);
            unit.topics.forEach(topic => meaningful(topic,'Topic'));
            uniqueKeys(unit.lessons,`${unit.key} lessons`);
            for (const lesson of unit.lessons) {
                meaningful(lesson.title,'Lesson title'); meaningful(lesson.body,'Original teaching');
                if (lesson.body.trim().split(/\s+/).length < 650) throw new Error(`Lesson is still introductory: ${subject.key}/${unit.key}/${lesson.key}.`);
            }
            if (!Array.isArray(unit.questions) || unit.questions.length < 4 || !Array.isArray(unit.flashcards) || unit.flashcards.length < 3) throw new Error(`Missing completed practice: ${subject.key}/${unit.key}.`);
            for (const question of unit.questions) { meaningful(question.question,'Question'); meaningful(question.answer,'Worked answer'); }
            for (const card of unit.flashcards) { meaningful(card.front,'Card prompt'); meaningful(card.back,'Card answer'); }
        }
        const firstOrder = Math.min(...orders);
        if (Array.from({length:subject.units.length},(_,i)=>i+firstOrder).some(order=>!orders.has(order))) throw new Error(`Missing syllabus position: ${subject.key}.`);
    }
    return true;
}
export function syllabusOverview(subject) {
    const units = [...subject.units].sort((a,b)=>a.order-b.order);
    return `${subject.name}\nBoard: ${subject.board}\nQualification/syllabus: ${subject.code}\nExam years/format: ${subject.years}\nTeaching language: English\n\nCoverage and study expectations\n${subject.scope}\n\nStudy in this sequence\n${subject.studyOrderNote ? subject.studyOrderNote+'\n\n' : ''}${units.map(unit => `${unit.name}\n${unit.topics.map(topic => '• '+topic).join('\n')}`).join('\n\n')}\n\nHow to use this course\nRead each lesson, reproduce both worked examples without looking at the solution, complete its self-checks, then answer the practice questions before revealing the worked answers. Use flashcards to revisit definitions and decisions. Keep an error log and use official timed papers or sample tasks after the teaching sequence. Course completion records lesson activity; it does not certify exam readiness.\n\nOfficial scope and format references\n${subject.sources.map(source=>`${source.title}\n${source.url}`).join('\n\n')}`;
}
export function buildInternationalTables(subjects) {
    validateInternationalSubjects(subjects);
    const tables = Object.fromEntries(INTERNATIONAL_TABLE_ORDER.map(table=>[table,[]]));
    for (const subject of subjects) {
        const subjectId = stable('subject',subject.key), courseId = curriculumUUID('course',subject.key);
        const units = [...subject.units].sort((a,b)=>a.order-b.order), overview = syllabusOverview(subject);
        tables.prep_subjects.push({id:subjectId,exam_type:subject.examType,name:subject.name});
        tables.courses.push({id:courseId,code:'FOCUSED-'+subject.key.toUpperCase(),name:subject.name,description: `${subject.board} · ${subject.code} · ${subject.years}. ${units.length} ordered units with original teaching and answered practice.`,teacher_id:null,metadata:{qualification:subject.examType,board:subject.board,syllabusCode:subject.code,examYears:subject.years,teachingLanguage:'English',scope:subject.scope,sources:subject.sources,units:units.length,teachingLessons:units.reduce((sum,unit)=>sum+unit.lessons.length,0),questions:units.reduce((sum,unit)=>sum+unit.questions.length,0),flashcards:units.reduce((sum,unit)=>sum+unit.flashcards.length,0),contentVersion:namespace}});
        for (const unit of units) {
            const unitKey = subject.key+'-'+unit.key, unitId = stable('unit',unitKey), topicId = curriculumUUID('unit',unitKey);
            tables.prep_units.push({id:unitId,subject_id:subjectId,name:unit.name,ord:unit.order});
            tables.course_subtopics.push({id:topicId,course_id:courseId,title:unit.name,ord:unit.order});
            if (unit.key === (subject.overviewUnitKey || units[0].key)) {
                tables.prep_materials.push({id:stable('overview',subject.key),unit_id:unitId,title:'Start here: syllabus, scope and study order',type:'Text',url:overview});
                tables.course_lectures.push({id:curriculumUUID('overview',subject.key),subtopic_id:topicId,title:'Start here: syllabus, scope and study order',content:overview,video_url:null,ord:0});
                subject.sources.forEach((source,i)=>tables.prep_materials.push({id:stable('source',subject.key,String(i+1).padStart(2,'0')),unit_id:unitId,title:source.title,type:source.url.toLowerCase().endsWith('.pdf')?'PDF':'Link',url:source.url}));
            }
            unit.lessons.forEach((lesson,i)=>{
                const lessonKey = unitKey+'-'+lesson.key;
                const body = `${lesson.title}\n${subject.board} · ${subject.code}\n${subject.years}\nOriginal FocusED teaching · English\n\n${lesson.body}`;
                tables.prep_materials.push({id:stable('lesson',lessonKey),unit_id:unitId,title:lesson.title,type:'Text',url:body});
                tables.course_lectures.push({id:curriculumUUID('lesson',lessonKey),subtopic_id:topicId,title:lesson.title,content:body,video_url:null,ord:i+10});
            });
            unit.questions.forEach((row,i)=>tables.prep_questions.push({id:stable('question',unitKey,String(i+1).padStart(2,'0')),unit_id:unitId,question:row.question,answer:row.answer}));
            unit.flashcards.forEach((row,i)=>tables.prep_flashcards.push({id:stable('card',unitKey,String(i+1).padStart(2,'0')),unit_id:unitId,subject_id:subjectId,user_id:null,front:row.front,back:row.back}));
        }
    }
    return tables;
}
const structural = {prep_subjects:['exam_type'],prep_units:['subject_id'],prep_materials:['unit_id'],prep_questions:['unit_id'],prep_flashcards:['unit_id','subject_id','user_id'],course_subtopics:['course_id'],course_lectures:['subtopic_id']};
const sameValue = (left,right) => {
    if (left===right) return true;
    if (!left || !right || typeof left!=='object' || typeof right!=='object') return false;
    const keys=Object.keys(left).sort(),other=Object.keys(right).sort();
    return keys.length===other.length && keys.every((key,index)=>key===other[index] && sameValue(left[key],right[key]));
};
function validateChanges(tables,changes) {
    for (const change of changes) {
        if (!INTERNATIONAL_TABLE_ORDER.includes(change.table) || !tables[change.table].some(row=>row.id===change.id)) throw new Error('Upgrade must target a stable source record.');
        const fields=Object.keys(change.previous || {});
        if (!fields.length || !sameValue(fields.sort(),Object.keys(change.next || {}).sort()) || fields.some(field=>field==='id'||(structural[change.table] || []).includes(field))) throw new Error('Upgrade cannot change identity, ownership or structural parents.');
        const target=tables[change.table].find(row=>row.id===change.id);
        if (fields.some(field=>!sameValue(change.next[field],target[field]))) throw new Error('Upgrade values must match the reviewed source.');
    }
}
export function planInternationalImport(tables,existing={},changes=[]) {
    validateChanges(tables,changes);
    return INTERNATIONAL_TABLE_ORDER.map(table=>{
        const saved = new Map((existing[table] || []).map(row=>[row.id,row]));
        for (const row of tables[table]) for (const field of structural[table] || []) if (saved.has(row.id) && saved.get(row.id)[field] !== row[field]) throw new Error(`${table}: administrator moved ${row.id}; review its parent before importing. No writes started.`);
        const updates=[],preservedOverrides=[];
        for (const change of changes.filter(value=>value.table===table && saved.has(value.id))) {
            const row=saved.get(change.id);
            if (Object.keys(change.next).every(field=>sameValue(row[field],change.next[field]))) continue;
            if (Object.keys(change.previous).every(field=>sameValue(row[field],change.previous[field]))) updates.push(change);
            else preservedOverrides.push({id:change.id,fields:Object.keys(change.next)});
        }
        return {table,sourceRows:tables[table].length,preservedRows:tables[table].filter(row=>saved.has(row.id)).length,missingRows:tables[table].filter(row=>!saved.has(row.id)),updates,preservedOverrides};
    });
}
export async function inspectInternationalImport(db,tables,changes=[]) {
    validateChanges(tables,changes);
    const existing = {};
    for (const table of INTERNATIONAL_TABLE_ORDER) {
        existing[table]=[];
        for (let start=0; start<tables[table].length; start+=100) {
            const rows=tables[table].slice(start,start+100);
            const fields=[...new Set(['id',...(structural[table]||[]),...changes.filter(value=>value.table===table).flatMap(value=>Object.keys(value.previous))])];
            const {data,error}=await db.from(table).select(fields.join(',')).in('id',rows.map(row=>row.id));
            if (error || !Array.isArray(data)) throw new Error(`${table} preflight failed; no writes started.`);
            existing[table].push(...data);
        }
    }
    for (let start=0;start<tables.courses.length;start+=100) {
        const rows=tables.courses.slice(start,start+100), {data,error}=await db.from('courses').select('id,code').in('code',rows.map(row=>row.code));
        if (error || !Array.isArray(data)) throw new Error('Course code preflight failed; no writes started.');
        for (const row of data) if (rows.find(source=>source.code===row.code)?.id !== row.id) throw new Error('A course code belongs to another course; no writes started.');
    }
    return planInternationalImport(tables,existing,changes);
}
export async function applyInternationalImport(db,tables,changes=[]) {
    const plan=await inspectInternationalImport(db,tables,changes), report=[];
    for (const item of plan) {
        let insertedRows=0;
        for (let start=0;start<item.missingRows.length;start+=50) {
            const {data,error}=await db.from(item.table).upsert(item.missingRows.slice(start,start+50),{onConflict:'id',ignoreDuplicates:true}).select('id');
            if (error || !Array.isArray(data)) throw new Error(`${item.table} import failed. Earlier inserts are retained; retry inserts missing rows and preserves edits.`);
            insertedRows+=data.length;
        }
        let updatedFields=0,concurrentOverrides=0;
        for (const change of item.updates) {
            let query=db.from(item.table).update(change.next).eq('id',change.id);
            // Compare-and-set at the database boundary: edits made after the
            // read preflight must win over this seed upgrade as well.
            for (const [field,value] of Object.entries(change.previous)) query=value===null?query.is(field,null):query.eq(field,typeof value==='object'?JSON.stringify(value):value);
            const {data,error}=await query.select('id');
            if (error || !Array.isArray(data)) throw new Error(`${item.table} guarded update failed. Retry preserves edits and earlier inserts.`);
            if (data.length) updatedFields+=Object.keys(change.next).length;
            else concurrentOverrides++;
        }
        report.push({table:item.table,sourceRows:item.sourceRows,preservedRows:item.preservedRows,insertedRows,updatedFields,preservedOverrides:item.preservedOverrides.length,concurrentOverrides});
    }
    const checked=await inspectInternationalImport(db,tables,changes);
    if (checked.some(item=>item.missingRows.length)) throw new Error('Import verification found missing content. Retry the resumable import.');
    if (checked.some(item=>item.updates.length)) throw new Error('Import verification found pending guarded updates. Retry the resumable import.');
    return {complete:true,tables:report};
}
