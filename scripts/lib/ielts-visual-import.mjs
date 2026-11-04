import { IELTS_TASK_ONE_VISUAL_VERSION, IELTS_TASK_ONE_VISUAL_WORKSHOPS } from '../../content/ielts-task-one-visuals.mjs';
import { curriculumUUID } from './international-prep-import.mjs';

export const IELTS_VISUAL_UNIT = 'focused-international-v1-unit-ielts-academic-writing-task-one-data';
export const IELTS_VISUAL_TABLES = ['prep_questions', 'prep_materials', 'course_lectures'];
const childFields = { prep_questions: 'unit_id', prep_materials: 'unit_id', course_lectures: 'subtopic_id' };
export const IELTS_VISUAL_PARENTS = {
    prep_subjects: [{ id: 'focused-international-v1-subject-ielts-academic-writing', exam_type: 'IELTS' }],
    prep_units: [{ id: IELTS_VISUAL_UNIT, subject_id: 'focused-international-v1-subject-ielts-academic-writing' }],
    courses: [{ id: '0d0431a5-7734-8834-a304-4e231dd87e28', code: 'FOCUSED-IELTS-ACADEMIC-WRITING' }],
    course_subtopics: [{ id: 'b06b65ab-f144-8eb7-8aa6-dffdf8c349aa', course_id: '0d0431a5-7734-8834-a304-4e231dd87e28' }],
};

export function buildIeltsVisualTables() {
    const tables = Object.fromEntries(IELTS_VISUAL_TABLES.map(table => [table, []]));
    for (const workshop of IELTS_TASK_ONE_VISUAL_WORKSHOPS) {
        if (workshop.model.trim().split(/\s+/).length < 150 || workshop.questions.length !== 3) throw new Error('Incomplete Task 1 workshop.');
        const stable = (...parts) => [IELTS_TASK_ONE_VISUAL_VERSION, workshop.key, ...parts].join('-');
        tables.prep_materials.push({ id: stable('workshop'), unit_id: IELTS_VISUAL_UNIT, title: workshop.title, type: 'Text', url: workshop.body });
        tables.course_lectures.push({ id: curriculumUUID(IELTS_TASK_ONE_VISUAL_VERSION, workshop.key), subtopic_id: IELTS_VISUAL_PARENTS.course_subtopics[0].id, title: workshop.title, content: workshop.body, video_url: null, ord: 40 + workshop.order });
        for (const row of workshop.questions) tables.prep_questions.push({ id: stable('question', row.key), unit_id: IELTS_VISUAL_UNIT,
            question: `Original FocusED practice · ${row.skill}\nSuggested time: ${row.minutes} minutes\n\n${row.question}`,
            answer: `Original worked solution / review guide\n\n${row.answer}` });
    }
    return tables;
}

export function planIeltsVisualImport(tables, existing = {}) {
    return IELTS_VISUAL_TABLES.map(table => {
        const saved = new Map((existing[table] || []).map(row => [row.id, row]));
        for (const row of tables[table]) if (saved.has(row.id) && saved.get(row.id)[childFields[table]] !== row[childFields[table]]) throw new Error(`${table}: an existing record has moved. No writes started.`);
        return { table, preservedRows: tables[table].filter(row => saved.has(row.id)).length, missingRows: tables[table].filter(row => !saved.has(row.id)) };
    });
}

async function read(db, table, ids) {
    const { data, error } = await db.from(table).select('*').in('id', ids);
    if (error || !Array.isArray(data)) throw new Error(`${table}: read preflight failed.`);
    return data;
}
export async function inspectIeltsVisualImport(db, tables = buildIeltsVisualTables()) {
    for (const [table, expected] of Object.entries(IELTS_VISUAL_PARENTS)) {
        const saved = new Map((await read(db, table, expected.map(row => row.id))).map(row => [row.id, row]));
        for (const row of expected) if (!saved.has(row.id) || Object.keys(row).some(key => saved.get(row.id)[key] !== row[key])) throw new Error(`${table}: published parent missing or administrator-moved. No writes started.`);
    }
    const existing = {};
    for (const table of IELTS_VISUAL_TABLES) existing[table] = await read(db, table, tables[table].map(row => row.id));
    return { plan: planIeltsVisualImport(tables, existing), existing };
}
export async function applyIeltsVisualImport(db, tables = buildIeltsVisualTables()) {
    const before = await inspectIeltsVisualImport(db, tables), report = [];
    for (const item of before.plan) {
        let inserted = 0;
        if (item.missingRows.length) {
            const { data, error } = await db.from(item.table).upsert(item.missingRows, { onConflict: 'id', ignoreDuplicates: true }).select('id');
            if (error || !Array.isArray(data)) throw new Error(`${item.table}: additive import interrupted; rerun preserves existing rows.`);
            inserted = data.length;
        }
        report.push({ table: item.table, inserted, preserved: item.preservedRows });
    }
    const after = await inspectIeltsVisualImport(db, tables);
    if (after.plan.some(item => item.missingRows.length)) throw new Error('Some visual records are missing after import.');
    for (const table of IELTS_VISUAL_TABLES) {
        const saved = new Map(after.existing[table].map(row => [row.id, row]));
        for (const original of before.existing[table]) if (JSON.stringify(original) !== JSON.stringify(saved.get(original.id))) throw new Error(`${table}: existing content changed during verification; inspect concurrent edits.`);
    }
    return { complete: true, existingRowsUnchanged: true, tables: report };
}
