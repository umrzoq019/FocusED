import { curriculumUUID } from './international-prep-import.mjs';
import { NATIONAL_COURSE_NAMESPACE, NATIONAL_COURSE_SCOPE, NATIONAL_COURSE_TRACKS, NATIONAL_COURSE_LESSONS, nationalFoundationLessonText } from '../../content/national-course-foundations.mjs';
import { parseLessonActivity } from '../../app/lib/lesson-activity.mjs';
import { parseLessonDiagram } from '../../app/lib/lesson-diagrams.mjs';
import { parseLessonVisual } from '../../app/lib/lesson-visuals.mjs';

export const NATIONAL_COURSE_TABLE_ORDER = ['prep_subjects', 'prep_units', 'prep_materials', 'prep_questions', 'prep_flashcards', 'courses', 'course_subtopics', 'course_lectures', 'course_prep_subjects'];
const stable = (kind, key) => `${NATIONAL_COURSE_NAMESPACE}-${kind}-${key}`;
const uuid = (kind, key) => curriculumUUID(NATIONAL_COURSE_NAMESPACE, kind, key);
const structural = { prep_subjects: ['exam_type'], prep_units: ['subject_id'], prep_materials: ['unit_id'], prep_questions: ['unit_id'], prep_flashcards: ['unit_id', 'subject_id', 'user_id'], courses: ['code'], course_subtopics: ['course_id'], course_lectures: ['subtopic_id'], course_prep_subjects: ['subject_id'] };
const rowKey = (table, row) => table === 'course_prep_subjects' ? row.course_id : row.id;
const text = (value, label) => { if (typeof value !== 'string' || !value.trim()) throw new Error(`${label}: matn yetishmaydi.`); };
const keys = (rows, label) => { const seen = new Set(); for (const row of rows) { if (!/^[a-z][a-z0-9-]*$/.test(row.key || '') || seen.has(row.key)) throw new Error(`${label}: noto‘g‘ri yoki takroriy kalit.`); seen.add(row.key); } return seen; };

export function validateNationalFoundations(lessons = NATIONAL_COURSE_LESSONS, tracks = NATIONAL_COURSE_TRACKS, scope = NATIONAL_COURSE_SCOPE) {
    const known = keys(tracks, 'Tracks'), sources = keys(scope.sources, 'Sources'); keys(lessons, 'Lessons');
    if (!tracks.length || !lessons.length) throw new Error('Teaching must not be empty.');
    for (const source of scope.sources) {
        const url = new URL(source.url);
        if (url.protocol !== 'https:' || url.username || url.password || !['gov.uz', 'api-portal.gov.uz'].includes(url.hostname)) throw new Error('Use verified official scope sources.');
        if (source.year !== null && source.year !== 2026) throw new Error('Unknown specification years must remain unknown.');
    }
    for (const track of tracks) {
        text(track.name, 'Track title'); text(track.description, 'Track scope');
        if (track.examType !== 'DTM' || track.typeSlug !== 'dtm' || !sources.has(track.source)) throw new Error('Unsupported national route.');
        const units = lessons.filter(lesson => lesson.track === track.key).sort((a, b) => a.order - b.order);
        if (!units.length || units.some((lesson, index) => lesson.order !== index + 1)) throw new Error('Every track needs a contiguous teaching order.');
    }
    for (const lesson of lessons) {
        text(lesson.title, 'Lesson title'); text(lesson.topics, 'Lesson scope'); text(lesson.body, 'Teaching body');
        if (!known.has(lesson.track) || !sources.has(lesson.source)) throw new Error('Unknown lesson parent/source.');
        if (lesson.body.trim().split(/\s+/).length < 260 || !lesson.body.includes('## Worked example 1') || !lesson.body.includes('## Worked example 2')) throw new Error(`Substantive teaching and worked examples required: ${lesson.key}`);
        if (!Array.isArray(lesson.steps) || !parseLessonDiagram(JSON.stringify({ type: 'flow', title: 'Qadamlar xaritasi', steps: lesson.steps.map(([label, detail]) => ({ label, detail })) }))) throw new Error('A valid visual explanation is required.');
        if (lesson.activities?.length !== 2 || lesson.activities.some(item => !parseLessonActivity(JSON.stringify(item)))) throw new Error('Two valid interactive checks are required.');
        for (const [pairs, size] of [[lesson.questions, 6], [lesson.cards, 3]]) {
            if (!Array.isArray(pairs) || pairs.length !== size) throw new Error('Answered practice/card coverage is incomplete.');
            const prompts = new Set();
            for (const pair of pairs) { if (!Array.isArray(pair) || pair.length !== 2) throw new Error('Every prompt needs an answer.'); text(pair[0], 'Prompt'); text(pair[1], 'Answer'); if (prompts.has(pair[0])) throw new Error('Duplicate prompt.'); prompts.add(pair[0]); }
        }
        if (lesson.track === 'national-mathematics' && (!['fraction', 'linear-function', 'right-triangle'].includes(lesson.visual?.type) || !parseLessonVisual(JSON.stringify(lesson.visual)))) throw new Error('Math needs a valid explicit interactive visual model.');
    }
    return true;
}

