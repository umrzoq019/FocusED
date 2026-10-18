import test from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import { FOCUSED_MASTERY_WORKSHOPS } from '../content/focused-mastery.mjs';
import { FOCUSED_DEPTH_PACKS, FOCUSED_DEPTH_VERSION } from '../content/focused-practice-expansion.mjs';
import { buildDepthTables } from './lib/focused-practice-import.mjs';
import { buildInternationalTables } from './lib/international-prep-import.mjs';
import { AP_SUBJECTS } from '../content/ap-curriculum.mjs';
import { SAT_IELTS_SUBJECTS } from '../content/sat-ielts-curriculum.mjs';
import { CAMBRIDGE_SUBJECTS } from '../content/cambridge-curriculum.mjs';
import { parseLessonContent, lessonRecallCards, lessonWorkedExamples } from '../app/lib/lesson-reading.mjs';
import { splitStudyMath } from '../app/lib/study-math.mjs';
import { orderedStudyMaterials } from '../app/lib/study-materials.mjs';
import { buildMasteryTables, validateMasteryWorkshops, masteryParentRows, planMasteryImport, applyMasteryImport, MASTERY_TABLE_ORDER, readMasteryQuery } from './lib/focused-mastery-import.mjs';

const tables = buildMasteryTables();
function database(initial = {}, options = {}) {
    const parents = masteryParentRows(), saved = Object.fromEntries([...Object.keys(parents), ...MASTERY_TABLE_ORDER].map(table => [table, new Map((initial[table] || parents[table] || []).map(row => [row.id, structuredClone(row)]))]));
    const events = [];
    return { saved, events, from(table) { return {
        select() { return { async in(field, ids) { events.push({ kind: 'read', table }); return options.readFailure === table ? { data: null, error: {} } : { data: [...saved[table].values()].filter(row => ids.includes(row[field])), error: null }; } }; },
        upsert(rows, config) { assert.deepEqual(config, { onConflict: 'id', ignoreDuplicates: true }); return { async select() {
            events.push({ kind: 'write', table }); options.beforeWrite?.(table, rows, saved);
            if (options.writeFailure === table) { options.writeFailure = null; return { data: null, error: {} }; }
            const added = [];
            for (const row of rows) if (!saved[table].has(row.id)) { saved[table].set(row.id, structuredClone(row)); added.push({ id: row.id }); }
            return { data: added, error: null };
        } }; },
    }; } };
}

test('Six mastery lessons and eighteen distinct original sets attach only to four existing first units', () => {
    assert.equal(validateMasteryWorkshops(), true);
    assert.deepEqual(Object.keys(tables), MASTERY_TABLE_ORDER);
    assert.deepEqual(MASTERY_TABLE_ORDER.map(table => tables[table].length), [18, 6, 6]);
    const parents = masteryParentRows(), units = new Set(parents.prep_units.map(row => row.id)), topics = new Set(parents.course_subtopics.map(row => row.id));
    assert.equal(units.size, 4); assert.equal(topics.size, 4);
    for (const table of ['prep_questions', 'prep_materials']) for (const row of tables[table]) assert.ok(units.has(row.unit_id));
    for (const row of tables.course_lectures) assert.ok(topics.has(row.subtopic_id));
    assert.deepEqual(buildMasteryTables(), tables);
    const original = buildInternationalTables([...SAT_IELTS_SUBJECTS, ...CAMBRIDGE_SUBJECTS, ...AP_SUBJECTS]), depth = buildDepthTables();
    for (const table of MASTERY_TABLE_ORDER) {
        const existing = new Set([...original[table], ...depth[table]].map(row => row.id));
        assert.equal(new Set(tables[table].map(row => row.id)).size, tables[table].length);
        for (const row of tables[table]) assert.ok(!existing.has(row.id), 'New content must never reuse a published record ID.');
    }
});

