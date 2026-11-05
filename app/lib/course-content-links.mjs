import { COURSE_PREP_LINKS } from './prep-course-links.mjs';
import { PREP_EXAM_TYPES, prepHref } from './prep-navigation.mjs';

const value = (row, snake, camel) => row?.[snake] ?? row?.[camel];

/** Join identifiers only. Similar names do not establish a course relationship. */
export function courseContentSubjects(courseId, subjects = [], links = []) {
    const ids = new Set(links.filter(row => value(row, 'course_id', 'courseId') === courseId).map(row => value(row, 'subject_id', 'subjectId')));
    if (Object.hasOwn(COURSE_PREP_LINKS, courseId)) ids.add(COURSE_PREP_LINKS[courseId].subjectId);
    return subjects.filter(row => ids.has(row.id));
}

export function courseSubjectHref(subject, view = 'practice', unitId) {
    const type = value(subject, 'exam_type', 'examType');
    const slug = Object.keys(PREP_EXAM_TYPES).find(key => PREP_EXAM_TYPES[key] === type);
    return slug ? prepHref(slug, subject.id, unitId, view) : null;
}
