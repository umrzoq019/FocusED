import { ExamValidationError } from './exam-validation.mjs';
import { boundedChapterSources } from './exam-blueprint.mjs';

export async function examCourseCatalog(db) {
    const [courses, chapters] = await Promise.all([
        db.from('courses').select('id,name,metadata').order('name').limit(500),
        db.from('course_subtopics').select('id,course_id,title,ord').order('ord').limit(2000),
    ]);
    if (courses.error || chapters.error) throw new ExamValidationError('The course outline could not be loaded. Retry before choosing chapters.', 503);
    return (courses.data || []).map(course => ({ id: course.id, name: course.name, curriculum: course.metadata?.qualification || 'Other', scope: String(course.metadata?.scope || '').slice(0, 1500), chapters: (chapters.data || []).filter(row => row.course_id === course.id).map(row => ({ id: row.id, title: row.title, order: row.ord })) })).filter(course => course.chapters.length);
}

export async function loadExamCourseScope(db, blueprint) {
    if (!blueprint.courseId) return null;
    const [course, chapters, lessons] = await Promise.all([
        db.from('courses').select('id,name,metadata').eq('id', blueprint.courseId).maybeSingle(),
        db.from('course_subtopics').select('id,course_id,title,ord').eq('course_id', blueprint.courseId).in('id', blueprint.chapterIds),
        db.from('course_lectures').select('id,subtopic_id,title,content,ord').in('subtopic_id', blueprint.chapterIds).order('ord').limit(121),
    ]);
    if (course.error || chapters.error || lessons.error) throw new ExamValidationError('The selected source lessons could not be loaded. Retry without changing your selection.', 503);
    if (!course.data) throw new ExamValidationError('This course is not available to your account.', 403);
    return boundedChapterSources(course.data, chapters.data || [], lessons.data || [], blueprint.chapterIds);
}
