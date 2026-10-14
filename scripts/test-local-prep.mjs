import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { LOCAL_PREP_SUBJECTS, LOCAL_PREP_UNITS, LOCAL_PREP_SCOPE } from '../content/local-prep-starter.mjs';
import { LOCAL_PREP_TABLE_ORDER, validateLocalPrepContent, buildLocalPrepTables, planLocalPrepImport, applyLocalPrepImport } from './lib/local-prep-import.mjs';

function fakeDatabase(initial = {}, options = {}) {
    const saved = Object.fromEntries(LOCAL_PREP_TABLE_ORDER.map(table => [table, new Map((initial[table] || []).map(row => [row.id, structuredClone(row)]))]));
    const events = [], db = {
        saved, events,
        from(table) {
            assert.ok(saved[table], `Unexpected table ${table}`);
            return {
                select() {
                    return { async in(field, ids) {
                        assert.equal(field, 'id'); assert.ok(ids.length <= 100);
                        events.push({ kind: 'read', table });
                        if (options.readFailure === table) return { data: null, error: { message: 'Read denied' } };
                        return { data: ids.filter(id => saved[table].has(id)).map(id => structuredClone(saved[table].get(id))), error: null };
                    } };
                },
                upsert(rows, config) {
                    assert.deepEqual(config, { onConflict: 'id', ignoreDuplicates: true });
                    assert.ok(rows.length > 0 && rows.length <= 100);
                    return { async select() {
                        events.push({ kind: 'write', table, count: rows.length });
                        options.beforeUpsert?.(table, rows, saved);
                        if (options.writeFailure === table) { options.writeFailure = null; return { data: null, error: { message: 'Write interrupted' } }; }
                        const inserted = [];
                        for (const row of rows) if (!saved[table].has(row.id)) { saved[table].set(row.id, structuredClone(row)); inserted.push({ id: row.id }); }
                        return { data: inserted, error: null };
                    } };
                },
            };
        },
    };
    return db;
}

test('Starter contains the agreed subjects, units, 40 worked questions and 30 shared cards', () => {
    const tables = buildLocalPrepTables();
    assert.deepEqual(LOCAL_PREP_TABLE_ORDER.map(table => tables[table].length), [4, 10, 20, 40, 30]);
    assert.deepEqual(LOCAL_PREP_SUBJECTS.map(subject => [subject.examType, LOCAL_PREP_UNITS.filter(unit => unit.subject === subject.key).length]), [['DTM', 3], ['Presidential', 3], ['Presidential', 2], ['Presidential', 2]]);
    for (const unit of LOCAL_PREP_UNITS) { assert.equal(unit.questions.length, 4); assert.equal(unit.cards.length, 3); }
    for (const card of tables.prep_flashcards) assert.equal(card.user_id, null);
});

test('All generated IDs are unique, repeatable and all foreign keys resolve', () => {
    const tables = buildLocalPrepTables();
    assert.deepEqual(tables, buildLocalPrepTables());
    const ids = Object.values(tables).flat().map(row => row.id);
    assert.equal(new Set(ids).size, ids.length);
    const subjects = new Map(tables.prep_subjects.map(row => [row.id, row])), units = new Map(tables.prep_units.map(row => [row.id, row]));
    for (const row of tables.prep_units) assert.ok(subjects.has(row.subject_id));
    for (const table of ['prep_materials', 'prep_questions', 'prep_flashcards']) for (const row of tables[table]) assert.ok(units.has(row.unit_id));
    for (const card of tables.prep_flashcards) assert.equal(card.subject_id, units.get(card.unit_id).subject_id);
});

test('Text notes use the actual url column, label limited coverage and are paired with official links', () => {
    const tables = buildLocalPrepTables();
    for (const unit of tables.prep_units) {
        const materials = tables.prep_materials.filter(row => row.unit_id === unit.id);
        const note = materials.find(row => row.type === 'Text'), link = materials.find(row => row.type !== 'Text');
        assert.match(note.url, /Starter practice/); assert.match(note.url, /to‘liq dastur qamrovini va’da qilmaydi/);
        assert.ok(note.url.length > 1000); assert.equal(Object.hasOwn(note, 'content'), false);
        const source = new URL(link.url); assert.equal(source.protocol, 'https:');
        assert.ok(LOCAL_PREP_SCOPE.officialSources.some(item => item.url === link.url));
    }
});

test('Validation rejects broken subjects/sources, duplicate keys and malformed exercises before import', () => {
    const units = structuredClone(LOCAL_PREP_UNITS);
    units[0].subject = 'missing'; assert.throws(() => validateLocalPrepContent(LOCAL_PREP_SUBJECTS, units), /Unknown subject/);
    units[0].subject = LOCAL_PREP_UNITS[0].subject; units[0].source = 'missing'; assert.throws(() => validateLocalPrepContent(LOCAL_PREP_SUBJECTS, units), /Unknown official source/);
    units[0].source = LOCAL_PREP_UNITS[0].source; units[0].questions[0] = ['Prompt only']; assert.throws(() => validateLocalPrepContent(LOCAL_PREP_SUBJECTS, units), /prompt and answer/);
    const subjects = structuredClone(LOCAL_PREP_SUBJECTS); subjects[1].key = subjects[0].key; assert.throws(() => validateLocalPrepContent(subjects), /duplicate key/);
    const scope = structuredClone(LOCAL_PREP_SCOPE); scope.officialSources[0].url = 'https://unverified.example/source'; assert.throws(() => validateLocalPrepContent(LOCAL_PREP_SUBJECTS, LOCAL_PREP_UNITS, scope), /Unapproved official source/);
});

