import { IELTS_LISTENING_VERSION, IELTS_LISTENING_UNIT, IELTS_LISTENING_SETS, listeningQuestionRows } from '../../content/ielts-listening-practice.mjs';
import { curriculumUUID } from './international-prep-import.mjs';

export const IELTS_LISTENING_TABLES = ['prep_questions', 'prep_materials', 'course_lectures'];
const subjectKey = 'ielts-academic-listening', topicKey = subjectKey + '-listening-evidence';
export const IELTS_LISTENING_PARENTS = {
    prep_subjects: [{ id: 'focused-international-v1-subject-' + subjectKey, exam_type: 'IELTS' }],
    prep_units: [{ id: IELTS_LISTENING_UNIT, subject_id: 'focused-international-v1-subject-' + subjectKey }],
    courses: [{ id: curriculumUUID('course', subjectKey), code: 'FOCUSED-' + subjectKey.toUpperCase() }],
    course_subtopics: [{ id: curriculumUUID('unit', topicKey), course_id: curriculumUUID('course', subjectKey) }],
};
const childFields = { prep_questions: 'unit_id', prep_materials: 'unit_id', course_lectures: 'subtopic_id' };
export function buildIeltsListeningTables() {
    const tables = { prep_questions: listeningQuestionRows(), prep_materials: [], course_lectures: [] };
    IELTS_LISTENING_SETS.forEach((set, index) => {
        const body = `# ${set.title}\n\nOriginal FocusED short listening practice · English\n\n## How to use this recording\n\nOpen the Listening lab in this unit for the actual audio, six questions and answer review. Study mode allows replay and the transcript. Once-only mode plays the recording once at normal speed, then gives two minutes to check answers. It is a short skill practice, not a complete 40-question IELTS mock and not an official band estimate. The synthetic voice narrates original text, not a real exam recording.\n\n${set.instructions}\n\n## Recording\n\n[Play the original audio](${set.audio})\n\n## Before you listen\n\nRead the question stems and identify the kind of answer needed. In note completion, use the printed words around the gap to predict a number, a place, a name or an object. In map matching, orient yourself from the named gate and the compass direction. In multiple choice, compare the meaning of every option rather than matching a single word. Do not read the following transcript until you have attempted the questions.\n\n## Transcript\n\n${set.transcript}\n\n## Questions\n\n${set.questions.map((question, i) => `${i + 1}. ${question.prompt}${question.options ? '\n' + question.options.map((option, j) => `${String.fromCharCode(65 + j)}. ${option}`).join('\n') : ''}`).join('\n\n')}\n\n## Answers and evidence\n\n${set.questions.map((question, i) => `${i + 1}. ${question.answers.join(' / ')}. ${question.explanation}`).join('\n\n')}\n\n## Diagnose the missed answer\n\nIdentify whether you missed a correction, lost your position, confused a location, selected an unsupported claim or entered the wrong form. Locate the exact supporting sentence in the transcript, then listen to that portion in Study mode. Repeat without the transcript after a break. A six-question raw score cannot establish your IELTS band.\n\n[Official IELTS Listening format](https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-listening) · [Audio provenance](/audio/ielts-listening/credits.txt)`;
        tables.prep_materials.push({ id: `${IELTS_LISTENING_VERSION}-${set.key}-workshop`, unit_id: IELTS_LISTENING_UNIT, title: set.title, type: 'Text', url: body });
        tables.course_lectures.push({ id: curriculumUUID(IELTS_LISTENING_VERSION, set.key), subtopic_id: IELTS_LISTENING_PARENTS.course_subtopics[0].id, title: set.title, content: body, video_url: null, ord: 43 + index });
    });
    return tables;
}
export function planIeltsListeningImport(tables, existing = {}) {
    return IELTS_LISTENING_TABLES.map(table => {
        const saved = new Map((existing[table] || []).map(row => [row.id, row]));
        for (const row of tables[table]) if (saved.has(row.id) && saved.get(row.id)[childFields[table]] !== row[childFields[table]]) throw new Error(`${table}: administrator moved an audio record. No writes started.`);
        return { table, preservedRows: tables[table].filter(row => saved.has(row.id)).length, missingRows: tables[table].filter(row => !saved.has(row.id)) };
    });
}
async function read(db, table, ids) {
    const { data, error } = await db.from(table).select('*').in('id', ids);
    if (error || !Array.isArray(data)) throw new Error(`${table}: read preflight failed.`);
    return data;
}
export async function inspectIeltsListeningImport(db, tables = buildIeltsListeningTables()) {
    for (const [table, expected] of Object.entries(IELTS_LISTENING_PARENTS)) {
        const saved = new Map((await read(db, table, expected.map(row => row.id))).map(row => [row.id, row]));
        for (const row of expected) if (!saved.has(row.id) || Object.keys(row).some(key => saved.get(row.id)[key] !== row[key])) throw new Error(`${table}: published parent missing or moved. No writes started.`);
    }
    const existing = {}; for (const table of IELTS_LISTENING_TABLES) existing[table] = await read(db, table, tables[table].map(row => row.id));
    return { plan: planIeltsListeningImport(tables, existing), existing };
}
export async function applyIeltsListeningImport(db, tables = buildIeltsListeningTables()) {
    const before = await inspectIeltsListeningImport(db, tables), report = [];
    for (const item of before.plan) {
        let inserted = 0;
        if (item.missingRows.length) {
            const { data, error } = await db.from(item.table).upsert(item.missingRows, { onConflict: 'id', ignoreDuplicates: true }).select('id');
            if (error || !Array.isArray(data)) throw new Error(`${item.table}: additive import interrupted; rerun preserves existing rows.`);
            inserted = data.length;
        }
        report.push({ table: item.table, inserted, preserved: item.preservedRows });
    }
    const after = await inspectIeltsListeningImport(db, tables);
    if (after.plan.some(item => item.missingRows.length)) throw new Error('Some listening records are missing.');
    for (const table of IELTS_LISTENING_TABLES) {
        const saved = new Map(after.existing[table].map(row => [row.id, row]));
        for (const original of before.existing[table]) if (JSON.stringify(original) !== JSON.stringify(saved.get(original.id))) throw new Error(`${table}: concurrent content change found; inspect before continuing.`);
    }
    return { complete: true, existingRowsUnchanged: true, tables: report };
}
