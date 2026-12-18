import assert from 'node:assert/strict';
import { courseOutlineSource, prepLessonPracticeHref, examSlugFor } from '../app/lib/course-prep-outline.mjs';

const courses = [{ id: 'c1' }, { id: 'c2' }, { id: 'c3' }];
const coursePrepSubjects = [{ courseId: 'c1', subjectId: 's1' }, { courseId: 'c3', subjectId: 's3' }];
const prepSubjects = [{ id: 's1', examType: 'A-level' }, { id: 's3', examType: 'IGCSE' }];
const prepUnits = [{ id: 'u2', subjectId: 's1', ord: 2, name: 'Two' }, { id: 'u1', subjectId: 's1', ord: 1, name: 'One' }, { id: 'u3', subjectId: 's3', ord: 1, name: 'Empty' }];
const prepMaterials = [{ id: 'm2', unitId: 'u1', title: 'B', sortOrder: 2 }, { id: 'm1', unitId: 'u1', title: 'A', sortOrder: 1 }, { id: 'm3', unitId: 'u2', title: 'C' }];
const courseSubtopics = [{ id: 'old1', courseId: 'c1', title: 'Old' }, { id: 'l2', courseId: 'c2', title: 'Legacy' }, { id: 'l3', courseId: 'c3', title: 'Kept' }];
const courseLectures = [{ id: 'x', subtopicId: 'old1' }, { id: 'y', subtopicId: 'l2' }, { id: 'z', subtopicId: 'l3' }];
const out = courseOutlineSource({ courses, coursePrepSubjects, prepSubjects, prepUnits, prepMaterials, courseSubtopics, courseLectures });
// Prep-backed course replaces its legacy outline; others (no link, or linked subject without lessons) keep theirs.
assert.deepEqual(out.subtopics.filter(r => r.courseId === 'c1').map(r => r.id), ['u1', 'u2']);
assert.deepEqual(out.lectures.map(r => r.id), ['m1', 'm2', 'm3', 'y', 'z']);
assert.ok(!out.subtopics.some(r => r.id === 'old1'));
assert.deepEqual(out.prepLessons.get('m2'), { subjectId: 's1', unitId: 'u1', unitIndex: 0, lessonIndex: 1, examSlug: 'a-level' });
assert.equal(out.prepLessons.get('m3').unitIndex, 1);
assert.equal(examSlugFor('igcse'), 'igcse');
assert.match(prepLessonPracticeHref(out.prepLessons.get('m3')), /^\/exam-prep\/a-level/);
assert.equal(prepLessonPracticeHref(null), null);
console.log('Course prep outline: 9 checks passed.');
