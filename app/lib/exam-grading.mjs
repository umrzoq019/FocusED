import { ExamValidationError, normalizeAnswers, normalizeGrade } from './exam-validation.mjs';
import { gradeObjectiveAnswers } from './objective-grading.mjs';
import { findUnsignedBinaryKeyMismatch } from './exam-binary-check.mjs';
export { transcriptionSlots, transcriptionOutputSchema, normalizePaperTranscription, mergeTranscribedAnswers, transcriptionSourceConflicts, transcriptionReviewResponse, readGradingRequest } from './exam-transcription.mjs';

const sameId = (a, b) => String(a) === String(b);
const compact = value => String(value || '').replace(/\s+/g, ' ').trim();
const criterionFeedback = (criteria, awarded, feedback, evidence = '') => criteria?.map(row => ({ criterionId: row.id, description: row.description, partLabel: row.partLabel, marksAwarded: awarded ? row.marks : 0, marksAvailable: row.marks, evidence: evidence.slice(0, 1000), feedback }));

// Resolve only evidence that can be checked without a model. Attachments may
// contain additional work, so their presence deliberately disables blank/key
// shortcuts rather than treating an empty text field as an empty submission.
export function planStructuredGrading({ questions, markScheme, studentAnswers = {}, hasAttachments = false }) {
    const binaryMismatch = findUnsignedBinaryKeyMismatch(questions, markScheme);
    if (binaryMismatch) throw new ExamValidationError(`Question ${binaryMismatch.questionId}${binaryMismatch.partLabel ? ` part ${binaryMismatch.partLabel}` : ''} has an incorrect unsigned binary conversion in its marking scheme. Ask the teacher to review it before grading.`, 422);
    const answers = normalizeAnswers(studentAnswers, questions);
    const typedAnswers = Object.create(null);
    for (const [id, answer] of (Array.isArray(studentAnswers) ? studentAnswers.map(row => [String(row.questionId), row.answer]) : Object.entries(studentAnswers))) typedAnswers[id] = answer;
    const fixedResults = [], pendingQuestions = [], pendingScheme = [];
    for (let index = 0; index < questions.length; index++) {
        const question = questions[index], answer = answers[index], scheme = markScheme.find(row => sameId(row.questionId, question.id));
        let fixed = null;
        if (!hasAttachments && !answer.hasAnswer) {
            const feedback = 'No typed answer was supplied for this question. No marks were awarded.';
            fixed = { questionId: question.id, marksAwarded: 0, marksAvailable: Number(question.marks), feedback, gradingMethod: 'unanswered', ...(scheme.criteria ? { criteriaResults: criterionFeedback(scheme.criteria, false, feedback) } : {}) };
        } else if (!hasAttachments) {
            const objective = gradeObjectiveAnswers({ questions: [question], markScheme: [scheme], studentAnswers: { [question.id]: answer.answer } });
            if (objective) {
                fixed = { ...objective.results[0], gradingMethod: 'objective', ...(scheme.criteria ? { criteriaResults: criterionFeedback(scheme.criteria, objective.totalAwarded > 0, objective.results[0].feedback, answer.answer) } : {}) };
            }
        }
        if (fixed) fixedResults.push(fixed);
        else { pendingQuestions.push(question); pendingScheme.push(scheme); }
    }
    return { questions, markScheme, answers, typedAnswers, hasAttachments, fixedResults, pendingQuestions, pendingScheme, pendingTotal: pendingQuestions.reduce((sum, question) => sum + Number(question.marks), 0) };
}

