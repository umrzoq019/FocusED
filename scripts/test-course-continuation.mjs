import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { COURSE_CONTINUATION_LESSONS, COURSE_CONTINUATION_SCOPE, COURSE_CONTINUATION_PARENTS, COURSE_CONTINUATION_SUBJECTS, COURSE_CONTINUATION_COURSES } from '../content/course-continuation.mjs';
import { COURSE_CONTINUATION_TABLE_ORDER, validateCourseContinuation, buildCourseContinuationTables, buildCourseContinuationLinks, buildCourseContinuationPayload, planCourseContinuationImport, applyCourseContinuationImport } from './lib/course-continuation-import.mjs';

const parents = () => ({ prep_subjects: structuredClone(COURSE_CONTINUATION_PARENTS.subjects), prep_units: structuredClone(COURSE_CONTINUATION_PARENTS.units) });
const key = (table, row) => table === 'course_prep_subjects' ? `${row.course_id}:${row.subject_id}` : row.id;
function fakeDatabase(initial = parents(), options = {}) {
    const saved = Object.fromEntries(COURSE_CONTINUATION_TABLE_ORDER.map(table => [table, new Map((initial[table] || []).map(row => [key(table, row), structuredClone(row)]))]));
    const events = [];
    return { saved, events, from(table) {
        assert.ok(saved[table]);
        return {
            select() { return { async in(field, ids) {
                assert.ok(ids.length <= 100); events.push({ kind: 'read', table });
                if (options.readFailure === table) return { data: null, error: { message: 'Denied' } };
                return { data: [...saved[table].values()].filter(row => ids.includes(row[field])).map(row => structuredClone(row)), error: null };
            } }; },
            upsert(rows, config) { return { async select() {
                assert.deepEqual(config, { onConflict: table === 'course_prep_subjects' ? 'course_id,subject_id' : 'id', ignoreDuplicates: true });
                events.push({ kind: 'write', table });
                options.beforeInsert?.(table, rows, saved);
                const inserted = [];
                for (const row of rows) if (!saved[table].has(key(table, row))) { saved[table].set(key(table, row), structuredClone(row)); inserted.push(row); }
                return { data: inserted, error: null };
            } }; },
        };
    } };
}

