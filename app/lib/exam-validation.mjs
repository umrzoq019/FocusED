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
export function validateStoredExamAttachments(rawFiles = []) {
    if (!Array.isArray(rawFiles) || rawFiles.some(file => !file || typeof file.base64 !== 'string' || !file.base64.length)) throw new ExamValidationError('A saved attachment could not be read. Ask your teacher to inspect the original work or attach a readable copy before grading.', 422);
    return validateAttachments(rawFiles);
}
export function parseAIJSON(text) {
    try { return JSON.parse(String(text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')); }
    catch { throw new ExamValidationError('AI returned incomplete or invalid data. Please try again.', 502); }
}
const TYPES = new Set(['mcq', 'short', 'structured', 'essay']);
export function normalizeMarkingCriteria(criteria, question, required = false) {
    if (criteria == null && !required) return null;
    const fail = () => { throw new ExamValidationError(`Question ${question.id}: marking criteria must cover every mark and structured part exactly. Please try again.`, 502); };
    if (!Array.isArray(criteria) || !criteria.length || criteria.length > 100) fail();
    const rows = criteria.map(row => {
        if (!row || typeof row.id !== 'string' || !row.id.trim() || row.id.length > 80 || typeof row.description !== 'string' || !row.description.trim() || row.description.length > 2000 || !Number.isInteger(row.marks) || row.marks < 1 || row.marks > question.marks || typeof row.partLabel !== 'string' || row.partLabel.length > 80) fail();
        const requires = row.requires;
        if (requires != null && (!Array.isArray(requires) || requires.length > 20 || requires.some(id => typeof id !== 'string' || !id.trim() || id.length > 80))) fail();
        return { id: row.id.trim(), description: row.description.trim(), marks: row.marks, partLabel: row.partLabel.trim(),
            ...(requires?.length ? { requires: [...new Set(requires.map(id => id.trim()))] } : {}) };
    });
    if (new Set(rows.map(row => row.id)).size !== rows.length || rows.reduce((sum, row) => sum + row.marks, 0) !== question.marks) fail();
    const earlier = new Set();
    for (const row of rows) {
        if (row.requires?.some(id => !earlier.has(id))) fail();
        earlier.add(row.id);
    }
    if (question.parts?.length) {
        if (rows.some(row => !question.parts.some(part => part.label === row.partLabel)) || question.parts.some(part => rows.filter(row => row.partLabel === part.label).reduce((sum, row) => sum + row.marks, 0) !== part.marks)) fail();
    } else if (rows.some(row => row.partLabel)) fail();
    return rows;
}
export function normalizeExam(data, { expectedCount, questionType = 'mixed', requireCriteria = false } = {}) {
    if (!Array.isArray(data?.questions) || !data.questions.length || data.questions.length > 30 || (expectedCount !== undefined && data.questions.length !== expectedCount)) {
        throw new ExamValidationError('AI did not return the requested number of questions. Please try again.', 502);
    }
    if (data.questions.some(q => !q || typeof q !== 'object')) throw new ExamValidationError('Each question must include its text, type and marks.', 502);
    if (new Set(data.questions.map((q, index) => String(q.id ?? index + 1))).size !== data.questions.length) throw new ExamValidationError('AI returned duplicate question identifiers. Please try again.', 502);
    const questions = data.questions.map((q, index) => {
        const marks = Number(q.marks), type = String(q.type || 'short').toLowerCase();
        if (!String(q.text || '').trim() || String(q.text).length > 15000 || !TYPES.has(type) || !Number.isInteger(marks) || marks < 1 || marks > 100 || (questionType !== 'mixed' && type !== questionType)) {
            throw new ExamValidationError(`Question ${index + 1} needs complete question text, the requested type and valid whole-number marks.`, 502);
        }
        if (q.parts?.length && (type !== 'structured' || q.parts.length > 20)) throw new ExamValidationError('Only structured questions may have up to 20 parts.', 502);
        const parts = Array.isArray(q.parts) && q.parts.length ? q.parts.map(p => {
            if (!p.label || !p.text || !Number.isInteger(Number(p.marks)) || Number(p.marks) < 1) throw new ExamValidationError('AI returned incomplete question parts. Please try again.', 502);
            return { label: String(p.label), text: String(p.text), marks: Number(p.marks) };
        }) : null;
        if (parts && (new Set(parts.map(p => p.label)).size !== parts.length || parts.reduce((sum, p) => sum + p.marks, 0) !== marks)) throw new ExamValidationError(`Question ${index + 1}: part marks must total ${marks}, with a unique label for every part.`, 502);
        const options = type === 'mcq' && Array.isArray(q.options) ? q.options.map(option => String(option).trim()) : null;
        if (type === 'mcq' && (!options || options.length < 2 || options.length > 5 || options.some(option => !option || option.length > 5000) || new Set(options.map(option => option.toLowerCase())).size !== options.length)) throw new ExamValidationError('AI returned incomplete multiple-choice options. Please try again.', 502);
        const subtopic = String(q.subtopic ?? '').replace(/\s+/g, ' ').trim().slice(0, 120), skill = ['knowledge', 'application', 'reasoning'].find(name => name === String(q.skill ?? '').trim().toLowerCase());
        return { id: index + 1, type, text: String(q.text), parts, options, marks, topic: String(q.topic || 'General'), ...(subtopic ? { subtopic } : {}), ...(skill ? { skill } : {}), ...(typeof q.sourceChapterId === 'string' && typeof q.sourceLessonId === 'string' && typeof q.sourceQuote === 'string' ? { sourceChapterId: q.sourceChapterId, sourceLessonId: q.sourceLessonId, sourceQuote: q.sourceQuote } : {}) };
    });
    if (!Array.isArray(data.markScheme) || data.markScheme.length !== questions.length) throw new ExamValidationError('AI returned an incomplete mark scheme. Please try again.', 502);
    if (new Set(data.markScheme.map(scheme => String(scheme.questionId))).size !== questions.length) throw new ExamValidationError('AI returned duplicate marking identifiers. Please try again.', 502);
    const markScheme = questions.map((q, index) => {
        const sourceId = data.questions[index].id ?? index + 1;
        const scheme = data.markScheme.find(m => String(m.questionId) === String(sourceId));
        if (!scheme) throw new ExamValidationError(`Question ${q.id} is missing its matching mark scheme.`, 502);
        if (!String(scheme.answers || '').trim() || String(scheme.answers).length > 20000) throw new ExamValidationError(`Question ${q.id} is missing a complete worked answer.`, 502);
        if (String(scheme.markAllocation || '').length > 20000 || Number(scheme.totalMarks) !== q.marks) throw new ExamValidationError(`Question ${q.id}: its mark scheme must match the question's ${q.marks} marks and include readable marking instructions.`, 502);
        const criteria = normalizeMarkingCriteria(scheme.criteria, q, requireCriteria);
        return { questionId: q.id, answers: String(scheme.answers), markAllocation: String(scheme.markAllocation || ''), totalMarks: q.marks, ...(criteria ? { criteria } : {}) };
    });
    return { title: String(data.title || 'Practice Assessment').slice(0, 200), questions, markScheme, totalMarks: questions.reduce((sum, q) => sum + q.marks, 0) };
}
export function normalizeAnswers(rawAnswers, questions) {
    if (!rawAnswers || typeof rawAnswers !== 'object') throw new ExamValidationError('Provide student answers.');
    if (Array.isArray(rawAnswers) && rawAnswers.some(answer => !answer || typeof answer !== 'object' || answer.questionId == null)) throw new ExamValidationError('Every answer needs its question identifier and answer text.');
    const entries = Array.isArray(rawAnswers) ? rawAnswers.map(a => [String(a.questionId), a.answer]) : Object.entries(rawAnswers);
    if (new Set(entries.map(([id]) => id)).size !== entries.length) throw new ExamValidationError('Provide one answer per question identifier.');
    if (entries.length > 150 || entries.some(([, answer]) => typeof answer !== 'string' || answer.length > 15_000)) throw new ExamValidationError('Student answers must be text, up to 15,000 characters per answer.');
    const answers = Object.create(null);
    for (const [id, answer] of entries) answers[id] = answer;
    const answerIds = questions.flatMap((q, index) => { const id = String(q.id ?? index + 1); return [id, ...(q.parts || []).map(part => `${id}_${part.label}`)]; });
    const allowed = new Set(answerIds);
    if (allowed.size !== answerIds.length) throw new ExamValidationError('Question and part answer identifiers overlap. Use distinct question IDs and part labels.');
    if (entries.some(([id]) => !allowed.has(id))) throw new ExamValidationError('An answer refers to a question or part that is not in this assessment.');
    return questions.map((q, index) => {
        const id = String(q.id ?? index + 1);
        const whole = String(answers[id] || '').trim();
        const parts = (q.parts || []).map(p => `${p.label}: ${String(answers[`${id}_${p.label}`] || '').trim() || '[No answer]'}`).join('\n');
        const hasAnswer = !!whole || (q.parts || []).some(p => String(answers[`${id}_${p.label}`] || '').trim());
        return { questionId: q.id ?? index + 1, answer: [whole, parts].filter(Boolean).join('\n') || '[No answer]', hasAnswer: !!hasAnswer };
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
        if (result.questionId == null || !id.trim() || id.length > 80 || ids.has(id) || (questions && !question) || !Number.isInteger(available) || available <= 0 || available > 1000 || (question && result.marksAvailable != null && Number(result.marksAvailable) !== available) || !Number.isInteger(awarded) || awarded < 0 || awarded > available || typeof result.feedback !== 'string' || !result.feedback.trim() || result.feedback.length > 12000) throw new ExamValidationError('AI returned inconsistent marks. No score was saved.', 502);
        if (question?.type === 'mcq' && awarded !== 0 && awarded !== available) throw new ExamValidationError('AI returned invalid multiple-choice marks. No score was saved.', 502);
        ids.add(id);
        let criteriaResults;
        if (result.criteriaResults != null) {
            if (!Array.isArray(result.criteriaResults) || !result.criteriaResults.length || result.criteriaResults.length > 100) throw new ExamValidationError('AI returned incomplete criterion feedback. No score was saved.', 502);
            criteriaResults = result.criteriaResults.map(row => {
                if (!row || typeof row.criterionId !== 'string' || !row.criterionId.trim() || row.criterionId.length > 80 || !Number.isInteger(row.marksAwarded) || row.marksAwarded < 0 || !Number.isInteger(row.marksAvailable) || row.marksAvailable < 1 || row.marksAwarded > row.marksAvailable || typeof row.evidence !== 'string' || row.evidence.length > 1000 || typeof row.feedback !== 'string' || !row.feedback.trim() || row.feedback.length > 4000) throw new ExamValidationError('AI returned inconsistent criterion marks. No score was saved.', 502);
                return { criterionId: row.criterionId, marksAwarded: row.marksAwarded, marksAvailable: row.marksAvailable, evidence: row.evidence, feedback: row.feedback, ...(typeof row.description === 'string' ? { description: row.description.slice(0, 2000) } : {}), ...(typeof row.partLabel === 'string' ? { partLabel: row.partLabel.slice(0, 80) } : {}) };
            });
            if (new Set(criteriaResults.map(row => row.criterionId)).size !== criteriaResults.length || criteriaResults.reduce((sum, row) => sum + row.marksAwarded, 0) !== awarded || criteriaResults.reduce((sum, row) => sum + row.marksAvailable, 0) !== available) throw new ExamValidationError('AI criterion totals do not match the question. No score was saved.', 502);
        }
        if (result.evidence != null && (typeof result.evidence !== 'string' || result.evidence.length > 1000)) throw new ExamValidationError('AI returned invalid student-work evidence. No score was saved.', 502);
        return { questionId: question?.id ?? result.questionId ?? index + 1, marksAwarded: awarded, marksAvailable: available, feedback: String(result.feedback), status: awarded === available ? 'correct' : awarded === 0 ? 'incorrect' : 'partial', ...(criteriaResults ? { criteriaResults } : {}), ...(result.evidence != null ? { evidence: result.evidence } : {}), ...(['objective', 'unanswered', 'ai'].includes(result.gradingMethod) ? { gradingMethod: result.gradingMethod } : {}) };
    });
    const totalAvailable = results.reduce((sum, r) => sum + r.marksAvailable, 0);
    if (totalMarks !== null && totalAvailable !== Number(totalMarks)) throw new ExamValidationError('AI mark allocations do not match the paper total. No score was saved.', 502);
    const totalAwarded = results.reduce((sum, r) => sum + r.marksAwarded, 0);
    let transcriptions;
    if (data.transcriptions != null) {
        if (!Array.isArray(data.transcriptions) || data.transcriptions.length > 150) throw new ExamValidationError('Document readback metadata is invalid.', 502);
        let textLength = 0;
        transcriptions = data.transcriptions.map(row => {
            if (!row || typeof row.questionId !== 'string' || row.questionId.length > 80 || typeof row.partLabel !== 'string' || row.partLabel.length > 80 || typeof row.text !== 'string' || row.text.length > (row.questionId === 'paper' && !row.partLabel ? 40000 : 15000) || !['clear', 'uncertain', 'unreadable', 'blank'].includes(row.status) || !Array.isArray(row.sourceFiles) || row.sourceFiles.length > MAX_EXAM_FILES || row.sourceFiles.some(index => !Number.isInteger(index) || index < 1 || index > MAX_EXAM_FILES) || typeof row.note !== 'string' || row.note.length > 500) throw new ExamValidationError('Document readback metadata is invalid.', 502);
            textLength += row.text.length;
            const pages = row.sourcePages ?? [];
            if (textLength > 80000 || !Array.isArray(pages) || pages.length > 20 || pages.some(ref => !ref || !row.sourceFiles.includes(ref.fileIndex) || ref.page !== null && (!Number.isInteger(ref.page) || ref.page < 1 || ref.page > 1000))) throw new ExamValidationError('Document readback metadata is invalid.', 502);
            return { questionId: row.questionId, partLabel: row.partLabel, text: row.text, status: row.status, sourceFiles: [...row.sourceFiles], sourcePages: pages.map(ref => ({ fileIndex: ref.fileIndex, page: ref.page })), note: row.note };
        });
    }
    const evidenceSource = ['provisional-transcription', 'teacher-confirmed-transcription'].includes(data.evidenceSource) ? data.evidenceSource : null;
    return { results, totalAwarded, totalAvailable, percentage: Math.round(totalAwarded / totalAvailable * 1000) / 10, grade: null, overallFeedback: String(data.overallFeedback || 'Review each question with your teacher.'), reviewRequired: true, ...(transcriptions ? { transcriptions } : {}), ...(evidenceSource ? { evidenceSource } : {}) };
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
