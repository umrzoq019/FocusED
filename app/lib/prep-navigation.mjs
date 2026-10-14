import { COURSE_PREP_LINKS } from './prep-course-links.mjs';

export const PREP_EXAM_TYPES = Object.freeze({ 'a-level':'A-level', ap:'AP', ib:'IB', igcse:'IGCSE', ielts:'IELTS', sat:'SAT', duolingo:'Duolingo', dtm:'DTM', presidential:'Presidential' });
export const PREP_VIEWS = Object.freeze(['study','practice','flashcards','papers']);
const validId = value => typeof value === 'string' && value.length > 0 && value.length <= 300;
const validView = value => PREP_VIEWS.includes(value) ? value : 'study';

export function prepHref(typeSlug, subjectId, unitId, view = 'study') {
    if (!Object.hasOwn(PREP_EXAM_TYPES,typeSlug)) return '/exam-prep';
    const params = new URLSearchParams();
    if (validId(subjectId)) {
        params.set('subject',subjectId);
        if (validId(unitId)) params.set('unit',unitId);
        params.set('view',validView(view));
    }
    return '/exam-prep/'+typeSlug+(params.size?'?'+params.toString():'');
}

export function parsePrepLocation(search = '') {
    const params = new URLSearchParams(search);
    return { subjectId:params.get('subject') || null, unitId:params.get('unit') || null, view:params.get('view') || 'study' };
}

/** Resolve only after native subject/unit metadata is ready. No identifier from
 * the URL can escape the selected qualification or its chosen subject. */
export function resolvePrepLocation(typeSlug, request = {}, { subjects = [], units = [] } = {}) {
    const empty = {subjectId:null,unitId:null,view:'study'};
    if (!Object.hasOwn(PREP_EXAM_TYPES,typeSlug)) return {...empty,error:'type'};
    const view = validView(request.view), viewError = request.view && !PREP_VIEWS.includes(request.view);
    if (!request.subjectId) return {...empty,...(request.unitId?{error:'subject'}:viewError?{error:'view'}:{})};
    const subject = subjects.find(row=>row.id===request.subjectId&&row.examType===PREP_EXAM_TYPES[typeSlug]);
    if (!subject) return {...empty,error:'subject'};
    const available = units.filter(row=>row.subjectId===subject.id).sort((a,b)=>Number(a.ord||0)-Number(b.ord||0)||String(a.id).localeCompare(String(b.id)));
    if (request.unitId) {
        const unit = available.find(row=>row.id===request.unitId);
        if (!unit) return {...empty,subjectId:subject.id,error:'unit'};
        return {subjectId:subject.id,unitId:unit.id,view,...(viewError?{error:'view'}:{})};
    }
    return {subjectId:subject.id,unitId:view!=='study'?(available[0]?.id||null):null,view:available.length?view:'study',...(viewError?{error:'view'}:{})};
}

/** Stable metadata joins course units to their native preparation counterparts.
 * Custom courses and unknown units receive no guessed topic link. */
export function coursePrepHref(courseId, subtopicId, view = 'practice') {
    if (!Object.hasOwn(COURSE_PREP_LINKS,courseId)) return null;
    const course = COURSE_PREP_LINKS[courseId];
    if (!course || subtopicId && !Object.hasOwn(course.units,subtopicId)) return null;
    return prepHref(course.type,course.subjectId,subtopicId?course.units[subtopicId]:null,view);
}

/** Adding workshops does not silently keep an old course at 100%. Display is
 * derived from real completed lesson IDs; this never writes saved progress. */
export function courseStudyProgress(enrollment, lessons = []) {
    if (Array.isArray(enrollment?.completedLectures) && lessons.length) {
        const saved = new Set(enrollment.completedLectures);
        return Math.round(lessons.filter(row=>saved.has(row.id)).length/lessons.length*100);
    }
    return Math.max(0,Math.min(100,Number(enrollment?.progress)||0));
}
