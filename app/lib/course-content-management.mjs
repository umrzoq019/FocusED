import { CMS, canManage, makeDraft, validateDraft } from '../admin/model.mjs';
import { courseContentSubjects } from './course-content-links.mjs';
import { PREP_EXAM_TYPES } from './prep-navigation.mjs';
export { courseContentSubjects, courseSubjectHref } from './course-content-links.mjs';

const value = (row, snake, camel) => row?.[snake] ?? row?.[camel];
const topicCourse = row => value(row, 'course_id', 'courseId');
const lessonTopic = row => value(row, 'subtopic_id', 'subtopicId');
const unitSubject = row => value(row, 'subject_id', 'subjectId');
const itemUnit = row => value(row, 'unit_id', 'unitId');
export const COURSE_CONTENT_TABLES = Object.freeze(['courses', 'course_subtopics', 'course_lectures', 'prep_subjects', 'prep_units', 'prep_materials', 'prep_questions']);

export function courseContentDraft(table, row = {}, defaults = {}) {
    if (!COURSE_CONTENT_TABLES.includes(table)) throw new Error('Unsupported course content.');
    return makeDraft(table, row, defaults);
}

/** Validate both the editor fields and their exact parent before a CMS action.
 * Database permissions remain enforced by the authenticated Supabase client. */
export function validateCourseContent({ actor, courseId, table, draft, row, collections, remove = false }) {
    if (!COURSE_CONTENT_TABLES.includes(table)) throw new Error('Unsupported course content.');
    if (!canManage(actor, CMS[table].permission)) throw new Error('Your administrator account cannot manage this content.');
    if (!collections.courses?.some(course => course.id === courseId)) throw new Error('This course is unavailable. Refresh the course catalog.');
    const payload = remove ? {} : validateDraft(table, draft, { editing: Boolean(row), collections });
    if (table === 'prep_subjects' && !row && !Object.values(PREP_EXAM_TYPES).includes(payload.exam_type)) throw new Error('Choose an exam or certificate supported by the preparation workspace.');
    const current = row || payload;
    if (table === 'courses' && (!row || row.id !== courseId)) throw new Error('Choose the course you are managing.');
    if (table === 'course_subtopics' && (topicCourse(current) !== courseId || !remove && payload.course_id !== courseId)) throw new Error('Choose a subtopic in this course.');
    if (table === 'course_lectures') {
        const inCourse = topicId => collections.courseSubtopics?.some(topic => topic.id === topicId && topicCourse(topic) === courseId);
        if (!inCourse(lessonTopic(current)) || !remove && !inCourse(payload.subtopic_id)) throw new Error('Choose a subtopic in this course.');
    }
    const subjects = courseContentSubjects(courseId, collections.prepSubjects, collections.coursePrepSubjects);
    const linkedSubject = id => subjects.some(subject => subject.id === id);
    if (table === 'prep_subjects' && row && !linkedSubject(row.id)) throw new Error('Connect this preparation subject to the course first.');
    if (table === 'prep_units' && (!linkedSubject(unitSubject(current)) || !remove && !linkedSubject(payload.subject_id))) throw new Error('Choose a preparation subject connected to this course.');
    if (['prep_materials', 'prep_questions'].includes(table)) {
        const inSubject = id => collections.prepUnits?.some(unit => unit.id === id && linkedSubject(unitSubject(unit)));
        if (!inSubject(itemUnit(current)) || !remove && !inSubject(payload.unit_id)) throw new Error('Choose a practice unit connected to this course.');
    }
    if (remove && (!row?.id || !['course_lectures', 'prep_materials', 'prep_questions'].includes(table))) throw new Error('Choose a lesson, material or question to delete.');
    return payload;
}

/** Shared by the UI and action tests, so validation cannot be skipped on save. */
export async function saveCourseContent(options, actions) {
    const payload = validateCourseContent(options);
    if (options.row) return actions.adminUpdate(options.table, options.row.id, payload, options.remove === true);
    return actions.adminCreate(options.table, payload);
}

/** Load only the selected unit, including all pages; never preload an answer bank. */
export async function readCourseContentRows(client, table, parentColumn, parentId, signal) {
    const allowed = { prep_materials: 'unit_id', prep_questions: 'unit_id' };
    if (allowed[table] !== parentColumn || !parentId) throw new Error('Choose a valid practice unit.');
    const rows = [];
    for (let offset = 0; ; offset += 500) {
        let query = client.from(table).select('*').eq(parentColumn, parentId).order('id').range(offset, offset + 499);
        if (signal) query = query.abortSignal(signal);
        const { data, error } = await query;
        if (error) throw new Error(error.message || 'This unit could not be loaded.');
        rows.push(...(data || []));
        if ((data || []).length < 500) return rows;
    }
}
