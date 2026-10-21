import { COURSE_PREP_LINKS } from './prep-course-links.mjs';
import { PREP_EXAM_TYPES, PREP_VIEWS, prepHref } from './prep-navigation.mjs';

const keys = ['studyType', 'studySubject', 'studyUnit', 'studyView'];

function mappedTopic(type, subjectId, unitId) {
    if (!Object.hasOwn(PREP_EXAM_TYPES, type) || typeof subjectId !== 'string' || typeof unitId !== 'string') return null;
    const matches = [];
    for (const [courseId, course] of Object.entries(COURSE_PREP_LINKS)) {
        if (course.type !== type || course.subjectId !== subjectId) continue;
        for (const [chapterId, linkedUnit] of Object.entries(course.units)) if (linkedUnit === unitId) matches.push({ courseId, chapterId });
    }
    return matches.length === 1 ? matches[0] : null;
}

/** Only a known native course/chapter join can create a study handoff. */
export function studyAssessmentHref(type, subjectId, unitId, view = 'study') {
    if (!mappedTopic(type, subjectId, unitId)) return null;
    const search = new URLSearchParams({ studyType: type, studySubject: subjectId, studyUnit: unitId, studyView: PREP_VIEWS.includes(view) ? view : 'study' });
    return '/exam-creator?' + search.toString();
}

export function parseStudyAssessment(search = '') {
    const params = new URLSearchParams(search);
    if (!keys.some(key => params.has(key))) return null;
    const invalid = { key: String(search).slice(0, 4000), error: 'This topic link is unavailable. Open the topic again or choose your course and chapters manually.' };
    if (String(search).length > 4000 || keys.some(key => params.getAll(key).length !== 1)) return invalid;
    const type = params.get('studyType'), subjectId = params.get('studySubject'), unitId = params.get('studyUnit'), view = params.get('studyView');
    const mapping = mappedTopic(type, subjectId, unitId);
    if (!mapping || !PREP_VIEWS.includes(view)) return invalid;
    const href = studyAssessmentHref(type, subjectId, unitId, view);
    return { key: href, type, subjectId, unitId, view, ...mapping, href, returnHref: prepHref(type, subjectId, unitId, view) };
}

/** URL identifiers never supply titles, prompts or an unchecked return URL. */
export function resolveStudyAssessment(request, courses = []) {
    if (!request || request.error) return { error: request?.error || 'No study topic was requested.' };
    const expected = mappedTopic(request.type, request.subjectId, request.unitId);
    if (!expected || expected.courseId !== request.courseId || expected.chapterId !== request.chapterId) return { error: 'This topic link is unavailable.' };
    const course = courses.find(row => row.id === expected.courseId);
    const chapter = course?.chapters?.find(row => row.id === expected.chapterId);
    if (!course || !chapter || course.curriculum !== PREP_EXAM_TYPES[request.type] || !String(course.name || '').trim() || !String(chapter.title || '').trim()) return { error: 'This topic is no longer in the available course outline. Return to the topic or choose your course and chapters manually.' };
    return { courseId: course.id, courseName: course.name, curriculum: course.curriculum, chapterIds: [chapter.id], chapterTitle: chapter.title, returnHref: prepHref(request.type, request.subjectId, request.unitId, request.view) };
}
