import { COURSE_CONTINUATION_NAMESPACE, COURSE_CONTINUATION_SCOPE, COURSE_CONTINUATION_PARENTS, COURSE_CONTINUATION_SUBJECTS, COURSE_CONTINUATION_COURSES, COURSE_CONTINUATION_LESSONS, continuationLessonText } from '../../content/course-continuation.mjs';
import { curriculumUUID } from './international-prep-import.mjs';

export const COURSE_CONTINUATION_TABLE_ORDER = ['prep_subjects', 'prep_units', 'prep_materials', 'prep_questions', 'prep_flashcards', 'courses', 'course_subtopics', 'course_lectures', 'course_prep_subjects'];
const stable = (kind, key) => `${COURSE_CONTINUATION_NAMESPACE}-${kind}-${key}`;
const uuid = (kind, key) => curriculumUUID(COURSE_CONTINUATION_NAMESPACE, kind, key);
const subjectId = row => row.subjectId || stable('subject', row.subject);
const unitId = row => row.unitId || stable('unit', row.key);
const structural = { prep_subjects: ['exam_type'], prep_units: ['subject_id'], prep_materials: ['unit_id'], prep_questions: ['unit_id'], prep_flashcards: ['unit_id', 'subject_id', 'user_id'], courses: ['code'], course_subtopics: ['course_id'], course_lectures: ['subtopic_id'], course_prep_subjects: ['subject_id'] };
const rowKey = (table, row) => table === 'course_prep_subjects' ? row.course_id : row.id;
const requiredParents = () => ({ prep_subjects: COURSE_CONTINUATION_PARENTS.subjects, prep_units: COURSE_CONTINUATION_PARENTS.units });
const text = (value, label) => { if (typeof value !== 'string' || !value.trim()) throw new Error(`${label} must contain text.`); };
const uniqueKeys = (rows, label) => {
    const keys = new Set();
    for (const row of rows) {
        if (!/^[a-z][a-z0-9-]*$/.test(row.key || '') || keys.has(row.key)) throw new Error(`${label}: invalid or duplicate stable key.`);
        keys.add(row.key);
    }
    return keys;
};

export function validateCourseContinuation(lessons = COURSE_CONTINUATION_LESSONS, subjects = COURSE_CONTINUATION_SUBJECTS, courses = COURSE_CONTINUATION_COURSES, scope = COURSE_CONTINUATION_SCOPE) {
    uniqueKeys(lessons, 'Lessons'); uniqueKeys(subjects, 'Subjects'); uniqueKeys(courses, 'Courses'); uniqueKeys(scope.sources, 'Sources');
    if (!lessons.length || !courses.length) throw new Error('No continuation teaching.');
    const sources = new Set(scope.sources.map(row => row.key));
    const knownSubjects = new Set([...COURSE_CONTINUATION_PARENTS.subjects.map(row => row.id), ...subjects.map(row => stable('subject', row.key))]);
    const knownUnits = new Map(COURSE_CONTINUATION_PARENTS.units.map(row => [row.id, row.subject_id]));
    for (const source of scope.sources) {
        text(source.title, 'Source title'); const url = new URL(source.url);
        if (url.protocol !== 'https:' || url.username || url.password || !['www.cambridgeinternational.org', 'www.ibo.org'].includes(url.hostname)) throw new Error('Use a verified official syllabus source.');
    }
    for (const subject of subjects) {
        if (subject.examType !== 'IB') throw new Error('Only the new IB foundation subject is created by this pack.');
        text(subject.name, 'Subject name');
    }
    for (const lesson of lessons) {
        text(lesson.title, 'Lesson title'); text(lesson.topics, 'Topic scope'); text(lesson.body, 'Teaching body');
        if (!knownSubjects.has(subjectId(lesson))) throw new Error(`Unknown subject: ${lesson.key}.`);
        if (lesson.unitId && knownUnits.get(lesson.unitId) !== lesson.subjectId) throw new Error(`Existing unit parent mismatch: ${lesson.key}.`);
        if (!lesson.unitId && (!subjects.some(row => row.key === lesson.subject) || !Number.isInteger(lesson.order) || lesson.order < 1 || !lesson.unitName)) throw new Error(`Invalid new unit: ${lesson.key}.`);
        if (!sources.has(lesson.source)) throw new Error(`Unknown source: ${lesson.key}.`);
        if (lesson.body.trim().split(/\s+/).length < 450 || !lesson.body.includes('## Worked example 1') || !lesson.body.includes('## Worked example 2')) throw new Error(`Lesson needs substantive teaching and two worked examples: ${lesson.key}.`);
        if (lesson.questions?.length < 4 || lesson.cards?.length < 3) throw new Error(`Missing answered practice: ${lesson.key}.`);
        for (const pairs of [lesson.questions, lesson.cards]) {
            if (!Array.isArray(pairs)) throw new Error(`Missing practice pairs: ${lesson.key}.`);
            const prompts = new Set();
            for (const pair of pairs) {
                if (!Array.isArray(pair) || pair.length !== 2) throw new Error(`Practice needs a prompt and answer: ${lesson.key}.`);
                text(pair[0], 'Practice prompt'); text(pair[1], 'Practice answer');
                if (prompts.has(pair[0].trim())) throw new Error(`Duplicate practice prompt: ${lesson.key}.`);
                prompts.add(pair[0].trim());
            }
        }
    }
    for (const subject of subjects) {
        const units = lessons.filter(row => row.subject === subject.key).sort((a, b) => a.order - b.order);
        if (!units.length || units.some((row, index) => row.order !== index + 1)) throw new Error(`New subject needs a contiguous study order: ${subject.key}.`);
    }
    const assignments = new Map(lessons.map(row => [row.key, 0]));
    for (const course of courses) {
        text(course.name, 'Course name'); text(course.description, 'Course scope');
        if (!knownSubjects.has(subjectId(course)) || !sources.has(course.source) || !['A-level', 'IGCSE', 'IB'].includes(course.examType)) throw new Error(`Invalid course mapping: ${course.key}.`);
        const owned = lessons.filter(row => subjectId(row) === subjectId(course));
        if (!owned.length) throw new Error(`Course has no lessons: ${course.key}.`);
        owned.forEach(row => assignments.set(row.key, assignments.get(row.key) + 1));
    }
    if ([...assignments.values()].some(count => count !== 1)) throw new Error('Each lesson must belong to exactly one native course.');
    return true;
}

