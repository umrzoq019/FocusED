import { LOCAL_PREP_NAMESPACE, LOCAL_PREP_SCOPE, LOCAL_PREP_SUBJECTS, LOCAL_PREP_UNITS, starterNotes } from '../../content/local-prep-starter.mjs';

export const LOCAL_PREP_TABLE_ORDER = ['prep_subjects', 'prep_units', 'prep_materials', 'prep_questions', 'prep_flashcards'];
const id = (kind, key) => `${LOCAL_PREP_NAMESPACE}-${kind}-${key}`;
const text = (value, label) => {
    if (typeof value !== 'string' || !value.trim()) throw new Error(`${label} must contain text.`);
};
function uniqueKeys(rows, label) {
    const keys = new Set();
    for (const row of rows) {
        if (!/^[a-z][a-z0-9-]*$/.test(row.key || '')) throw new Error(`${label}: invalid stable key.`);
        if (keys.has(row.key)) throw new Error(`${label}: duplicate key ${row.key}.`);
        keys.add(row.key);
    }
    return keys;
}

export function validateLocalPrepContent(subjects = LOCAL_PREP_SUBJECTS, units = LOCAL_PREP_UNITS, scope = LOCAL_PREP_SCOPE) {
    const subjectKeys = uniqueKeys(subjects, 'Subject');
    uniqueKeys(units, 'Unit');
    const sourceKeys = uniqueKeys(scope.officialSources, 'Source');
    for (const source of scope.officialSources) {
        text(source.title, 'Source title');
        const url = new URL(source.url);
        if (url.protocol !== 'https:' || !['uzbmb.uz', 'ariza.piima.uz', 'gov.uz', 'api-portal.gov.uz'].includes(url.hostname)) throw new Error(`Unapproved official source: ${source.key}.`);
    }
    for (const subject of subjects) {
        if (!['DTM', 'Presidential'].includes(subject.examType)) throw new Error(`Unsupported exam type: ${subject.examType}.`);
        text(subject.name, 'Subject name');
        if (!units.some(unit => unit.subject === subject.key)) throw new Error(`Subject has no units: ${subject.key}.`);
    }
    for (const unit of units) {
        if (!subjectKeys.has(unit.subject)) throw new Error(`Unknown subject for ${unit.key}.`);
        if (!sourceKeys.has(unit.source)) throw new Error(`Unknown official source for ${unit.key}.`);
        text(unit.name, 'Unit name');
        text(unit.notes, 'Study notes');
        if (!Array.isArray(unit.questions) || !unit.questions.length || !Array.isArray(unit.cards) || !unit.cards.length) throw new Error(`Empty practice unit: ${unit.key}.`);
        for (const [kind, pairs] of [['Question', unit.questions], ['Flashcard', unit.cards]]) {
            const fronts = new Set();
            for (const pair of pairs) {
                if (!Array.isArray(pair) || pair.length !== 2) throw new Error(`${kind} must have a prompt and answer: ${unit.key}.`);
                text(pair[0], `${kind} prompt`); text(pair[1], `${kind} answer`);
                if (fronts.has(pair[0].trim())) throw new Error(`Duplicate ${kind.toLowerCase()} in ${unit.key}.`);
                fronts.add(pair[0].trim());
            }
        }
    }
    return true;
}