test('Every published workshop exposes exactly three hidden-answer recall cards and real worked examples', () => {
    let recalls = 0, examples = 0;
    for (const row of tables.course_lectures) {
        const doc = parseLessonContent(row.content), cards = lessonRecallCards(doc), models = lessonWorkedExamples(doc);
        assert.equal(cards.length, 3, row.title);
        assert.ok(models.length >= 2, row.title);
        for (const card of cards) {
            assert.ok(card.question.length > 15 && card.answer.length > 20);
            assert.ok(!/\bAnswer:/i.test(card.question), 'The question must not leak its solution before reveal.');
        }
        for (const block of doc.blocks) {
            assert.equal(block.raw, doc.source.slice(block.sourceStart, block.sourceEnd));
            if (block.type === 'math') katex.renderToString(block.text, { displayMode: true, throwOnError: true });
            for (const part of splitStudyMath(block.text || '')) if (part.type === 'math') katex.renderToString(part.text, { throwOnError: true });
        }
        recalls += cards.length; examples += models.length;
    }
    assert.equal(recalls, 18); assert.ok(examples >= 12);
});

test('Core lesson precedes the earlier workshop and new mastery sequence; administrator order still wins', () => {
    const original = buildInternationalTables([...SAT_IELTS_SUBJECTS, ...CAMBRIDGE_SUBJECTS, ...AP_SUBJECTS]);
    for (const workshop of FOCUSED_MASTERY_WORKSHOPS) {
        const row = tables.prep_materials.find(material => material.id.endsWith('-' + workshop.key));
        const core = original.prep_materials.find(material => material.unit_id === row.unit_id && material.id.includes('-lesson-'));
        assert.ok(core, workshop.key);
        const earlier = buildDepthTables().prep_materials.find(material => material.unit_id === row.unit_id);
        const material = { ...row, sortOrder: row.sort_order };
        const sequence = orderedStudyMaterials([material, ...(earlier ? [earlier] : []), core]);
        assert.equal(sequence[0].id, core.id);
        if (earlier) assert.ok(sequence.findIndex(item => item.id === earlier.id) < sequence.findIndex(item => item.id === row.id));
        assert.equal(orderedStudyMaterials([core, { ...material, sortOrder: -1 }])[0].id, material.id);
    }
    const map = new Map(tables.prep_materials.map(row => [row.id, row]));
    for (const pack of FOCUSED_DEPTH_PACKS) assert.ok(!map.has(`${FOCUSED_DEPTH_VERSION}-workshop-${pack.subjectKey}-${pack.unitKey}`));
});

test('Incomplete, copied, out-of-scope, non-original or non-standalone content cannot pass publication', () => {
    for (const mutate of [rows => rows.pop(), rows => rows[0].unitKey = 'next-unreleased-chapter', rows => rows[0].body = 'Coming soon', rows => rows[1].key = rows[0].key, rows => rows[1].body = rows[0].body, rows => rows[1].order = rows[0].order, rows => rows[0].questions[0].answer = 'Later', rows => rows[1].questions[0].question = rows[0].questions[0].question, rows => rows[0].questions[0].sourceType = 'official-past-paper', rows => rows[0].questions[0].question += ' See the lesson.', rows => rows[0].questions[0].minutes = 0]) {
        const rows = structuredClone(FOCUSED_MASTERY_WORKSHOPS); mutate(rows); assert.throws(() => validateMasteryWorkshops(rows));
    }
});

test('All parent and child preflights precede inserts; missing or moved parents and denied reads stop publication', async () => {
    for (const [table, rows] of Object.entries(masteryParentRows())) {
        const missing = database({ [table]: [] });
        await assert.rejects(() => applyMasteryImport(missing, tables), /published parent is missing/);
        assert.ok(!missing.events.some(row => row.kind === 'write'));
        const changed = structuredClone(rows), field = Object.keys(changed[0]).find(key => key !== 'id'); changed[0][field] = 'admin-moved';
        const moved = database({ [table]: changed });
        await assert.rejects(() => applyMasteryImport(moved, tables), /administrator-moved/); assert.ok(!moved.events.some(row => row.kind === 'write'));
    }
    const denied = database({}, { readFailure: 'course_lectures' });
    await assert.rejects(() => applyMasteryImport(denied, tables), /preflight failed/); assert.ok(!denied.events.some(row => row.kind === 'write'));
    const empty = database(); await applyMasteryImport(empty, tables);
    assert.equal(empty.events.findIndex(row => row.kind === 'write'), 7);
});

