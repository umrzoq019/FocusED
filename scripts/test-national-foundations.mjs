import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { NATIONAL_COURSE_NAMESPACE, NATIONAL_COURSE_SCOPE, NATIONAL_COURSE_TRACKS, NATIONAL_COURSE_LESSONS, nationalFoundationLessonText } from '../content/national-course-foundations.mjs';
import { NATIONAL_COURSE_TABLE_ORDER, validateNationalFoundations, buildNationalFoundationTables, buildNationalFoundationLinks, buildNationalFoundationCards, buildNationalFoundationPayload, planNationalFoundationImport, applyNationalFoundationImport } from './lib/national-course-import.mjs';
import { parseLessonContent, lessonWorkedExamples, lessonRecallCards } from '../app/lib/lesson-reading.mjs';
import { parseLessonVisual } from '../app/lib/lesson-visuals.mjs';
import { splitStudyMath, renderStudyMath } from '../app/lib/study-math.mjs';

const identity = (table, row) => table === 'course_prep_subjects' ? `${row.course_id}:${row.subject_id}` : row.id;
function fakeDatabase(initial = {}, options = {}) {
    const saved = Object.fromEntries(NATIONAL_COURSE_TABLE_ORDER.map(table => [table, new Map((initial[table] || []).map(row => [identity(table, row), structuredClone(row)]))]));
    const events = [];
    return { saved, events, from(table) {
        assert.ok(saved[table], 'The importer must never access account, enrollment or permission tables.');
        return {
            select(columns) { return { async in(field, ids) {
                assert.ok(ids.length <= 100); events.push({ kind: 'read', table, columns });
                if (options.readFailure === table) return { data: null, error: { message: 'Fixture read denied' } };
                return { data: [...saved[table].values()].filter(row => ids.includes(row[field])).map(row => structuredClone(row)), error: null };
            } }; },
            upsert(rows, config) { return { async select() {
                assert.deepEqual(config, { onConflict: table === 'course_prep_subjects' ? 'course_id,subject_id' : 'id', ignoreDuplicates: true });
                events.push({ kind: 'write', table });
                if (options.writeFailure === table) return { data: null, error: { message: 'Fixture write interrupted' } };
                options.beforeInsert?.(table, rows, saved);
                const inserted = [];
                for (const row of rows) if (!saved[table].has(identity(table, row))) { saved[table].set(identity(table, row), structuredClone(row)); inserted.push(row); }
                return { data: inserted, error: null };
            } }; },
        };
    } };
}

