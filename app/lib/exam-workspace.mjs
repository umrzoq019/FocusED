import { normalizeExam, validateAttachments } from './exam-validation.mjs';
import { gradeObjectiveAnswers } from './objective-grading.mjs';

export function blankExamQuestion(index = 0) {
    return { id: index + 1, type: 'short', text: '', marks: 1, topic: '', parts: null, options: null };
}

export function validateDraftExam(exam) {
    if (!String(exam?.title || '').trim()) throw new Error('Add an assessment title.');
    if (String(exam.title).length > 200) throw new Error('Keep the title within 200 characters.');
    try {
        const checked = normalizeExam(exam);
        const requested = exam.metadata?.requestedTotalMarks;
        if (requested != null && (!Number.isInteger(Number(requested)) || Number(requested) < 1 || Number(requested) > 3000 || checked.totalMarks !== Number(requested))) throw new Error(`Allocate exactly ${requested} marks before saving. Your questions currently total ${checked.totalMarks}.`);
        for (const scheme of checked.markScheme) {
            if (!scheme.markAllocation.trim()) throw new Error(`Question ${scheme.questionId}: explain how each mark is awarded.`);
            const question = checked.questions.find(q => q.id === scheme.questionId);
            if (question.type === 'structured' && !question.parts?.length) throw new Error(`Question ${question.id}: add at least one structured part.`);
            if (question.type === 'mcq' && !gradeObjectiveAnswers({ questions: [question], markScheme: [scheme], studentAnswers: {} })) throw new Error(`Question ${question.id}: give distinct options and exactly one explicit correct option in the answer key.`);
        }
        return { ...exam, ...checked };
    } catch (error) {
        if (error.status) throw new Error(error.message.replace(/^AI /, 'The assessment ').replace(/ Please try again\./g, ' Check the question and its mark scheme.'));
        throw error;
    }
}

export function validateCombinedExamFiles(...groups) {
    return validateAttachments(groups.flat());
}

export function paperText(exam, includeAnswers = false) {
    const lines = [exam.title, [exam.curriculum, exam.subject].filter(Boolean).join(' · '), `${exam.questions.length} questions · ${exam.totalMarks} marks`, includeAnswers ? 'MARK SCHEME — keep separate from the student paper.' : 'STUDENT PAPER — answer every question. Show working where appropriate.', ''];
    for (const question of exam.questions) {
        lines.push(`${question.id}. ${question.text} [${question.marks} marks]`);
        for (const part of question.parts || []) lines.push(`  ${part.label} ${part.text} [${part.marks}]`);
        for (const option of question.options || []) lines.push(`  ${option}`);
        if (includeAnswers) {
            const scheme = exam.markScheme.find(item => String(item.questionId) === String(question.id));
            lines.push(`Answer: ${scheme?.answers || ''}`, `Mark allocation: ${scheme?.markAllocation || ''}`);
            for (const criterion of scheme?.criteria || []) lines.push(`  ${criterion.partLabel ? `${criterion.partLabel} ` : ''}${criterion.description} [${criterion.marks} marks]`);
        }
        lines.push('');
    }
    return lines.join('\n');
}