test('A caller cannot bypass reviewed scope by passing forged, incomplete or extra publication rows', async () => {
    for (const mutate of [rows => rows.prep_questions[0].unit_id = 'unreleased-unit', rows => rows.course_lectures[0].subtopic_id = 'other-course', rows => rows.prep_materials[0].id = 'existing-admin-material', rows => rows.prep_materials[0].url = 'Replaced teaching', rows => rows.prep_questions.pop(), rows => rows.prep_questions[1] = rows.prep_questions[0], rows => rows.users = [{ id: 'original-user' }]]) {
        const forged = structuredClone(tables), db = database(); mutate(forged);
        await assert.rejects(() => applyMasteryImport(db, forged), /reviewed|mastery publication/);
        assert.equal(db.events.length, 0, 'A forged publication stops even before database reads.');
    }
});

test('Existing administrator bodies, title, sequence and answers survive repeat imports byte for byte', async () => {
    const edited = structuredClone(tables);
    for (const table of MASTERY_TABLE_ORDER) for (const row of edited[table]) {
        if ('answer' in row) row.answer = 'Administrator reviewed solution';
        if ('title' in row) row.title = 'Administrator revised title';
        if ('url' in row) { row.url = 'Administrator revised teaching'; row.sort_order = -5; }
        if ('content' in row) { row.content = 'Administrator lesson revision'; row.ord = 2; }
    }
    const db = database(edited), before = structuredClone([...Object.entries(db.saved)].map(([table, rows]) => [table, [...rows.values()]]));
    assert.ok((await applyMasteryImport(db, tables)).complete);
    assert.ok(!db.events.some(row => row.kind === 'write'));
    assert.deepEqual([...Object.entries(db.saved)].map(([table, rows]) => [table, [...rows.values()]]), before);
    for (const [table, field] of [['prep_questions', 'unit_id'], ['prep_materials', 'unit_id'], ['course_lectures', 'subtopic_id']]) {
        const moved = structuredClone(edited); moved[table][0][field] = 'administrator-moved';
        assert.throws(() => planMasteryImport(tables, moved), /administrator moved/);
    }
});

test('Interrupted imports safely resume and preserve a concurrent administrator insert', async () => {
    let raced = false;
    const db = database({}, { writeFailure: 'prep_materials', beforeWrite(table, rows, saved) {
        if (table === 'prep_questions' && !raced) { raced = true; saved[table].set(rows[0].id, { ...rows[0], answer: 'Concurrent reviewed solution' }); }
    } });
    await assert.rejects(() => applyMasteryImport(db, tables), /Earlier inserts are retained/);
    assert.equal(db.saved.prep_questions.size, 18); assert.equal(db.saved.prep_materials.size, 0);
    await applyMasteryImport(db, tables);
    assert.equal(db.saved.prep_questions.get(tables.prep_questions[0].id).answer, 'Concurrent reviewed solution');
    for (const table of MASTERY_TABLE_ORDER) assert.equal(db.saved[table].size, tables[table].length);
});

test('Transient read failures recover with a bounded retry; authorization errors fail immediately', async () => {
    let calls = 0;
    const recovered = await readMasteryQuery(async () => ++calls < 3 ? { status: 503, error: {}, data: null } : { status: 200, error: null, data: [] }, 'fixture');
    assert.equal(calls, 3); assert.deepEqual(recovered.data, []);
    calls = 0;
    const denied = await readMasteryQuery(async () => { calls++; return { status: 403, error: { code: '42501' }, data: null }; }, 'fixture');
    assert.equal(calls, 1); assert.equal(denied.status, 403);
    calls = 0;
    await assert.rejects(() => readMasteryQuery(async () => { calls++; return { status: 0, error: {}, data: null }; }, 'fixture'), /after three attempts/);
    assert.equal(calls, 3);
});
