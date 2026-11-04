import { isPaperSubmitted } from './exam-validation.mjs';

export function courseHref(courseId, lessonId) {
    const params = new URLSearchParams({ course: courseId });
    if (lessonId) params.set('lesson', lessonId);
    else params.set('resume', '1');
    return '/courses?' + params.toString();
}

export function orderedCourseLessons(courseId, subtopics = [], lectures = []) {
    const units = subtopics.filter(row => row.courseId === courseId)
        .sort((a, b) => Number(a.ord || 0) - Number(b.ord || 0) || a.id.localeCompare(b.id));
    const order = new Map(units.map((unit, index) => [unit.id, index]));
    const lessons = lectures.filter(row => order.has(row.subtopicId))
        .sort((a, b) => order.get(a.subtopicId) - order.get(b.subtopicId) || Number(a.ord || 0) - Number(b.ord || 0) || a.id.localeCompare(b.id));
    return { units, lessons };
}

// Build once per metadata change instead of scanning the entire catalog for
// every course card and every keystroke in the search field.
export function indexCourseLessons(subtopics = [], lectures = []) {
    const result = new Map();
    const courseByUnit = new Map();
    for (const unit of subtopics) {
        if (!result.has(unit.courseId)) result.set(unit.courseId, { units: [], lessons: [] });
        result.get(unit.courseId).units.push(unit);
        courseByUnit.set(unit.id, unit.courseId);
    }
    for (const lesson of lectures) {
        const courseId = courseByUnit.get(lesson.subtopicId);
        if (courseByUnit.has(lesson.subtopicId)) result.get(courseId).lessons.push(lesson);
    }
    for (const outline of result.values()) {
        outline.units.sort((a, b) => Number(a.ord || 0) - Number(b.ord || 0) || a.id.localeCompare(b.id));
        const order = new Map(outline.units.map((unit, index) => [unit.id, index]));
        outline.lessons.sort((a, b) => order.get(a.subtopicId) - order.get(b.subtopicId) || Number(a.ord || 0) - Number(b.ord || 0) || a.id.localeCompare(b.id));
    }
    return result;
}

export function nextIncompleteLesson(lessons = [], completed = []) {
    const saved = new Set(Array.isArray(completed) ? completed : []);
    return lessons.find(lesson => !saved.has(lesson.id)) || lessons[0] || null;
}

export function courseLocation(search = '') {
    const params = new URLSearchParams(search);
    return { courseId: params.get('course'), lessonId: params.get('lesson'), resume: params.get('resume') === '1', catalog: params.get('tab') === 'catalog' };
}

export function resolveCourseLocation(request, { courses = [], subtopics = [], lectures = [], enrollments = [] } = {}) {
    if (!request.courseId) return { courseId: null, lectureId: null, catalog: request.catalog };
    const course = courses.find(row => row.id === request.courseId);
    if (!course) return { courseId: null, lectureId: null, error: 'course' };
    const { lessons } = orderedCourseLessons(course.id, subtopics, lectures);
    const enrollment = enrollments.find(row => row.courseId === course.id);
    if (request.lessonId) {
        const lesson = lessons.find(row => row.id === request.lessonId);
        return { courseId: course.id, lectureId: lesson?.id || null, ...(lesson ? {} : { error: 'lesson' }) };
    }
    return { courseId: course.id, lectureId: request.resume ? nextIncompleteLesson(lessons, enrollment?.completedLectures)?.id || null : null };
}

export function dashboardCourses(courses = [], enrollments = [], userId) {
    const byId = new Map(courses.map(course => [course.id, course]));
    return enrollments.filter(row => row.userId === userId && byId.has(row.courseId))
        .map(row => ({ ...row, course: byId.get(row.courseId), progress: Math.max(0, Math.min(100, Number(row.progress) || 0)) }))
        .sort((a, b) => Number(a.progress >= 100) - Number(b.progress >= 100) ||
            (Date.parse(b.joinedAt) || 0) - (Date.parse(a.joinedAt) || 0) || a.course.title.localeCompare(b.course.title));
}

export function dashboardAssignments(classes = [], userId, now = Date.now()) {
    const date = value => { const parsed = Date.parse(value); return Number.isFinite(parsed) ? parsed : null; };
    const entries = classes.filter(cls => cls.students?.some(student => student.userId === userId))
        .flatMap(cls => (cls.summatives || []).map(assignment => ({ ...assignment, className: cls.name, classId: cls.id })))
        .filter(assignment => !isPaperSubmitted(assignment.studentPapers?.[userId]) &&
            (date(assignment.availableUntil) === null || date(assignment.availableUntil) > now));
    const ready = entries.filter(assignment => date(assignment.availableFrom) === null || date(assignment.availableFrom) <= now)
        .sort((a, b) => (date(a.availableUntil) ?? Infinity) - (date(b.availableUntil) ?? Infinity) || a.id.localeCompare(b.id));
    const upcoming = entries.filter(assignment => date(assignment.availableFrom) > now)
        .sort((a, b) => date(a.availableFrom) - date(b.availableFrom) || a.id.localeCompare(b.id));
    return { ready, upcoming };
}