export function buildLocalPrepTables() {
    validateLocalPrepContent();
    const sources = new Map(LOCAL_PREP_SCOPE.officialSources.map(source => [source.key, source]));
    const tables = Object.fromEntries(LOCAL_PREP_TABLE_ORDER.map(table => [table, []]));
    tables.prep_subjects = LOCAL_PREP_SUBJECTS.map(subject => ({ id: id('subject', subject.key), exam_type: subject.examType, name: subject.name }));
    for (const unit of LOCAL_PREP_UNITS) {
        const unitId = id('unit', unit.key), subjectId = id('subject', unit.subject), source = sources.get(unit.source);
        tables.prep_units.push({ id: unitId, subject_id: subjectId, name: unit.name });
        // The existing cloud schema stores both text and links in url; it has no content column.
        tables.prep_materials.push({ id: id('notes', unit.key), unit_id: unitId, title: `${unit.name} — FocusED konspekti`, type: 'Text', url: starterNotes(unit) });
        tables.prep_materials.push({ id: id('source', unit.key), unit_id: unitId, title: source.title, type: source.url.endsWith('.pdf') ? 'PDF' : 'Link', url: source.url });
        unit.questions.forEach(([question, answer], index) => tables.prep_questions.push({ id: id('question', `${unit.key}-${index + 1}`), unit_id: unitId, question, answer }));
        unit.cards.forEach(([front, back], index) => tables.prep_flashcards.push({ id: id('card', `${unit.key}-${index + 1}`), unit_id: unitId, subject_id: subjectId, front, back, user_id: null }));
    }
    return tables;
}

export function planLocalPrepImport(tables, existing = {}) {
    const plan = [];
    for (const table of LOCAL_PREP_TABLE_ORDER) {
        const cloud = new Map((existing[table] || []).map(row => [row.id, row]));
        const structuralField = table === 'prep_subjects' ? 'exam_type' : table === 'prep_units' ? 'subject_id' : null;
        for (const row of tables[table]) {
            const saved = cloud.get(row.id);
            // Honor edited names/text, but stop if an administrator deliberately moved a seeded parent.
            if (saved && structuralField && saved[structuralField] !== row[structuralField]) throw new Error(`${table}: ${row.id} was moved by an administrator; no rows were imported. Review the parent before retrying.`);
        }
        plan.push({ table, sourceRows: tables[table].length, preservedRows: tables[table].filter(row => cloud.has(row.id)).length, missingRows: tables[table].filter(row => !cloud.has(row.id)) });
    }
    return plan;
}

export async function inspectLocalPrepImport(db, tables = buildLocalPrepTables()) {
    const existing = {};
    // All reads finish before any writes, so schema/access/parent conflicts cannot start a partial import.
    for (const table of LOCAL_PREP_TABLE_ORDER) {
        existing[table] = [];
        const columns = table === 'prep_subjects' ? 'id,exam_type' : table === 'prep_units' ? 'id,subject_id' : 'id';
        for (let start = 0; start < tables[table].length; start += 100) {
            const ids = tables[table].slice(start, start + 100).map(row => row.id);
            const { data, error } = await db.from(table).select(columns).in('id', ids);
            if (error) throw new Error(`${table} preflight failed: ${error.message}`);
            if (!Array.isArray(data)) throw new Error(`${table} preflight returned invalid data.`);
            existing[table].push(...data);
        }
    }
    return planLocalPrepImport(tables, existing);
}

export async function applyLocalPrepImport(db, tables = buildLocalPrepTables()) {
    const plan = await inspectLocalPrepImport(db, tables), report = [];
    for (const item of plan) {
        let insertedRows = 0;
        for (let start = 0; start < item.missingRows.length; start += 100) {
            // DO NOTHING on id conflict also preserves any edit/create that races the preflight reads.
            const { data, error } = await db.from(item.table).upsert(item.missingRows.slice(start, start + 100), { onConflict: 'id', ignoreDuplicates: true }).select('id');
            if (error) throw new Error(`${item.table} import failed: ${error.message}. Earlier inserts are retained; retry inserts only missing rows.`);
            if (!Array.isArray(data)) throw new Error(`${item.table} import returned invalid data.`);
            insertedRows += data.length;
        }
        report.push({ table: item.table, sourceRows: item.sourceRows, preservedRows: item.preservedRows, insertedRows });
    }
    const checked = await inspectLocalPrepImport(db, tables);
    const missingRows = checked.reduce((sum, item) => sum + item.missingRows.length, 0);
    if (missingRows) throw new Error(`Import verification found ${missingRows} missing rows. Retry the import to finish.`);
    return { mode: 'applied', tables: report, verifiedRows: checked.reduce((sum, item) => sum + item.sourceRows, 0) };
}