test('Limited release resolves all relationships across native courses and preparation without replacing existing parents', () => {
    const tables = buildCourseContinuationTables();
    assert.deepEqual(COURSE_CONTINUATION_TABLE_ORDER.map(table => tables[table].length), [1, 3, 16, 32, 24, 4, 8, 8, 4]);
    assert.deepEqual(tables, buildCourseContinuationTables());
    const p = parents(), subjects = new Map([...p.prep_subjects, ...tables.prep_subjects].map(row => [row.id, row]));
    const units = new Map([...p.prep_units, ...tables.prep_units].map(row => [row.id, row]));
    const courses = new Map(tables.courses.map(row => [row.id, row])), topics = new Map(tables.course_subtopics.map(row => [row.id, row]));
    for (const table of COURSE_CONTINUATION_TABLE_ORDER) assert.equal(new Set(tables[table].map(row => key(table, row))).size, tables[table].length);
    for (const row of tables.prep_units) assert.equal(subjects.get(row.subject_id).exam_type, 'IB');
    for (const table of ['prep_materials', 'prep_questions', 'prep_flashcards']) for (const row of tables[table]) assert.ok(units.has(row.unit_id));
    for (const row of tables.prep_flashcards) { assert.equal(row.subject_id, units.get(row.unit_id).subject_id); assert.equal(row.user_id, null); }
    for (const row of tables.course_subtopics) assert.ok(courses.has(row.course_id));
    for (const row of tables.course_lectures) assert.ok(topics.has(row.subtopic_id));
    for (const row of tables.course_prep_subjects) { assert.ok(courses.has(row.course_id)); assert.ok(subjects.has(row.subject_id)); }
    const links = buildCourseContinuationLinks();
    assert.equal(Object.keys(links).length, 4);
    for (const [courseId, link] of Object.entries(links)) {
        assert.ok(courses.has(courseId));
        assert.equal(tables.course_prep_subjects.find(row => row.course_id === courseId).subject_id, link.subjectId);
        assert.equal(Object.keys(link.units).length, tables.course_subtopics.filter(row => row.course_id === courseId).length);
        for (const [topicId, unitId] of Object.entries(link.units)) {
            assert.equal(topics.get(topicId).course_id, courseId); assert.equal(units.get(unitId).subject_id, link.subjectId);
            const lecture = tables.course_lectures.find(row => row.subtopic_id === topicId), note = tables.prep_materials.find(row => row.unit_id === unitId && row.type === 'Text');
            assert.equal(lecture.content, note.url, 'The native reader and prep reader receive the complete same lesson');
        }
    }
    for (const row of [...tables.courses, ...tables.course_subtopics, ...tables.course_lectures]) assert.match(row.id, /^[a-f0-9]{8}-[a-f0-9]{4}-8[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/);
    assert.ok(tables.courses.every(row => /not a complete/i.test(row.description) && row.metadata.teachingLessons > 0 && row.teacher_id === null));
    assert.deepEqual(Object.keys(buildCourseContinuationPayload().requiredParents).sort(), ['prep_subjects', 'prep_units']);
});

test('Each lesson retains substantive teaching, worked reasoning, four explained checks and an official source in the actual url field', () => {
    const tables = buildCourseContinuationTables();
    for (const lesson of COURSE_CONTINUATION_LESSONS) {
        const note = tables.prep_materials.find(row => row.id.endsWith(`lesson-${lesson.key}`));
        assert.ok(lesson.body.split(/\s+/).length >= 450);
        assert.equal(lesson.questions.length, 4); assert.equal(lesson.cards.length, 3);
        assert.ok(lesson.questions.every(([question, answer]) => question.length > 20 && answer.length > 30));
        assert.match(note.url, /Worked example 1/); assert.match(note.url, /Worked example 2/); assert.match(note.url, /Self-checks with explained answers/);
        assert.match(note.url, /2026-11-04/); assert.equal(Object.hasOwn(note, 'content'), false);
        for (const [question, answer] of lesson.questions) { assert.ok(note.url.includes(question)); assert.ok(note.url.includes(answer)); }
        const official = tables.prep_materials.find(row => row.unit_id === note.unit_id && row.type !== 'Text');
        assert.ok(COURSE_CONTINUATION_SCOPE.sources.some(source => source.url === official.url));
    }
});

test('Validation rejects unknown or cross-linked parents, incomplete practice and unverified sources', () => {
    const lessons = structuredClone(COURSE_CONTINUATION_LESSONS);
    lessons[0].unitId = COURSE_CONTINUATION_PARENTS.units[3].id;
    assert.throws(() => validateCourseContinuation(lessons), /parent mismatch/);
    lessons[0] = structuredClone(COURSE_CONTINUATION_LESSONS[0]); lessons[0].questions[0] = ['Unanswered prompt'];
    assert.throws(() => validateCourseContinuation(lessons), /prompt and answer/);
    lessons[0] = structuredClone(COURSE_CONTINUATION_LESSONS[0]); lessons[0].body = 'Introduction only';
    assert.throws(() => validateCourseContinuation(lessons), /substantive teaching/);
    const scope = structuredClone(COURSE_CONTINUATION_SCOPE); scope.sources[0].url = 'https://unverified.example/syllabus';
    assert.throws(() => validateCourseContinuation(COURSE_CONTINUATION_LESSONS, COURSE_CONTINUATION_SUBJECTS, COURSE_CONTINUATION_COURSES, scope), /official syllabus source/);
    const courses = structuredClone(COURSE_CONTINUATION_COURSES); courses[1].subjectId = courses[0].subjectId;
    assert.throws(() => validateCourseContinuation(COURSE_CONTINUATION_LESSONS, COURSE_CONTINUATION_SUBJECTS, courses), /exactly one native course/);
});

test('Missing/moved cloud prerequisites and later-table read failures produce zero writes', async () => {
    const missing = parents(); missing.prep_units.pop();
    for (const db of [fakeDatabase(missing), fakeDatabase(parents(), { readFailure: 'course_lectures' })]) {
        await assert.rejects(applyCourseContinuationImport(db), /missing or moved|preflight failed/);
        assert.equal(db.events.filter(row => row.kind === 'write').length, 0);
    }
    const moved = parents(); moved.prep_subjects[0].exam_type = 'IGCSE';
    assert.throws(() => planCourseContinuationImport(buildCourseContinuationTables(), moved), /missing or moved/);
});

test('Preflight blocks moved seeded children and conflicting native mappings before any insertion', async () => {
    const tables = buildCourseContinuationTables();
    const cases = [
        ['prep_materials', { ...tables.prep_materials[0], unit_id: 'another-unit' }],
        ['course_lectures', { ...tables.course_lectures[0], subtopic_id: 'another-topic' }],
        ['course_prep_subjects', { ...tables.course_prep_subjects[0], subject_id: 'another-subject' }],
    ];
    for (const [table, row] of cases) {
        const db = fakeDatabase({ ...parents(), [table]: [row] });
        await assert.rejects(applyCourseContinuationImport(db), /was moved|mapping differs/);
        assert.equal(db.events.filter(event => event.kind === 'write').length, 0);
    }
});

test('Insert-only import preserves renamed parents, edited lessons, the unresolved original PDF and repeated runs', async () => {
    const tables = buildCourseContinuationTables(), initial = parents();
    initial.prep_subjects[0].name = 'Administrator’s Biology';
    const edited = { ...tables.prep_materials[0], title: 'Teacher revision', url: 'Teacher-owned expanded teaching' };
    const original = { id: 'legacy-book-row', unit_id: 'unit_1773397714604d2gbbb', type: 'PDF', title: 'Original book placeholder', url: null };
    initial.prep_materials = [edited, original];
    const db = fakeDatabase(initial), result = await applyCourseContinuationImport(db);
    assert.equal(result.verifiedRows, 100); assert.equal(result.tables.reduce((sum, row) => sum + row.insertedRows, 0), 99);
    assert.deepEqual(db.saved.prep_materials.get(edited.id), edited); assert.deepEqual(db.saved.prep_materials.get(original.id), original);
    assert.equal(db.saved.prep_subjects.get(initial.prep_subjects[0].id).name, 'Administrator’s Biology');
    db.events.length = 0;
    const rerun = await applyCourseContinuationImport(db);
    assert.equal(rerun.tables.reduce((sum, row) => sum + row.insertedRows, 0), 0);
    assert.equal(db.events.filter(row => row.kind === 'write').length, 0);
});

test('A concurrent administrator edit wins over an insert racing the preflight', async () => {
    let raced = false;
    const db = fakeDatabase(parents(), { beforeInsert(table, rows, saved) {
        if (table === 'prep_materials' && !raced) { raced = true; saved[table].set(rows[0].id, { ...rows[0], url: 'Concurrent teacher edit' }); }
    } });
    await applyCourseContinuationImport(db);
    assert.equal(db.saved.prep_materials.get(buildCourseContinuationTables().prep_materials[0].id).url, 'Concurrent teacher edit');
});

test('Worked numerical answers satisfy independently reconstructed science and mathematics calculations', () => {
    const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9);
    near(18 * 1000 / 3000, 6); near((5.16 - 4.80) / 4.80 * 100, 7.5);
    near((5.70 - 6) / 6 * 100, -5); near(0.10 + 3 / 5 * 0.10, 0.16);
    near(36 / 90, 0.4); near((1 / 25) / (1 / 50), 2); near(0.75 * 35 + 0.25 * 37, 35.5);
    assert.equal(12 - 2, 10); assert.equal(3 * 2 + 2 * -3, 0);
    const arithmetic = Array.from({ length: 20 }, (_, n) => 7 + 4 * n);
    assert.equal(arithmetic.at(-1), 83); assert.equal(arithmetic.reduce((a, b) => a + b), 900);
    assert.equal([5, 15, 45, 135].reduce((a, b) => a + b), 200);
    near(9 / (1 + 1 / 3), 6.75); near(500 * 0.9 ** 3, 364.5);
    assert.equal((800 * 1.04 ** 5).toFixed(2), '973.32');
    assert.ok(800 * 1.04 ** 5 < 1000 && 800 * 1.04 ** 6 >= 1000);
    const f = x => x ** 3 - 3 * x + 2, derivative = x => 3 * x ** 2 - 3;
    near(f(2), 4); near(derivative(2), 9); near(f(-1), 4); near(f(1), 0);
    for (const x of [-2, -0.5, 0, 3]) near((f(x + 1e-5) - f(x - 1e-5)) / (2e-5), derivative(x));
    near(10 * (20 - 10), 100); near(6 * (12 - 6), 36);
    // Both sample inverse branches undo their explicitly restricted original mappings.
    for (const x of [2, 3, 5]) near(2 + Math.sqrt((x - 2) ** 2 + 3 - 3), x);
    for (const x of [-3, -1, 0]) near(-Math.sqrt(x * x + 1 - 1), x);
});

test('Default preview and payload generation need no credentials and do not access the cloud', () => {
    const env = { ...process.env, NEXT_PUBLIC_SUPABASE_URL: '', SUPABASE_SERVICE_ROLE_KEY: '' };
    const preview = spawnSync(process.execPath, ['scripts/seed-course-continuation.mjs'], { cwd: new URL('..', import.meta.url), env, encoding: 'utf8' });
    assert.equal(preview.status, 0, preview.stderr); assert.equal(JSON.parse(preview.stdout).cloudAccess, false);
    const payload = spawnSync(process.execPath, ['scripts/seed-course-continuation.mjs', '--payload'], { cwd: new URL('..', import.meta.url), env, encoding: 'utf8' });
    assert.equal(payload.status, 0, payload.stderr); assert.deepEqual(JSON.parse(payload.stdout), buildCourseContinuationPayload());
    const invalid = spawnSync(process.execPath, ['scripts/seed-course-continuation.mjs', '--payload', '--apply'], { cwd: new URL('..', import.meta.url), env, encoding: 'utf8' });
    assert.equal(invalid.status, 1);
});