export function buildCourseContinuationTables() {
    validateCourseContinuation();
    const tables = Object.fromEntries(COURSE_CONTINUATION_TABLE_ORDER.map(table => [table, []]));
    tables.prep_subjects = COURSE_CONTINUATION_SUBJECTS.map(row => ({ id: stable('subject', row.key), exam_type: row.examType, name: row.name }));
    for (const lesson of COURSE_CONTINUATION_LESSONS) {
        const source = COURSE_CONTINUATION_SCOPE.sources.find(row => row.key === lesson.source), parent = unitId(lesson), subject = subjectId(lesson);
        if (!lesson.unitId) tables.prep_units.push({ id: parent, subject_id: subject, name: lesson.unitName, ord: lesson.order });
        // prep_materials has a url column for both links and teaching text; do not add a nonexistent content field.
        tables.prep_materials.push({ id: stable('lesson', lesson.key), unit_id: parent, title: lesson.title, type: 'Text', url: continuationLessonText(lesson), sort_order: 10 });
        tables.prep_materials.push({ id: stable('source', lesson.key), unit_id: parent, title: source.title, type: source.url.endsWith('.pdf') ? 'PDF' : 'Link', url: source.url });
        lesson.questions.forEach(([question, answer], index) => tables.prep_questions.push({ id: stable('question', `${lesson.key}-${index + 1}`), unit_id: parent, question, answer }));
        lesson.cards.forEach(([front, back], index) => tables.prep_flashcards.push({ id: stable('card', `${lesson.key}-${index + 1}`), unit_id: parent, subject_id: subject, front, back, user_id: null }));
    }
    for (const course of COURSE_CONTINUATION_COURSES) {
        const courseId = uuid('course', course.key), lessons = COURSE_CONTINUATION_LESSONS.filter(row => subjectId(row) === subjectId(course));
        const source = COURSE_CONTINUATION_SCOPE.sources.find(row => row.key === course.source);
        tables.courses.push({ id: courseId, code: `FOCUSED-CONTINUATION-V1-${course.key.toUpperCase()}`, name: course.name, description: course.description, teacher_id: null, metadata: { qualification: course.examType, teachingLanguage: 'English', scope: course.description, sources: [source], units: lessons.length, teachingLessons: lessons.length, questions: lessons.reduce((sum, row) => sum + row.questions.length, 0), flashcards: lessons.reduce((sum, row) => sum + row.cards.length, 0), contentVersion: COURSE_CONTINUATION_NAMESPACE, sourceCheckedOn: COURSE_CONTINUATION_SCOPE.checkedOn } });
        tables.course_prep_subjects.push({ course_id: courseId, subject_id: subjectId(course) });
        lessons.forEach((lesson, index) => {
            const topicId = uuid('topic', lesson.key);
            tables.course_subtopics.push({ id: topicId, course_id: courseId, title: lesson.unitName || lesson.title, ord: lesson.order || index + 1 });
            tables.course_lectures.push({ id: uuid('lecture', lesson.key), subtopic_id: topicId, title: lesson.title, content: continuationLessonText(lesson), video_url: null, ord: 10 });
        });
    }
    return tables;
}

