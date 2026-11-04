import { ExamValidationError } from './exam-validation.mjs';
const uuid = value => typeof value === 'string' && /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(value);
const spaces = value => String(value || '').replace(/\s+/g, ' ').trim();

export function examBlueprintRequest(body, count) {
    const total = body.totalMarks === '' || body.totalMarks == null ? null : Number(body.totalMarks);
    if (total !== null && (!Number.isInteger(total) || total < count || total > count * 100)) throw new ExamValidationError(`Total marks must be a whole number from ${count} to ${count * 100} for ${count} questions.`);
    const courseId = body.courseId || null, chapterIds = body.chapterIds || [];
    if (courseId && !uuid(courseId) || !Array.isArray(chapterIds) || chapterIds.length > 30 || chapterIds.some(id => !uuid(id)) || new Set(chapterIds).size !== chapterIds.length || !courseId && chapterIds.length) throw new ExamValidationError('Select a valid course and its chapters.');
    if (courseId && !chapterIds.length) throw new ExamValidationError('Select at least one chapter from the course.');
    if (!courseId && /\b(?:first\s+\d+\s+chapters?|chapters?\s+\d|units?\s+\d)/i.test(body.context || '')) throw new ExamValidationError('Your request refers to numbered chapters. Select the course and those chapters so their boundaries can be enforced.');
    return { courseId, chapterIds, totalMarks: total };
}

export function boundedChapterSources(course, chapters, lessons, selectedIds) {
    const selected = chapters.filter(row => selectedIds.includes(row.id)).sort((a, b) => Number(a.ord || 0) - Number(b.ord || 0) || a.id.localeCompare(b.id));
    if (selected.length !== selectedIds.length || selected.some(row => row.course_id !== course.id)) throw new ExamValidationError('One of the selected chapters does not belong to this course.');
    const content = lessons.filter(row => selectedIds.includes(row.subtopic_id) && String(row.content || '').trim() && !/^Start here: syllabus, scope and study order$/i.test(row.title || ''));
    if (!content.length || content.length > 120 || selected.some(row => !content.some(lesson => lesson.subtopic_id === row.id))) throw new ExamValidationError('Each selected chapter needs an authored lesson. Select fewer chapters if the source is too large.');
    const limit = Math.min(8000, Math.floor(60000 / content.length));
    return { courseId: course.id, courseName: course.name, chapters: selected.map(row => ({ id: row.id, title: row.title, order: row.ord })), lessons: content.map(row => ({ id: row.id, chapterId: row.subtopic_id, title: row.title, content: row.content.slice(0, limit), truncated: row.content.length > limit })) };
}

export function validateExamBlueprint(exam, raw, blueprint, scope) {
    if (blueprint.totalMarks !== null && exam.totalMarks !== blueprint.totalMarks) throw new ExamValidationError(`The draft total was ${exam.totalMarks}, but you requested ${blueprint.totalMarks}. No draft was accepted or credits charged. Please retry.`, 502);
    if (!scope) return exam;
    const chapterIds = new Set(scope.chapters.map(row => row.id));
    exam.questions = exam.questions.map((question, index) => {
        const source = raw.questions[index], lesson = scope.lessons.find(row => row.id === source.sourceLessonId), quote = spaces(source.sourceQuote);
        if (!chapterIds.has(source.sourceChapterId) || !lesson || lesson.chapterId !== source.sourceChapterId) throw new ExamValidationError(`Question ${index + 1} must reference a lesson belonging to one of your selected chapters.`, 502);
        if (quote.length < 24 || quote.length > 350 || !spaces(lesson.content).includes(quote)) throw new ExamValidationError(`Question ${index + 1} needs an exact 24–350 character supporting excerpt from its selected lesson; a paraphrase or invented quote is not valid evidence.`, 502);
        return { ...question, sourceChapterId: source.sourceChapterId, sourceLessonId: lesson.id, sourceQuote: source.sourceQuote };
    });
    return exam;
}

export function validateExamReview(review, exam) {
    if (!Array.isArray(review?.questions) || review.questions.length !== exam.questions.length || new Set(review.questions.map(row => row.questionId)).size !== exam.questions.length) throw new ExamValidationError('The draft quality check was incomplete. No credits were charged.', 502);
    for (const question of exam.questions) {
        const result = review.questions.find(row => row.questionId === question.id);
        if (!result) throw new ExamValidationError(`Question ${question.id} was missing from the independent review.`, 502);
        const failed = [['inScope', 'concepts within the selected chapters'], ['answerCorrect', 'a correct, unambiguous answer'], ['rubricComplete', 'a complete marking rubric'], ['selfContained', 'all information needed to answer it']].filter(([key]) => result[key] !== true).map(([, description]) => description);
        if (failed.length) throw new ExamValidationError(`Question ${question.id} did not pass the independent review. It needs ${failed.join('; ')}.`, 502);
    }
    return { automatedReview: 'passed', teacherReviewRequired: true };
}

export function examReviewSchema(count) {
    const boolean = { type: 'boolean' };
    return { type: 'object', required: ['questions'], properties: { questions: { type: 'array', minItems: count, maxItems: count, items: { type: 'object', required: ['questionId', 'inScope', 'answerCorrect', 'rubricComplete', 'selfContained'], properties: { questionId: { type: 'integer' }, inScope: boolean, answerCorrect: boolean, rubricComplete: boolean, selfContained: boolean } } } } };
}