test('National teaching has a stable complete graph across preparation and three native courses', () => {
    const tables = buildNationalFoundationTables();
    assert.deepEqual(NATIONAL_COURSE_TABLE_ORDER.map(table => tables[table].length), [3, 9, 18, 54, 27, 3, 9, 9, 3]);
    assert.deepEqual(tables, buildNationalFoundationTables());
    assert.equal(Object.values(tables).reduce((sum, rows) => sum + rows.length, 0), 135);
    const subjects = new Map(tables.prep_subjects.map(row => [row.id, row])), units = new Map(tables.prep_units.map(row => [row.id, row]));
    const courses = new Map(tables.courses.map(row => [row.id, row])), topics = new Map(tables.course_subtopics.map(row => [row.id, row]));
    for (const table of NATIONAL_COURSE_TABLE_ORDER) assert.equal(new Set(tables[table].map(row => identity(table, row))).size, tables[table].length);
    for (const row of tables.prep_units) assert.equal(subjects.get(row.subject_id).exam_type, 'DTM');
    for (const table of ['prep_materials', 'prep_questions', 'prep_flashcards']) for (const row of tables[table]) assert.ok(units.has(row.unit_id));
    for (const row of tables.prep_flashcards) { assert.equal(row.subject_id, units.get(row.unit_id).subject_id); assert.equal(row.user_id, null); }
    const links = buildNationalFoundationLinks(); assert.equal(Object.keys(links).length, 3);
    for (const [courseId, link] of Object.entries(links)) {
        assert.ok(courses.has(courseId)); assert.equal(link.type, 'dtm');
        assert.equal(tables.course_prep_subjects.find(row => row.course_id === courseId).subject_id, link.subjectId);
        assert.equal(Object.keys(link.units).length, 3);
        for (const [topicId, unitId] of Object.entries(link.units)) {
            assert.equal(topics.get(topicId).course_id, courseId); assert.equal(units.get(unitId).subject_id, link.subjectId);
            assert.equal(tables.course_lectures.find(row => row.subtopic_id === topicId).content, tables.prep_materials.find(row => row.unit_id === unitId && row.type === 'Text').url);
        }
    }
    for (const row of [...tables.courses, ...tables.course_subtopics, ...tables.course_lectures]) assert.match(row.id, /^[a-f0-9]{8}-[a-f0-9]{4}-8[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/);
    for (const row of tables.courses) { assert.equal(row.teacher_id, null); assert.equal(row.metadata.teachingLanguage, 'Uzbek'); assert.equal(row.metadata.interactiveChecks, 6); assert.equal(row.metadata.questions, 18); }
    assert.deepEqual(buildNationalFoundationPayload().requiredParents, {});
});

test('Every lesson provides actual original teaching, two worked examples, a visual explanation and answered practice', () => {
    const tables = buildNationalFoundationTables();
    for (const lesson of NATIONAL_COURSE_LESSONS) {
        const full = nationalFoundationLessonText(lesson), parsed = parseLessonContent(full);
        assert.ok(lesson.body.split(/\s+/).length >= 260);
        assert.equal(lessonWorkedExamples(parsed).length, 2, lesson.key);
        assert.equal(lessonRecallCards(parsed).length, 6, lesson.key);
        assert.equal(parsed.blocks.filter(block => block.type === 'diagram').length, 1);
        assert.equal(parsed.blocks.filter(block => block.type === 'activity').length, 2);
        if (lesson.visual) { assert.ok(parseLessonVisual(JSON.stringify(lesson.visual))); assert.equal(parsed.blocks.filter(block => block.type === 'visual').length, 1); }
        for (const [question, answer] of lesson.questions) { assert.ok(full.includes(question)); assert.ok(full.includes(answer)); assert.ok(question.length > 20); assert.ok(answer.length > 25); }
        const material = tables.prep_materials.find(row => row.id === `${NATIONAL_COURSE_NAMESPACE}-lesson-${lesson.key}`);
        assert.equal(Object.hasOwn(material, 'content'), false); assert.equal(material.url, full); assert.equal(material.sort_order, 10);
        assert.ok(full.includes(NATIONAL_COURSE_SCOPE.checkedOn));
        assert.ok(NATIONAL_COURSE_SCOPE.sources.some(source => full.includes(source.url)));
    }
});

test('Browser card metadata links to exact native/preparation parents without importing teaching text', () => {
    const cards = buildNationalFoundationCards(), tables = buildNationalFoundationTables();
    assert.equal(cards.length, 3); assert.ok(JSON.stringify(cards).length < 15000);
    for (const card of cards) {
        assert.equal(card.lessonCount, 3); assert.equal(card.questions, 18); assert.equal(card.flashcards, 9); assert.equal(card.interactiveChecks, 6);
        const study = new URL(card.studyHref, 'https://focused.example'), native = new URL(card.courseHref, 'https://focused.example');
        assert.equal(study.pathname, '/exam-prep/dtm'); assert.equal(study.searchParams.get('subject'), card.subjectId); assert.equal(study.searchParams.get('unit'), card.firstUnitId); assert.equal(study.searchParams.get('view'), 'study');
        assert.equal(native.searchParams.get('course'), card.courseId); assert.equal(native.searchParams.get('resume'), '1');
        assert.ok(tables.prep_units.some(row => row.id === card.firstUnitId && row.subject_id === card.subjectId));
        assert.equal(Object.hasOwn(card, 'body'), false); assert.equal(Object.hasOwn(card, 'answer'), false);
    }
});

test('Invalid teaching, answers, visual ranges and unverified source hosts are rejected before payload construction', () => {
    const lessons = structuredClone(NATIONAL_COURSE_LESSONS);
    lessons[0].track = 'unrelated-track'; assert.throws(() => validateNationalFoundations(lessons), /parent|order/);
    lessons[0] = structuredClone(NATIONAL_COURSE_LESSONS[0]); lessons[0].questions[0] = ['Unanswered question']; assert.throws(() => validateNationalFoundations(lessons), /answer/);
    lessons[0] = structuredClone(NATIONAL_COURSE_LESSONS[0]); lessons[0].body = 'An outline only'; assert.throws(() => validateNationalFoundations(lessons), /Substantive/);
    lessons[0] = structuredClone(NATIONAL_COURSE_LESSONS[0]); lessons[0].visual.denominator = 0; assert.throws(() => validateNationalFoundations(lessons), /valid explicit/);
    const scope = structuredClone(NATIONAL_COURSE_SCOPE); scope.sources[0].url = 'https://gov.uz.unverified.example/syllabus'; assert.throws(() => validateNationalFoundations(NATIONAL_COURSE_LESSONS, NATIONAL_COURSE_TRACKS, scope), /official scope/);
    scope.sources[0] = structuredClone(NATIONAL_COURSE_SCOPE.sources[0]); scope.sources[0].year = 2025; assert.throws(() => validateNationalFoundations(NATIONAL_COURSE_LESSONS, NATIONAL_COURSE_TRACKS, scope), /years/);
});

test('A late preflight read failure or moved seeded child blocks every write', async () => {
    const tables = buildNationalFoundationTables();
    const cases = [
        fakeDatabase({}, { readFailure: 'course_prep_subjects' }),
        fakeDatabase({ prep_materials: [{ ...tables.prep_materials[0], unit_id: 'another-unit' }] }),
        fakeDatabase({ course_lectures: [{ ...tables.course_lectures[0], subtopic_id: 'another-topic' }] }),
        fakeDatabase({ courses: [{ ...tables.courses[0], code: 'TEACHER-CODE' }] }),
        fakeDatabase({ course_prep_subjects: [{ ...tables.course_prep_subjects[0], subject_id: 'another-subject' }] }),
    ];
    for (const db of cases) { await assert.rejects(applyNationalFoundationImport(db), /preflight failed|parent changed|mapping differs/); assert.equal(db.events.filter(row => row.kind === 'write').length, 0); }
    assert.equal(planNationalFoundationImport(tables).reduce((sum, row) => sum + row.missingRows.length, 0), 135);
});

test('Existing teaching edits and unrelated original rows survive the insert-only import and an idempotent rerun', async () => {
    const tables = buildNationalFoundationTables();
    const edited = { ...tables.prep_materials[0], title: 'Teacher revision', url: 'Teacher-owned explanation' };
    const original = { id: 'original-resource', unit_id: 'existing-original-unit', title: 'Original uploaded book', type: 'PDF', url: null };
    const native = { ...tables.course_lectures[0], title: 'Teacher title', content: 'Teacher native revision' };
    const db = fakeDatabase({ prep_materials: [edited, original], course_lectures: [native] });
    const report = await applyNationalFoundationImport(db);
    assert.equal(report.verifiedRows, 135); assert.equal(report.tables.reduce((sum, row) => sum + row.insertedRows, 0), 133);
    assert.deepEqual(db.saved.prep_materials.get(edited.id), edited); assert.deepEqual(db.saved.prep_materials.get(original.id), original); assert.deepEqual(db.saved.course_lectures.get(native.id), native);
    db.events.length = 0;
    const repeated = await applyNationalFoundationImport(db);
    assert.equal(repeated.tables.reduce((sum, row) => sum + row.insertedRows, 0), 0); assert.equal(db.events.filter(row => row.kind === 'write').length, 0);
});

test('A teacher edit racing the preflight wins and interrupted SDK inserts can resume without replacing earlier rows', async () => {
    const tables = buildNationalFoundationTables(); let raced = false;
    const racedDB = fakeDatabase({}, { beforeInsert(table, rows, saved) { if (table === 'prep_questions' && !raced) { raced = true; saved[table].set(rows[0].id, { ...rows[0], answer: 'Concurrent teacher explanation' }); } } });
    await applyNationalFoundationImport(racedDB); assert.equal(racedDB.saved.prep_questions.get(tables.prep_questions[0].id).answer, 'Concurrent teacher explanation');
    const options = { writeFailure: 'courses' }, interrupted = fakeDatabase({}, options);
    await assert.rejects(applyNationalFoundationImport(interrupted), /insert failed/);
    assert.equal(interrupted.saved.prep_questions.size, 54); assert.equal(interrupted.saved.courses.size, 0);
    const before = structuredClone([...interrupted.saved.prep_questions.values()]); options.writeFailure = null;
    const finished = await applyNationalFoundationImport(interrupted); assert.equal(finished.verifiedRows, 135); assert.deepEqual([...interrupted.saved.prep_questions.values()], before);
});

test('Independent numerical reconstruction confirms the worked and practice results, with readable fractions and theta', () => {
    const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9);
    near(5/6-1/4,7/12); near((2/3)/(5/6),4/5); near(84/.35,240); near(63*2/(2+5),18);
    near(240000*.85*1.10,224400); near(150000*1.10*.90,148500); near(28/(2/3),42);
    assert.equal(3*(2*7-1),4*7+11); assert.equal(5-2*(-4),13); assert.equal(7+4,11); assert.equal(7-4,3); assert.equal(6*(6+2),48); assert.equal((3*3-4)/(3-2),5);
    near(Math.hypot(6,8),10); near(Math.hypot(5,12),13); near((6/10)**2+(8/10)**2,1); near(24*(10/4)**2,150); near(12*(5/2)**2,75); near(.5*6*Math.sqrt(10**2-6**2),24); near(26/40*100,65);
    const formulas = NATIONAL_COURSE_LESSONS.filter(lesson => lesson.track === 'national-mathematics').flatMap(lesson => splitStudyMath(lesson.body).filter(segment => segment.type === 'math'));
    assert.ok(formulas.length > 30);
    for (const formula of formulas) assert.ok(renderStudyMath(formula.text, formula.display), formula.raw);
    assert.match(renderStudyMath(String.raw`\frac{3}{5}`), /mfrac/); assert.match(renderStudyMath(String.raw`\theta`), /θ/);
});

