import { normalizeAnswers, normalizeGrade } from './exam-validation.mjs';

const clean = value => String(value ?? '').trim().replace(/\s+/g, ' ');

function choicesFor(question) {
    if (!Array.isArray(question.options) || question.options.length < 2 || question.options.length > 5 || question.options.some(option => typeof option !== 'string' || !option.trim())) return null;
    const choices = question.options.map((option, index) => {
        const full = clean(option), labeled = /^([A-E])[).:\]]\s*(.+)$/i.exec(full);
        return { full, label: labeled ? labeled[1].toUpperCase() : String.fromCharCode(65 + index), text: labeled ? labeled[2] : full };
    });
    if (new Set(choices.map(choice => choice.label)).size !== choices.length || new Set(choices.map(choice => choice.text)).size !== choices.length) return null;
    return choices;
}

function resolveChoice(value, choices) {
    const answer = clean(value);
    const label = /^(?:option\s+)?([A-E])[).:\]]?$/i.exec(answer)?.[1]?.toUpperCase();
    const matches = choices.filter(choice => choice.full === answer || choice.text === answer || (label && choice.label === label));
    return matches.length === 1 ? matches[0] : null;
}

// Only complete MCQ papers with a single explicit answer key are eligible.
// Prose rubrics, scans, mixed papers and ambiguous keys go to AI/teacher review.
export function gradeObjectiveAnswers({ questions, markScheme, studentAnswers }) {
    if (!Array.isArray(questions) || !questions.length || questions.some(question => question.type !== 'mcq' || question.parts?.length) || !Array.isArray(markScheme)) return null;
    const ids = questions.map((question, index) => String(question.id ?? index + 1));
    if (new Set(ids).size !== ids.length) return null;
    const resolved = questions.map((question, index) => {
        const schemes = markScheme.filter(scheme => String(scheme.questionId) === ids[index]);
        const choices = choicesFor(question);
        if (schemes.length !== 1 || !choices || (schemes[0].totalMarks != null && Number(schemes[0].totalMarks) !== Number(question.marks))) return null;
        const correct = resolveChoice(schemes[0].answers, choices);
        return correct ? { choices, correct } : null;
    });
    if (resolved.some(item => !item)) return null;
    const answers = normalizeAnswers(studentAnswers, questions);
    const results = questions.map((question, index) => {
        const { choices, correct } = resolved[index];
        const selected = resolveChoice(answers[index].answer, choices);
        const isCorrect = selected?.label === correct.label;
        return { questionId: question.id ?? index + 1, marksAwarded: isCorrect ? Number(question.marks) : 0, marksAvailable: Number(question.marks),
            feedback: isCorrect ? 'Your selected option matches the mark scheme.' : `Your answer does not match the mark scheme. The correct option is ${correct.full}.` };
    });
    const total = questions.reduce((sum, question) => sum + Number(question.marks), 0);
    return { ...normalizeGrade({ results, overallFeedback: 'Multiple-choice answers were checked against the supplied answer key. Review missed questions with your teacher.' }, questions, total), gradingMethod: 'objective' };
}
