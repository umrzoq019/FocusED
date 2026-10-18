import { FOCUSED_MASTERY_WORKSHOPS, FOCUSED_MASTERY_VERSION } from '../../content/focused-mastery.mjs';
import { SAT_IELTS_SUBJECTS } from '../../content/sat-ielts-curriculum.mjs';
import { AP_SUBJECTS } from '../../content/ap-curriculum.mjs';
import { CAMBRIDGE_COMPUTER_SCIENCE_SUBJECTS } from '../../content/cambridge-computer-science.mjs';
import { curriculumUUID } from './international-prep-import.mjs';

export const MASTERY_TABLE_ORDER = ['prep_questions', 'prep_materials', 'course_lectures'];
export const MASTERY_RELEASE_SCOPE = Object.freeze({
    'ielts-academic-reading/reading-evidence': 2,
    'calculus-ab/limits-continuity': 1,
    'calculus-bc/limits-continuity': 1,
    'cambridge-9618-information-representation/data-representation': 2,
});
const subjects = [...SAT_IELTS_SUBJECTS, ...AP_SUBJECTS, ...CAMBRIDGE_COMPUTER_SCIENCE_SUBJECTS];
const baseline = 'focused-international-v1';
const keyPattern = /^[a-z][a-z0-9-]*$/;
const words = value => typeof value === 'string' ? value.trim().split(/\s+/).length : 0;
const stable = (...parts) => [FOCUSED_MASTERY_VERSION, ...parts].join('-');
const parentFields = { prep_subjects: 'exam_type', prep_units: 'subject_id', courses: 'code', course_subtopics: 'course_id' };
const childFields = { prep_questions: 'unit_id', prep_materials: 'unit_id', course_lectures: 'subtopic_id' };

export function validateMasteryWorkshops(workshops = FOCUSED_MASTERY_WORKSHOPS) {
    if (!Array.isArray(workshops) || workshops.length !== 6) throw new Error('All six completed mastery workshops are required.');
    const seen = new Set(), prompts = new Set(), bodies = new Set(), scopes = new Map();
    for (const workshop of workshops) {
        const scope = `${workshop.subjectKey}/${workshop.unitKey}`;
        const subject = subjects.find(row => row.key === workshop.subjectKey);
        if (!Object.hasOwn(MASTERY_RELEASE_SCOPE, scope) || !subject?.units.some(row => row.key === workshop.unitKey)) throw new Error('An unreleased subject or unit cannot enter this content release.');
        if (!keyPattern.test(workshop.key || '') || seen.has(workshop.key)) throw new Error('Every mastery workshop needs a unique stable key.');
        seen.add(workshop.key);
        const orders = scopes.get(scope) || new Set();
        if (!Number.isInteger(workshop.order) || workshop.order < 1 || workshop.order > MASTERY_RELEASE_SCOPE[scope] || orders.has(workshop.order)) throw new Error('Workshop sequence is incomplete or duplicated.');
        orders.add(workshop.order); scopes.set(scope, orders);
        if (words(workshop.title) < 3 || words(workshop.body) < 900 || words(workshop.body) > 1600 || bodies.has(workshop.body)) throw new Error('A complete, distinct teaching body and descriptive title are required.');
        bodies.add(workshop.body);
        if (/\b(?:TODO|TBD|lorem ipsum|answer coming soon)\b/i.test(workshop.body)) throw new Error('Incomplete teaching placeholders cannot be published.');
        if (!Array.isArray(workshop.questions) || workshop.questions.length !== 3) throw new Error('Each workshop must include three independently answerable question sets.');
        const questionKeys = new Set();
        for (const row of workshop.questions) {
            if (!keyPattern.test(row.key || '') || questionKeys.has(row.key)) throw new Error('Each question set needs a unique stable key.');
            questionKeys.add(row.key);
            if (words(row.skill) < 2 || typeof row.question !== 'string' || row.question.trim().length < 80 || typeof row.answer !== 'string' || row.answer.trim().length < 220) throw new Error('A complete standalone question and explained answer are required.');
            if (!Number.isInteger(row.minutes) || row.minutes < 2 || row.minutes > 60) throw new Error('Suggested study time is invalid.');
            if (row.sourceType && row.sourceType !== 'original') throw new Error('Official paper text must remain at its publisher.');
            const normalized = row.question.toLowerCase().replace(/\s+/g, ' ').trim();
            if (prompts.has(normalized)) throw new Error('Repeated questions cannot count as new practice.');
            prompts.add(normalized);
            if (/\b(?:see (?:the )?(?:lesson|above)|passage above|as shown above)\b/i.test(row.question)) throw new Error('Practice questions must contain their own data and passages.');
        }
    }
    for (const [scope, expected] of Object.entries(MASTERY_RELEASE_SCOPE)) if (scopes.get(scope)?.size !== expected) throw new Error('A planned first-unit workshop is missing.');
    return true;
}