test('Official format scope remains explicit and examples avoid false full-course or score guarantees', () => {
    assert.ok(NATIONAL_COURSE_SCOPE.sources.slice(0,3).every(row => row.year === null));
    const email = NATIONAL_COURSE_LESSONS.find(row => row.key === 'multilevel-email-register').body;
    const online = NATIONAL_COURSE_LESSONS.find(row => row.key === 'multilevel-online-argument').body;
    assert.match(email,/taxminan 50 so‘z/); assert.match(email,/120–150 so‘z/); assert.match(email,/60 daqiqa/); assert.match(online,/180–200 so‘z/);
    const punctuation = NATIONAL_COURSE_LESSONS.find(row => row.key === 'uzbek-sentence-punctuation').body;
    assert.match(punctuation,/ayniqsa so‘zi o‘z-o‘zidan kirish so‘z bo‘lib qolmaydi/);
    assert.ok(NATIONAL_COURSE_TRACKS.every(track => /to‘liq/.test(track.description)));
});

test('Default preview, metadata and payload exports run offline without credentials; conflicting modes fail closed', () => {
    const env = { ...process.env, NEXT_PUBLIC_SUPABASE_URL: '', SUPABASE_SERVICE_ROLE_KEY: '' };
    for (const [flag, expected] of [['--payload', buildNationalFoundationPayload()], ['--cards', buildNationalFoundationCards()], ['--links', buildNationalFoundationLinks()]]) {
        const run = spawnSync(process.execPath, ['scripts/seed-national-foundations.mjs', flag], { cwd: new URL('..', import.meta.url), env, encoding: 'utf8' });
        assert.equal(run.status, 0, run.stderr); assert.deepEqual(JSON.parse(run.stdout), expected);
    }
    const preview = spawnSync(process.execPath, ['scripts/seed-national-foundations.mjs'], { cwd: new URL('..', import.meta.url), env, encoding: 'utf8' });
    assert.equal(preview.status, 0, preview.stderr); assert.equal(JSON.parse(preview.stdout).cloudAccess, false);
    const invalid = spawnSync(process.execPath, ['scripts/seed-national-foundations.mjs', '--payload', '--apply'], { cwd: new URL('..', import.meta.url), env, encoding: 'utf8' }); assert.equal(invalid.status, 1);
});
