export const MAX_EXAM_FILES = 5;
export const MAX_EXAM_FILE_BYTES = 1_500_000;
export const MAX_TOTAL_EXAM_FILE_BYTES = 3_000_000;
export const EXAM_FILE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'text/plain']);
export class ExamValidationError extends Error {
    constructor(message, status = 400) { super(message); this.status = status; }
}
export function validateAttachments(rawFiles = []) {
    if (!Array.isArray(rawFiles) || rawFiles.length > MAX_EXAM_FILES) throw new ExamValidationError(`Attach up to ${MAX_EXAM_FILES} files.`);
    let totalBytes = 0;
    return rawFiles.map(file => {
        if (!file || !EXAM_FILE_TYPES.has(file.type) || typeof file.base64 !== 'string' || !file.base64.length ||
            file.base64.length > Math.ceil(MAX_EXAM_FILE_BYTES / 3) * 4 || file.base64.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(file.base64)) {
            throw new ExamValidationError('Each attachment must be a PDF, PNG, JPEG, WebP or text file under 1.5 MB.');
        }
        const bytes = file.base64.length * .75 - (file.base64.endsWith('==') ? 2 : file.base64.endsWith('=') ? 1 : 0);
        if (bytes > MAX_EXAM_FILE_BYTES) throw new ExamValidationError('Each attachment must be under 1.5 MB.');
        totalBytes += bytes;
        if (totalBytes > MAX_TOTAL_EXAM_FILE_BYTES) throw new ExamValidationError('Keep the combined attachment size below 3 MB.');
        return { name: String(file.name || 'attachment').slice(0, 150), type: file.type, base64: file.base64 };
    });
}
export function parseAIJSON(text) {
    try { return JSON.parse(String(text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')); }
    catch { throw new ExamValidationError('AI returned incomplete or invalid data. Please try again.', 502); }
}
const TYPES = new Set(['mcq', 'short', 'structured', 'essay']);
export function normalizeExam(data, { expectedCount, questionType = 'mixed' } = {}) {
    if (!Array.isArray(data?.questions) || !data.questions.length || data.questions.length > 30 || (expectedCount !== undefined && data.questions.length !== expectedCount)) {
        throw new ExamValidationError('AI did not return the requested number of questions. Please try again.', 502);
    }
    if (data.questions.some(q => !q || typeof q !== 'object')) throw new ExamValidationError('Each question must include its text, type and marks.', 502);
    if (new Set(data.questions.map((q, index) => String(q.id ?? index + 1))).size !== data.questions.length) throw new ExamValidationError('AI returned duplicate question identifiers. Please try again.', 502);
    const questions = data.questions.map((q, index) => {
        const marks = Number(q.marks), type = String(q.type || 'short').toLowerCase();
        if (!String(q.text || '').trim() || String(q.text).length > 15000 || !TYPES.has(type) || !Number.isInteger(marks) || marks < 1 || marks > 100 || (questionType !== 'mixed' && type !== questionType)) {
            throw new ExamValidationError('AI returned an invalid question or mark allocation. Please try again.', 502);
        }
        if (q.parts?.length && (type !== 'structured' || q.parts.length > 20)) throw new ExamValidationError('Only structured questions may have up to 20 parts.', 502);
        const parts = Array.isArray(q.parts) && q.parts.length ? q.parts.map(p => {
            if (!p.label || !p.text || !Number.isInteger(Number(p.marks)) || Number(p.marks) < 1) throw new ExamValidationError('AI returned incomplete question parts. Please try again.', 502);
            return { label: String(p.label), text: String(p.text), marks: Number(p.marks) };
        }) : null;
        if (parts && (new Set(parts.map(p => p.label)).size !== parts.length || parts.reduce((sum, p) => sum + p.marks, 0) !== marks)) throw new ExamValidationError('Question parts do not match their total marks or contain repeated labels. Please try again.', 502);
        const options = type === 'mcq' && Array.isArray(q.options) ? q.options.map(option => String(option).trim()) : null;
        if (type === 'mcq' && (!options || options.length < 2 || options.length > 5 || options.some(option => !option || option.length > 5000) || new Set(options.map(option => option.toLowerCase())).size !== options.length)) throw new ExamValidationError('AI returned incomplete multiple-choice options. Please try again.', 502);
        return { id: index + 1, type, text: String(q.text), parts, options, marks, topic: String(q.topic || 'General'), ...(typeof q.sourceChapterId === 'string' && typeof q.sourceLessonId === 'string' && typeof q.sourceQuote === 'string' ? { sourceChapterId: q.sourceChapterId, sourceLessonId: q.sourceLessonId, sourceQuote: q.sourceQuote } : {}) };
    });
    if (!Array.isArray(data.markScheme) || data.markScheme.length !== questions.length) throw new ExamValidationError('AI returned an incomplete mark scheme. Please try again.', 502);
    if (new Set(data.markScheme.map(scheme => String(scheme.questionId))).size !== questions.length) throw new ExamValidationError('AI returned duplicate marking identifiers. Please try again.', 502);
    const markScheme = questions.map((q, index) => {
        const sourceId = data.questions[index].id ?? index + 1;
        const scheme = data.markScheme.find(m => String(m.questionId) === String(sourceId));
        if (!scheme || !String(scheme.answers || '').trim() || String(scheme.answers).length > 20000 || String(scheme.markAllocation || '').length > 20000 || Number(scheme.totalMarks) !== q.marks) throw new ExamValidationError('AI mark scheme does not match every question. Please try again.', 502);
        return { questionId: q.id, answers: String(scheme.answers), markAllocation: String(scheme.markAllocation || ''), totalMarks: q.marks };
    });
    return { title: String(data.title || 'Practice Assessment').slice(0, 200), questions, markScheme, totalMarks: questions.reduce((sum, q) => sum + q.marks, 0) };
}
export function normalizeAnswers(rawAnswers, questions) {
    if (!rawAnswers || typeof rawAnswers !== 'object') throw new ExamValidationError('Provide student answers.');
    if (Array.isArray(rawAnswers) && rawAnswers.some(answer => !answer || typeof answer !== 'object' || answer.questionId == null)) throw new ExamValidationError('Every answer needs its question identifier and answer text.');
    const entries = Array.isArray(rawAnswers) ? rawAnswers.map(a => [String(a.questionId), a.answer]) : Object.entries(rawAnswers);
    if (new Set(entries.map(([id]) => id)).size !== entries.length) throw new ExamValidationError('Provide one answer per question identifier.');
    if (entries.length > 150 || entries.some(([, answer]) => typeof answer !== 'string' || answer.length > 15_000)) throw new ExamValidationError('Student answers must be text, up to 15,000 characters per answer.');
    const answers = Object.fromEntries(entries);
    return questions.map((q, index) => {
        const id = String(q.id ?? index + 1);
        const parts = (q.parts || []).map(p => `${p.label}: ${answers[`${id}_${p.label}`] || '[No answer]'}`).join('\n');
        return { questionId: q.id ?? index + 1, answer: parts || answers[id] || '[No answer]' };
    });
}
export function normalizeGrade(data, questions = null, totalMarks = null) {
    if (!Array.isArray(data?.results) || !data.results.length || data.results.length > 150) throw new ExamValidationError('AI returned incomplete grading. No score was saved.', 502);
    if (questions && data.results.length !== questions.length) throw new ExamValidationError('AI did not grade every question. No score was saved.', 502);
    const ids = new Set();
    const results = data.results.map((result, index) => {
        if (!result || !['string', 'number'].includes(typeof result.questionId)) throw new ExamValidationError('Each graded answer needs a question identifier. No score was saved.', 502);
        const id = String(result.questionId), question = questions?.find((q, i) => String(q.id ?? i + 1) === id);
        const available = Number(question ? question.marks : result.marksAvailable), awarded = Number(result.marksAwarded);
        if (result.questionId == null || !id.trim() || id.length > 80 || ids.has(id) || (questions && !question) || !Number.isInteger(available) || available <= 0 || available > 1000 || !Number.isInteger(awarded) || awarded < 0 || awarded > available || !String(result.feedback || '').trim()) throw new ExamValidationError('AI returned inconsistent marks. No score was saved.', 502);
        if (question?.type === 'mcq' && awarded !== 0 && awarded !== available) throw new ExamValidationError('AI returned invalid multiple-choice marks. No score was saved.', 502);
        ids.add(id);
        return { questionId: question?.id ?? result.questionId ?? index + 1, marksAwarded: awarded, marksAvailable: available, feedback: String(result.feedback), status: awarded === available ? 'correct' : awarded === 0 ? 'incorrect' : 'partial' };
    });
    const totalAvailable = results.reduce((sum, r) => sum + r.marksAvailable, 0);
    if (totalMarks !== null && totalAvailable !== Number(totalMarks)) throw new ExamValidationError('AI mark allocations do not match the paper total. No score was saved.', 502);
    const totalAwarded = results.reduce((sum, r) => sum + r.marksAwarded, 0);
    return { results, totalAwarded, totalAvailable, percentage: Math.round(totalAwarded / totalAvailable * 1000) / 10, grade: null, overallFeedback: String(data.overallFeedback || 'Review each question with your teacher.'), reviewRequired: true };
}
export function needsAIGradeReview(paper) {
    return paper?.is_ai_submission === true || paper?.isAIExamSubmission === true ||
        (paper?.grading_results?.gradingMethod || paper?.grading_method) === 'ai';
}
// Keep historical AI totals available to the teacher without treating them as
// confirmed marks in tables, averages or exports. No stored record is changed.
export function reviewedPaperProjection(paper) {
    if (!needsAIGradeReview(paper)) return paper;
    return { ...paper, mark: null, provisional_mark: paper.grading_results?.totalAwarded ?? paper.mark ?? null };
}
export function canViewExamResults(summative, paper, isTeacher = false, now = Date.now()) {
    if (isTeacher) return true;
    if (needsAIGradeReview(paper)) return false;
    if (!isPaperSubmitted(paper)) return false;
    if (summative?.results_visible || summative?.resultsVisible) return true;
    if (summative?.results_mode === 'immediate') return true;
    if (summative?.results_mode === 'after_close') return !!summative.available_until && new Date(summative.available_until).getTime() < now;
    return false;
}
export function isPaperSubmitted(paper) {
    return paper?.is_submitted === true || !!(paper?.submitted_at || (paper?.uploaded_at && (paper?.files?.length || paper?.mark != null)));
}
export function getExamDeadline(summative, paper) {
    const deadlines = [];
    const close = new Date(summative?.available_until || '').getTime();
    if (Number.isFinite(close)) deadlines.push(close);
    const minutes = Number(summative?.time_limit);
    const start = summative?.timer_mode === 'on_assign'
        ? (summative.available_from || summative.created_at || summative.createdAt) : paper?.started_at;
    const opened = new Date(start || '').getTime();
    if (minutes > 0 && Number.isFinite(opened)) deadlines.push(opened + minutes * 60_000);
    return deadlines.length ? Math.min(...deadlines) : null;
}