export function buildNationalFoundationTables() {
    validateNationalFoundations();
    const tables = Object.fromEntries(NATIONAL_COURSE_TABLE_ORDER.map(table => [table, []]));
    for (const track of NATIONAL_COURSE_TRACKS) {
        const subjectId = stable('subject', track.key), courseId = uuid('course', track.key), lessons = NATIONAL_COURSE_LESSONS.filter(row => row.track === track.key);
        const source = NATIONAL_COURSE_SCOPE.sources.find(row => row.key === track.source);
        tables.prep_subjects.push({ id: subjectId, exam_type: track.examType, name: track.name });
        tables.courses.push({ id: courseId, code: `FOCUSED-NATIONAL-V1-${track.key.toUpperCase()}`, name: track.name, description: track.description, teacher_id: null, metadata: { qualification: track.examType, certification: track.certificate, teachingLanguage: 'Uzbek', language: 'uz', scope: track.description, units: lessons.length, teachingLessons: lessons.length, questions: lessons.reduce((sum, lesson) => sum + lesson.questions.length, 0), flashcards: lessons.reduce((sum, lesson) => sum + lesson.cards.length, 0), interactiveChecks: lessons.length * 2, visualExplanations: lessons.length, contentVersion: NATIONAL_COURSE_NAMESPACE, sourceCheckedOn: NATIONAL_COURSE_SCOPE.checkedOn, sources: [source] } });
        tables.course_prep_subjects.push({ course_id: courseId, subject_id: subjectId });
        for (const lesson of lessons) {
            const unitId = stable('unit', lesson.key), topicId = uuid('topic', lesson.key), fullText = nationalFoundationLessonText(lesson);
            const lessonSource = NATIONAL_COURSE_SCOPE.sources.find(row => row.key === lesson.source);
            tables.prep_units.push({ id: unitId, subject_id: subjectId, name: `${lesson.order} · ${lesson.title}`, ord: lesson.order });
            tables.prep_materials.push({ id: stable('lesson', lesson.key), unit_id: unitId, title: lesson.title, type: 'Text', url: fullText, sort_order: 10 });
            tables.prep_materials.push({ id: stable('source', lesson.key), unit_id: unitId, title: lessonSource.title, type: lessonSource.url.endsWith('.pdf') ? 'PDF' : 'Link', url: lessonSource.url, sort_order: 90 });
            lesson.questions.forEach(([question, answer], index) => tables.prep_questions.push({ id: stable('question', `${lesson.key}-${index + 1}`), unit_id: unitId, question, answer }));
            lesson.cards.forEach(([front, back], index) => tables.prep_flashcards.push({ id: stable('card', `${lesson.key}-${index + 1}`), unit_id: unitId, subject_id: subjectId, front, back, user_id: null }));
            tables.course_subtopics.push({ id: topicId, course_id: courseId, title: lesson.title, ord: lesson.order });
            tables.course_lectures.push({ id: uuid('lecture', lesson.key), subtopic_id: topicId, title: lesson.title, content: fullText, video_url: null, ord: 10 });
        }
    }
    return tables;
}

export function buildNationalFoundationLinks() {
    validateNationalFoundations();
    return Object.fromEntries(NATIONAL_COURSE_TRACKS.map(track => [uuid('course', track.key), { type: 'dtm', subjectId: stable('subject', track.key), units: Object.fromEntries(NATIONAL_COURSE_LESSONS.filter(lesson => lesson.track === track.key).map(lesson => [uuid('topic', lesson.key), stable('unit', lesson.key)])) }]));
}

