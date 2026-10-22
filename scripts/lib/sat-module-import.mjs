import { SAT_MODULE_QUESTIONS, SAT_MODULE_MANIFEST } from '../../content/sat-module-practice.mjs';
import { SAT_SECTIONS, serializeSatQuestion, parseSatQuestion, satNumericValue } from '../../app/lib/sat-module.mjs';
const domains = Object.freeze({math:['algebra','advanced-math','problem-solving-data','geometry-trigonometry'],'reading-writing':['information-ideas','craft-structure','expression-ideas','standard-english']});

export function validateSatModuleContent(items=SAT_MODULE_QUESTIONS) {
    if (!Array.isArray(items) || items.length !== 49) throw new Error('Exactly the 49 reviewed original SAT items are required.');
    const ids=new Set(),prompts=new Set();
    for (const item of items) {
        if (!item || !Object.hasOwn(domains,item.section) || !domains[item.section].includes(item.unitKey) || item.sourceType !== 'original' || item.reviewedAt !== '2026-10-22' || ids.has(item.id) || prompts.has(item.prompt) || typeof item.explanation !== 'string' || item.explanation.trim().split(/\s+/).length < 20 || /\b(?:TODO|TBD|lorem ipsum)\b/i.test(item.prompt+' '+item.explanation)) throw new Error('A SAT item is incomplete, repeated or outside the published domains.');
        if (item.format === 'numeric' ? satNumericValue(item.correct) === null : item.format !== 'choice' || item.choices.length !== 4 || new Set(item.choices).size !== 4 || !/^[A-D]$/.test(item.correct)) throw new Error('A valid, fully explained answer is required for every SAT item.');
        const expected=SAT_MODULE_MANIFEST.find(row=>row.id===item.id);
        if (!expected || expected.unitId !== item.unitId || !parseSatQuestion(serializeSatQuestion(item),expected)) throw new Error('SAT item parent or editable format is invalid.');
        ids.add(item.id);prompts.add(item.prompt);
    }
    for (const [section,info] of Object.entries(SAT_SECTIONS)) {
        if (items.filter(item=>item.section===section).length !== info.count || domains[section].some(domain=>!items.some(item=>item.section===section&&item.unitKey===domain))) throw new Error('A module or one of its existing domains is missing.');
    }
    return true;
}
export function buildSatModuleRows() { validateSatModuleContent();return SAT_MODULE_QUESTIONS.map(serializeSatQuestion); }
export function satModuleParents() {
    const subjects=[...new Set(SAT_MODULE_MANIFEST.map(item=>item.subjectKey))].map(key=>({id:`focused-international-v1-subject-${key}`,exam_type:'SAT'}));
    const units=[...new Map(SAT_MODULE_MANIFEST.map(item=>[item.unitId,{id:item.unitId,subject_id:`focused-international-v1-subject-${item.subjectKey}`}])).values()];
    return {prep_subjects:subjects,prep_units:units};
}
export function planSatModuleImport(rows, existing=[]) {
    const canonical=buildSatModuleRows();
    if (!Array.isArray(rows) || rows.length !== canonical.length || rows.some((row,index)=>JSON.stringify(row)!==JSON.stringify(canonical[index]))) throw new Error('Only the reviewed, unchanged SAT publication may be inserted.');
    const saved=new Map(existing.map(row=>[row.id,row]));
    for (const row of rows) if(saved.has(row.id) && saved.get(row.id).unit_id !== row.unit_id) throw new Error('An administrator moved a SAT question; no inserts started.');
    return {missingRows:rows.filter(row=>!saved.has(row.id)),preservedRows:rows.filter(row=>saved.has(row.id)).length};
}
export async function inspectSatModuleImport(db, rows=buildSatModuleRows()) {
    for (const [table,parents] of Object.entries(satModuleParents())) {
        const field=table==='prep_units'?'subject_id':'exam_type';
        const result=await db.from(table).select(`id,${field}`).in('id',parents.map(row=>row.id)).abortSignal(AbortSignal.timeout(30000));
        if(result.error || !Array.isArray(result.data)) throw new Error(`${table}: SAT parent read failed; no inserts started.`);
        const actual=new Map(result.data.map(row=>[row.id,row]));
        if(parents.some(row=>actual.get(row.id)?.[field]!==row[field])) throw new Error(`${table}: an existing SAT parent is missing or moved; no inserts started.`);
    }
    const result=await db.from('prep_questions').select('id,unit_id,question,answer').in('id',rows.map(row=>row.id)).abortSignal(AbortSignal.timeout(30000));
    if(result.error || !Array.isArray(result.data)) throw new Error('SAT question preflight failed; no inserts started.');
    return planSatModuleImport(rows,result.data);
}
export async function applySatModuleImport(db) {
    const rows=buildSatModuleRows(),plan=await inspectSatModuleImport(db,rows);
    let inserted=[];
    if(plan.missingRows.length) {
        const result=await db.from('prep_questions').upsert(plan.missingRows,{onConflict:'id',ignoreDuplicates:true}).select('id');
        if(result.error || !Array.isArray(result.data)) throw new Error('SAT insert interrupted; do not overwrite existing rows. A read-only preflight can reconcile the outcome.');
        inserted=result.data.map(row=>row.id);
    }
    const checked=await inspectSatModuleImport(db,rows);
    if(checked.missingRows.length) throw new Error('SAT publication readback is incomplete.');
    if(inserted.length) {
        const readback=await db.from('prep_questions').select('id,unit_id,question,answer').in('id',inserted).abortSignal(AbortSignal.timeout(30000));
        const expected=new Map(rows.map(row=>[row.id,row]));
        if(readback.error || readback.data?.length!==inserted.length || readback.data.some(row=>Object.entries(expected.get(row.id)||{}).some(([key,value])=>row[key]!==value))) throw new Error('A newly inserted SAT item differs on readback; review any concurrent administrator change.');
    }
    return {complete:true,inserted:inserted.length,preserved:plan.preservedRows,published:rows.length,newSubjects:0,newUnits:0};
}