// Generated offline for the browser's static metadata-only Continue links.
export function buildCourseContinuationLinks() {
    validateCourseContinuation();
    return Object.fromEntries(COURSE_CONTINUATION_COURSES.map(course => [uuid('course', course.key), {
        type: course.typeSlug, subjectId: subjectId(course), units: Object.fromEntries(COURSE_CONTINUATION_LESSONS.filter(row => subjectId(row) === subjectId(course)).map(lesson => [uuid('topic', lesson.key), unitId(lesson)])),
    }]));
}

export function buildCourseContinuationPayload() {
    return { version: COURSE_CONTINUATION_NAMESPACE, scope: COURSE_CONTINUATION_SCOPE.coverage, requiredParents: requiredParents(), tables: buildCourseContinuationTables(), courseLinks: buildCourseContinuationLinks() };
}

export function planCourseContinuationImport(tables, existing = {}) {
    // Existing AS/IGCSE units are prerequisites, not seed candidates. Missing or moved parents stop the entire import.
    for (const [table, rows] of Object.entries(requiredParents())) {
        const field = table === 'prep_subjects' ? 'exam_type' : 'subject_id';
        for (const parent of rows) {
            const saved = (existing[table] || []).find(row => row.id === parent.id);
            if (!saved || saved[field] !== parent[field]) throw new Error(`Required ${table} parent ${parent.id} is missing or moved; no rows imported.`);
        }
    }
    return COURSE_CONTINUATION_TABLE_ORDER.map(table => {
        const cloud = new Map((existing[table] || []).map(row => [rowKey(table, row), row]));
        // Multiple subjects attached to one newly seeded course need an explicit review rather than silent remapping.
        if (table === 'course_prep_subjects') for (const row of existing[table] || []) {
            const expected = tables[table].find(candidate => candidate.course_id === row.course_id);
            if (expected && row.subject_id !== expected.subject_id) throw new Error('Existing course preparation mapping differs; no rows imported.');
        }
        for (const row of tables[table]) {
            const saved = cloud.get(rowKey(table, row));
            if (saved && structural[table].some(field => saved[field] !== row[field])) throw new Error(`${table} row ${rowKey(table, row)} was moved; no rows imported.`);
        }
        return { table, sourceRows: tables[table].length, preservedRows: tables[table].filter(row => cloud.has(rowKey(table, row))).length, missingRows: tables[table].filter(row => !cloud.has(rowKey(table, row))) };
    });
}

export async function inspectCourseContinuationImport(db, tables = buildCourseContinuationTables()) {
    const existing = {};
    for (const table of COURSE_CONTINUATION_TABLE_ORDER) {
        existing[table] = [];
        const field = table === 'course_prep_subjects' ? 'course_id' : 'id';
        const ids = [...new Set([...tables[table], ...(requiredParents()[table] || [])].map(row => row[field]))];
        const columns = [...new Set([field, ...(structural[table] || [])])].join(',');
        for (let start = 0; start < ids.length; start += 100) {
            const { data, error } = await db.from(table).select(columns).in(field, ids.slice(start, start + 100));
            if (error || !Array.isArray(data)) throw new Error(`${table} preflight failed: ${error?.message || 'invalid data'}`);
            existing[table].push(...data);
        }
    }
    return planCourseContinuationImport(tables, existing);
}

export async function applyCourseContinuationImport(db, tables = buildCourseContinuationTables()) {
    const plan = await inspectCourseContinuationImport(db, tables), report = [];
    for (const item of plan) {
        let insertedRows = 0;
        for (let start = 0; start < item.missingRows.length; start += 100) {
            const onConflict = item.table === 'course_prep_subjects' ? 'course_id,subject_id' : 'id';
            const { data, error } = await db.from(item.table).upsert(item.missingRows.slice(start, start + 100), { onConflict, ignoreDuplicates: true }).select(item.table === 'course_prep_subjects' ? 'course_id,subject_id' : 'id');
            if (error || !Array.isArray(data)) throw new Error(`${item.table} import failed: ${error?.message || 'invalid data'}. Earlier inserts are preserved; a retry inserts only missing rows.`);
            insertedRows += data.length;
        }
        report.push({ table: item.table, sourceRows: item.sourceRows, preservedRows: item.preservedRows, insertedRows });
    }
    const checked = await inspectCourseContinuationImport(db, tables);
    if (checked.some(item => item.missingRows.length)) throw new Error('Import verification found missing rows; retry to finish.');
    return { mode: 'applied', tables: report, verifiedRows: checked.reduce((sum, item) => sum + item.sourceRows, 0) };
}
