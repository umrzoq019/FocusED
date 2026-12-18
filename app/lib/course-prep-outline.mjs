// One catalogue: a course linked to an exam-preparation subject reads that subject's units and
// lessons, so "My courses" and "Prepare for exams" show the same material instead of two copies.
// Courses without a linked subject (or whose subject has no lessons yet) keep their own outline.
import { PREP_EXAM_TYPES, prepHref } from './prep-navigation.mjs';

const EXAM_SLUG = Object.fromEntries(Object.entries(PREP_EXAM_TYPES).map(([slug, label]) => [label.toLowerCase(), slug]));
export const examSlugFor = examType => EXAM_SLUG[String(examType || '').toLowerCase()] || null;

/**
 * Returns { subtopics, lectures, prepLessons } in the shape the course reader already uses.
 * prepLessons maps each prep-backed lesson id to { subjectId, unitId, unitIndex, lessonIndex, examSlug }.
 */
export function courseOutlineSource({ courses = [], coursePrepSubjects = [], prepSubjects = [], prepUnits = [], prepMaterials = [], courseSubtopics = [], courseLectures = [] } = {}) {
    const subjects = new Map(prepSubjects.map(subject => [subject.id, subject]));
    const materialsByUnit = new Map();
    for (const material of prepMaterials) {
        if (!materialsByUnit.has(material.unitId)) materialsByUnit.set(material.unitId, []);
        materialsByUnit.get(material.unitId).push(material);
    }
    const prepBacked = new Set(), subtopics = [], lectures = [], prepLessons = new Map();
    const courseIds = new Set(courses.map(course => course.id));
    for (const link of coursePrepSubjects) {
        if (!courseIds.has(link.courseId) || prepBacked.has(link.courseId)) continue;
        const subject = subjects.get(link.subjectId);
        if (!subject) continue;
        const units = prepUnits.filter(unit => unit.subjectId === subject.id).sort((a, b) => Number(a.ord || 0) - Number(b.ord || 0) || a.id.localeCompare(b.id));
        const rows = units.flatMap((unit, unitIndex) => (materialsByUnit.get(unit.id) || [])
            .sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0) || a.id.localeCompare(b.id))
            .map((material, index) => ({ unit, unitIndex, material, index })));
        if (!rows.length) continue;
        prepBacked.add(link.courseId);
        const examSlug = examSlugFor(subject.examType);
        units.forEach((unit, index) => subtopics.push({ id: unit.id, courseId: link.courseId, title: unit.name, ord: index + 1 }));
        for (const { unit, unitIndex, material, index } of rows) {
            lectures.push({ id: material.id, subtopicId: unit.id, title: material.title || unit.name, ord: index + 1, videoUrl: null });
            prepLessons.set(material.id, { subjectId: subject.id, unitId: unit.id, unitIndex, lessonIndex: index, examSlug });
        }
    }
    for (const row of courseSubtopics) if (!prepBacked.has(row.courseId)) subtopics.push(row);
    const legacyUnits = new Set(courseSubtopics.filter(row => !prepBacked.has(row.courseId)).map(row => row.id));
    for (const row of courseLectures) if (legacyUnits.has(row.subtopicId)) lectures.push(row);
    return { subtopics, lectures, prepLessons };
}

/** Practice link for a prep-backed lesson: the same unit's questions in exam preparation. */
export function prepLessonPracticeHref(info) {
    return info?.examSlug ? prepHref(info.examSlug, info.subjectId, info.unitId, 'practice') : null;
}