export function normalizePlannedGrade(data, plan) {
    let aiResults = [];
    if (plan.pendingQuestions.length) {
        aiResults = normalizeGrade(data, plan.pendingQuestions, plan.pendingTotal).results.map(result => {
            const scheme = plan.pendingScheme.find(row => sameId(row.questionId, result.questionId));
            if (!scheme.criteria) {
                const evidence = compact(result.evidence);
                const sources = [plan.typedAnswers[String(result.questionId)], ...(plan.questions.find(question => sameId(question.id, result.questionId))?.parts || []).map(part => plan.typedAnswers[`${result.questionId}_${part.label}`])].map(compact);
                if (result.marksAwarded > 0 && (!evidence || !sources.some(answer => answer.includes(evidence)))) throw new ExamValidationError('AI awarded marks without quoting the supplied student answer. No score was saved.', 502);
                return { ...result, gradingMethod: 'ai' };
            }
            if (!result.criteriaResults || result.criteriaResults.length !== scheme.criteria.length) throw new ExamValidationError('AI did not check every marking criterion. No score was saved.', 502);
            const criteriaResults = scheme.criteria.map(criterion => {
                const row = result.criteriaResults.find(item => item.criterionId === criterion.id);
                if (!row || row.marksAvailable !== criterion.marks) throw new ExamValidationError('AI criterion allocations do not match the supplied rubric. No score was saved.', 502);
                if (row.marksAwarded > 0 && criterion.requires?.some(id => !result.criteriaResults.some(point => point.criterionId === id && point.marksAwarded === point.marksAvailable))) {
                    throw new ExamValidationError('AI awarded a dependent point without the required marking point. No score was saved.', 502);
                }
                const whole = compact(plan.typedAnswers[String(result.questionId)]);
                const part = criterion.partLabel ? compact(plan.typedAnswers[`${result.questionId}_${criterion.partLabel}`]) : '';
                const evidence = compact(row.evidence);
                const sources = criterion.partLabel ? [whole, part] : [whole];
                if (row.marksAwarded > 0 && (!evidence || !sources.some(answer => answer.includes(evidence)))) throw new ExamValidationError('AI awarded a rubric mark without supporting student evidence. No score was saved.', 502);
                return { ...row, description: criterion.description, partLabel: criterion.partLabel };
            });
            return { ...result, criteriaResults, gradingMethod: 'ai' };
        });
    }
    const combined = [...plan.fixedResults, ...aiResults];
    const results = plan.questions.map(question => combined.find(row => sameId(row.questionId, question.id)));
    return { ...normalizeGrade({ results, overallFeedback: plan.pendingQuestions.length ? data.overallFeedback : 'Answers were checked against the supplied answer key. Unanswered questions received zero; review the feedback with your teacher.' }, plan.questions, plan.questions.reduce((sum, question) => sum + Number(question.marks), 0)), gradingMethod: plan.pendingQuestions.length ? 'ai' : 'objective' };
}

export function normalizeUnstructuredGrade(data, totalMarks, paperText) {
    // Extraction provenance is attached only by the authenticated route. A
    // provider's marking draft cannot claim teacher confirmation or add work.
    const grade = normalizeGrade({ results: data?.results, overallFeedback: data?.overallFeedback }, null, Number(totalMarks)), source = compact(paperText);
    for (const result of grade.results) {
        const evidence = compact(result.evidence);
        if (result.marksAwarded > 0 && (!evidence || !source.includes(evidence))) throw new ExamValidationError('AI awarded marks without an exact excerpt of the supplied student work. No score was saved.', 502);
    }
    return { ...grade, gradingMethod: 'ai' };
}

export function gradingOutputSchema(questions = null) {
    const marks = { type: 'integer', minimum: 0, maximum: 1000 };
    return { type: 'object', properties: {
        error: { type: 'string', description: 'Explain missing or unreadable evidence instead of inventing a score.' },
        results: { type: 'array', minItems: questions?.length || 1, maxItems: questions?.length || 150, items: { type: 'object', required: ['questionId', 'marksAwarded', 'marksAvailable', 'feedback'], properties: {
            questionId: { type: questions?.every(question => Number.isInteger(question.id)) ? 'integer' : 'string' }, marksAwarded: marks, marksAvailable: { type: 'integer', minimum: 1, maximum: 1000 }, feedback: { type: 'string' }, evidence: { type: 'string', maxLength: 1000, description: 'Exact student-work excerpt for a question without separate marking criteria; empty when no marks are earned.' },
            criteriaResults: { type: 'array', maxItems: 100, items: { type: 'object', required: ['criterionId', 'marksAwarded', 'marksAvailable', 'evidence', 'feedback'], properties: { criterionId: { type: 'string' }, marksAwarded: marks, marksAvailable: { type: 'integer', minimum: 1, maximum: 100 }, evidence: { type: 'string', description: 'Short exact excerpt of student work supporting the awarded mark; empty if none.' }, feedback: { type: 'string' } } } },
        } } },
        overallFeedback: { type: 'string' },
    } };
}