test('Import preserves administrator edits and unrelated rows, then reruns without writes', async () => {
    const tables = buildLocalPrepTables(), edited = { ...tables.prep_questions[0], question: 'Administrator edited question', answer: 'Administrator edited answer' };
    const db = fakeDatabase({ prep_questions: [edited, { id: 'original-question', unit_id: 'original-unit', question: 'Original content', answer: 'Original answer' }], prep_subjects: [{ ...tables.prep_subjects[0], name: 'Administrator renamed subject' }] });
    const result = await applyLocalPrepImport(db, tables);
    assert.equal(result.verifiedRows, 104); assert.equal(result.tables.reduce((sum, row) => sum + row.insertedRows, 0), 102);
    assert.deepEqual(db.saved.prep_questions.get(edited.id), edited);
    assert.equal(db.saved.prep_subjects.get(tables.prep_subjects[0].id).name, 'Administrator renamed subject');
    assert.equal(db.saved.prep_questions.get('original-question').question, 'Original content');
    db.events.length = 0;
    const rerun = await applyLocalPrepImport(db, tables);
    assert.equal(rerun.tables.reduce((sum, row) => sum + row.insertedRows, 0), 0);
    assert.equal(db.events.filter(event => event.kind === 'write').length, 0);
});

test('An administrator-created row racing preflight is retained by conflict-ignore inserts', async () => {
    const tables = buildLocalPrepTables();
    const db = fakeDatabase({}, { beforeUpsert(table, rows, saved) {
        if (table === 'prep_materials') saved[table].set(rows[0].id, { ...rows[0], url: 'Admin created this text while import was running' });
    } });
    const result = await applyLocalPrepImport(db, tables);
    assert.equal(result.tables.find(row => row.table === 'prep_materials').insertedRows, 19);
    assert.equal(db.saved.prep_materials.get(tables.prep_materials[0].id).url, 'Admin created this text while import was running');
});

test('Moved seeded parents stop preflight before every write', async () => {
    const tables = buildLocalPrepTables();
    const db = fakeDatabase({ prep_units: [{ ...tables.prep_units[0], subject_id: 'administrator-reassigned-subject' }] });
    await assert.rejects(() => applyLocalPrepImport(db, tables), /was moved by an administrator/);
    assert.equal(db.events.filter(event => event.kind === 'write').length, 0);
    assert.throws(() => planLocalPrepImport(tables, { prep_subjects: [{ ...tables.prep_subjects[0], exam_type: 'A-level' }] }), /was moved by an administrator/);
});

test('A schema/access read failure prevents partial publishing', async () => {
    const db = fakeDatabase({}, { readFailure: 'prep_flashcards' });
    await assert.rejects(() => applyLocalPrepImport(db), /preflight failed/);
    assert.equal(db.events.filter(event => event.kind === 'write').length, 0);
});

test('Interrupted publishing can resume without altering earlier rows', async () => {
    const db = fakeDatabase({}, { writeFailure: 'prep_questions' });
    await assert.rejects(() => applyLocalPrepImport(db), /Earlier inserts are retained/);
    assert.equal(db.saved.prep_materials.size, 20); assert.equal(db.saved.prep_questions.size, 0);
    const tables = buildLocalPrepTables(), materialId = tables.prep_materials[0].id;
    db.saved.prep_materials.get(materialId).url = 'Edited between attempts';
    const retry = await applyLocalPrepImport(db);
    assert.equal(retry.verifiedRows, 104); assert.equal(db.saved.prep_materials.get(materialId).url, 'Edited between attempts');
    assert.equal(retry.tables.reduce((sum, row) => sum + row.insertedRows, 0), 70);
});

test('Importer batches larger libraries at 100 rows', async () => {
    const tables = buildLocalPrepTables();
    tables.prep_questions = Array.from({ length: 235 }, (_, i) => ({ ...tables.prep_questions[0], id: `batch-question-${i}` }));
    const db = fakeDatabase(), result = await applyLocalPrepImport(db, tables);
    assert.equal(result.verifiedRows, 299);
    assert.deepEqual(db.events.filter(event => event.kind === 'write' && event.table === 'prep_questions').map(event => event.count), [100, 100, 35]);
});

test('Default CLI preview runs without credentials or cloud access', () => {
    const environment = { ...process.env, NEXT_PUBLIC_SUPABASE_URL: '', SUPABASE_SERVICE_ROLE_KEY: '' };
    const run = spawnSync(process.execPath, [fileURLToPath(new URL('./seed-local-prep.mjs', import.meta.url))], { encoding: 'utf8', env: environment });
    assert.equal(run.status, 0, run.stderr);
    const preview = JSON.parse(run.stdout);
    assert.equal(preview.mode, 'preview'); assert.equal(preview.cloudAccess, false);
    assert.deepEqual(preview.tables.map(row => row.rows), [4, 10, 20, 40, 30]);
});
