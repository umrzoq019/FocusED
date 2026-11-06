// Offline, atomic, insert-only publication SQL. This script makes no connection.
import { buildNationalFoundationTables, NATIONAL_COURSE_TABLE_ORDER } from './lib/national-course-import.mjs';
const tables = buildNationalFoundationTables();
const columns = {
    prep_subjects: { id:'text', exam_type:'text', name:'text' },
    prep_units: { id:'text', subject_id:'text', name:'text', ord:'integer' },
    prep_materials: { id:'text', unit_id:'text', title:'text', type:'text', url:'text', sort_order:'integer' },
    prep_questions: { id:'text', unit_id:'text', question:'text', answer:'text' },
    prep_flashcards: { id:'text', unit_id:'text', subject_id:'text', front:'text', back:'text', user_id:'text' },
    courses: { id:'uuid', code:'text', name:'text', description:'text', teacher_id:'text', metadata:'jsonb' },
    course_subtopics: { id:'uuid', course_id:'uuid', title:'text', ord:'integer' },
    course_lectures: { id:'uuid', subtopic_id:'uuid', title:'text', content:'text', ord:'integer' },
    course_prep_subjects: { course_id:'uuid', subject_id:'text' },
};
const structural = { prep_subjects:['exam_type'], prep_units:['subject_id'], prep_materials:['unit_id'], prep_questions:['unit_id'], prep_flashcards:['unit_id','subject_id','user_id'], courses:['code'], course_subtopics:['course_id'], course_lectures:['subtopic_id'], course_prep_subjects:['subject_id'] };
const data = JSON.stringify(tables);
if (data.includes('$focused_national_payload$')) throw Error('Unexpected SQL delimiter in teaching data.');
const record = table => `jsonb_to_recordset(p->'${table}') as e(${Object.entries(columns[table]).map(([key,type])=>`${key} ${type}`).join(',')})`;
const preflight = NATIONAL_COURSE_TABLE_ORDER.map(table => {
    const key = table === 'course_prep_subjects' ? 'course_id' : 'id';
    return `if exists(select 1 from public.${table} t join ${record(table)} on t.${key}=e.${key} where ${structural[table].map(field=>`t.${field} is distinct from e.${field}`).join(' or ')}) then raise exception 'National ${table} parent conflict: publication cancelled'; end if;`;
}).join('\n');
const inserts = NATIONAL_COURSE_TABLE_ORDER.map(table => {
    const names = Object.keys(columns[table]).join(',');
    return `insert into public.${table}(${names}) select ${Object.keys(columns[table]).map(key=>'e.'+key).join(',')} from ${record(table)} on conflict (${table==='course_prep_subjects'?'course_id,subject_id':'id'}) do nothing;`;
}).join('\n');
const readback = NATIONAL_COURSE_TABLE_ORDER.map(table => {
    const key = table === 'course_prep_subjects' ? 'course_id' : 'id';
    return `if (select count(*) from ${record(table)} join public.${table} t on t.${key}=e.${key}${table==='course_prep_subjects'?' and t.subject_id=e.subject_id':''}) <> ${tables[table].length} then raise exception 'National ${table} readback failed: publication cancelled'; end if;`;
}).join('\n');
// A single DO statement is one transaction: any guard/readback failure rolls
// back the entire statement. Existing teaching bodies are never overwritten.
process.stdout.write(`do $focused_national_publish$\ndeclare p jsonb := $focused_national_payload$${data}$focused_national_payload$::jsonb;\nbegin\n${preflight}\n${inserts}\n${readback}\nend\n$focused_national_publish$;\n`);