export function buildMasteryTables(workshops = FOCUSED_MASTERY_WORKSHOPS) {
    validateMasteryWorkshops(workshops);
    const tables = Object.fromEntries(MASTERY_TABLE_ORDER.map(table => [table, []]));
    for (const workshop of workshops) {
        const unitKey = `${workshop.subjectKey}-${workshop.unitKey}`;
        const unitId = `${baseline}-unit-${unitKey}`, topicId = curriculumUUID('unit', unitKey);
        const title = `Mastery workshop: ${workshop.title.replace(/^Workshop:\s*/i, '')}`;
        const teaching = workshop.body.replace(/^# [^\n]+\n+/, '');
        const body = `Original FocusED teaching and practice · English\n\n${teaching}\n\n## About this workshop\n\nThis is original FocusED study material within the existing unit. Suggested timings guide practice; they are not official examination timings. Use the three separate topic question sets after studying. This workshop is not a reproduced past paper or a calibrated mock examination.\n`;
        for (const row of workshop.questions) tables.prep_questions.push({
            id: stable('question', workshop.key, row.key), unit_id: unitId,
            question: `Original FocusED practice · ${row.skill}\nSuggested time: ${row.minutes} minutes\n\n${row.question}`,
            answer: `Original worked solution / review guide\n\n${row.answer}`,
        });
        tables.prep_materials.push({ id: stable('workshop', workshop.key), unit_id: unitId, title, type: 'Text', url: body, sort_order: 1000 + 10 * workshop.order });
        tables.course_lectures.push({ id: curriculumUUID(FOCUSED_MASTERY_VERSION, 'workshop', workshop.key), subtopic_id: topicId, title, content: body, video_url: null, ord: 30 + workshop.order });
    }
    return tables;
}

// Only the four previously published units are dependencies. This importer
// cannot create courses, subjects or syllabus units and never updates a row.
export function masteryParentRows() {
    const parents = { prep_subjects: [], prep_units: [], courses: [], course_subtopics: [] };
    for (const scope of Object.keys(MASTERY_RELEASE_SCOPE)) {
        const [subjectKey, unitKey] = scope.split('/'), subject = subjects.find(row => row.key === subjectKey);
        parents.prep_subjects.push({ id: `${baseline}-subject-${subjectKey}`, exam_type: subject.examType });
        parents.prep_units.push({ id: `${baseline}-unit-${subjectKey}-${unitKey}`, subject_id: `${baseline}-subject-${subjectKey}` });
        parents.courses.push({ id: curriculumUUID('course', subjectKey), code: 'FOCUSED-' + subjectKey.toUpperCase() });
        parents.course_subtopics.push({ id: curriculumUUID('unit', subjectKey + '-' + unitKey), course_id: curriculumUUID('course', subjectKey) });
    }
    return parents;
}

export function planMasteryImport(tables, existing = {}) {
    return MASTERY_TABLE_ORDER.map(table => {
        const saved = new Map((existing[table] || []).map(row => [row.id, row]));
        for (const row of tables[table]) if (saved.has(row.id) && saved.get(row.id)[childFields[table]] !== row[childFields[table]]) throw new Error(`${table}: an administrator moved a mastery record. No writes started.`);
        return { table, sourceRows: tables[table].length, preservedRows: tables[table].filter(row => saved.has(row.id)).length, missingRows: tables[table].filter(row => !saved.has(row.id)) };
    });
}
export function validateMasteryTables(tables) {
    const canonical = buildMasteryTables();
    if (!tables || Object.keys(tables).length !== MASTERY_TABLE_ORDER.length) throw new Error('Only the reviewed mastery tables may be published.');
    for (const table of MASTERY_TABLE_ORDER) {
        const rows = tables[table];
        if (!Array.isArray(rows) || rows.length !== canonical[table].length) throw new Error('The reviewed mastery publication is incomplete.');
        const expected = new Map(canonical[table].map(row => [row.id, row])), seen = new Set();
        for (const row of rows) {
            const original = expected.get(row?.id);
            if (!original || seen.has(row.id) || Object.keys(row).length !== Object.keys(original).length || Object.entries(original).some(([field, value]) => row[field] !== value)) throw new Error('A mastery publication row differs from its reviewed source or released parent.');
            seen.add(row.id);
        }
    }
    return true;
}
async function readRows(db, table, rows, field) {
    const result = await readMasteryQuery(() => db.from(table).select(`id,${field}`).in('id', rows.map(row => row.id)), table);
    if (result.error || !Array.isArray(result.data)) throw new Error(`${table}: mastery preflight failed; no writes started.`);
    return result.data;
}
// Retry only failed reads caused by transport/server throttling. Permission,
// schema and scope errors fail immediately. Inserts are never retried here.
export async function readMasteryQuery(query, table) {
    for (let attempt = 0; attempt < 3; attempt++) {
        const result = await query();
        if (!result.error || ![0, 429, 500, 502, 503, 504].includes(result.status)) return result;
        if (attempt === 2) throw new Error(`${table}: cloud read unavailable after three attempts (HTTP ${result.status}).`);
        await new Promise(resolve => setTimeout(resolve, 250 * (attempt + 1)));
    }
}
export async function inspectMasteryImport(db, tables = buildMasteryTables()) {
    validateMasteryTables(tables);
    for (const [table, rows] of Object.entries(masteryParentRows())) {
        const field = parentFields[table], saved = new Map((await readRows(db, table, rows, field)).map(row => [row.id, row]));
        for (const row of rows) if (!saved.has(row.id) || saved.get(row.id)[field] !== row[field]) throw new Error(`${table}: a published parent is missing or administrator-moved. No writes started.`);
    }
    const existing = {};
    for (const table of MASTERY_TABLE_ORDER) existing[table] = await readRows(db, table, tables[table], childFields[table]);
    return planMasteryImport(tables, existing);
}
export async function applyMasteryImport(db, tables = buildMasteryTables()) {
    const plan = await inspectMasteryImport(db, tables), report = [];
    for (const item of plan) {
        let insertedRows = 0;
        if (item.missingRows.length) {
            const result = await db.from(item.table).upsert(item.missingRows, { onConflict: 'id', ignoreDuplicates: true }).select('id');
            if (result.error || !Array.isArray(result.data)) throw new Error(`${item.table}: mastery import interrupted. Earlier inserts are retained; retry safely preserves existing edits.`);
            insertedRows = result.data.length;
        }
        report.push({ table: item.table, sourceRows: item.sourceRows, preservedRows: item.preservedRows, insertedRows });
    }
    const checked = await inspectMasteryImport(db, tables);
    if (checked.some(row => row.missingRows.length)) throw new Error('Mastery verification found missing rows; retry the resumable import.');
    return { complete: true, tables: report };
}