export function buildNationalFoundationCards() {
    validateNationalFoundations();
    return NATIONAL_COURSE_TRACKS.map(track => {
        const lessons = NATIONAL_COURSE_LESSONS.filter(lesson => lesson.track === track.key).sort((a,b) => a.order-b.order);
        const courseId = uuid('course', track.key), subjectId = stable('subject', track.key), firstUnitId = stable('unit', lessons[0].key);
        return { key: track.key, title: track.name, description: track.description, qualification: track.certificate, courseId, subjectId, firstUnitId,
            courseHref: '/courses?' + new URLSearchParams({ course: courseId, resume: '1' }), studyHref: '/exam-prep/dtm?' + new URLSearchParams({ subject: subjectId, unit: firstUnitId, view: 'study' }),
            lessons: lessons.map(lesson => ({ title: lesson.title, unitId: stable('unit', lesson.key), topicId: uuid('topic', lesson.key), lectureId: uuid('lecture', lesson.key) })),
            lessonCount: lessons.length, questions: lessons.reduce((sum, lesson) => sum + lesson.questions.length, 0), flashcards: lessons.reduce((sum, lesson) => sum + lesson.cards.length, 0), interactiveChecks: lessons.reduce((sum, lesson) => sum + lesson.activities.length, 0), language: 'uz' };
    });
}

export function buildNationalFoundationPayload() {
    return { version: NATIONAL_COURSE_NAMESPACE, scope: NATIONAL_COURSE_SCOPE.coverage, requiredParents: {}, tables: buildNationalFoundationTables(), courseLinks: buildNationalFoundationLinks(), courseCards: buildNationalFoundationCards() };
}

export function planNationalFoundationImport(tables, existing = {}) {
    return NATIONAL_COURSE_TABLE_ORDER.map(table => {
        const cloud = new Map((existing[table] || []).map(row => [rowKey(table, row), row]));
        if (table === 'course_prep_subjects') for (const row of existing[table] || []) {
            const candidate = tables[table].find(item => item.course_id === row.course_id);
            if (candidate && candidate.subject_id !== row.subject_id) throw new Error('Existing course mapping differs; no rows imported.');
        }
        for (const row of tables[table]) { const saved = cloud.get(rowKey(table, row)); if (saved && structural[table].some(field => saved[field] !== row[field])) throw new Error(`${table} parent changed; no rows imported.`); }
        return { table, sourceRows: tables[table].length, preservedRows: tables[table].filter(row => cloud.has(rowKey(table, row))).length, missingRows: tables[table].filter(row => !cloud.has(rowKey(table, row))) };
    });
}

export async function inspectNationalFoundationImport(db, tables = buildNationalFoundationTables()) {
    const existing = {};
    for (const table of NATIONAL_COURSE_TABLE_ORDER) {
        existing[table] = [];
        const field = table === 'course_prep_subjects' ? 'course_id' : 'id', ids = [...new Set(tables[table].map(row => row[field]))];
        for (let offset = 0; offset < ids.length; offset += 100) {
            const columns = [...new Set([field, ...structural[table]])].join(',');
            const result = await db.from(table).select(columns).in(field, ids.slice(offset, offset + 100));
            if (result.error || !Array.isArray(result.data)) throw new Error(`${table} preflight failed; no import started.`);
            existing[table].push(...result.data);
        }
    }
    return planNationalFoundationImport(tables, existing);
}

export async function applyNationalFoundationImport(db, tables = buildNationalFoundationTables()) {
    const plan = await inspectNationalFoundationImport(db, tables), report = [];
    for (const item of plan) {
        let insertedRows = 0;
        for (let offset = 0; offset < item.missingRows.length; offset += 100) {
            const result = await db.from(item.table).upsert(item.missingRows.slice(offset, offset + 100), { onConflict: item.table === 'course_prep_subjects' ? 'course_id,subject_id' : 'id', ignoreDuplicates: true }).select(item.table === 'course_prep_subjects' ? 'course_id,subject_id' : 'id');
            if (result.error || !Array.isArray(result.data)) throw new Error(`${item.table} insert failed. Prior inserts remain; retry inserts only missing rows.`);
            insertedRows += result.data.length;
        }
        report.push({ table: item.table, sourceRows: item.sourceRows, preservedRows: item.preservedRows, insertedRows });
    }
    const checked = await inspectNationalFoundationImport(db, tables);
    if (checked.some(row => row.missingRows.length)) throw new Error('Readback found missing rows.');
    return { mode: 'applied', tables: report, verifiedRows: checked.reduce((sum, row) => sum + row.sourceRows, 0) };
}
