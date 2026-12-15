// Server-side grading for practice XP. The browser sends every question of a
// submitted practice test, answered or not; the server grades each one against
// the content catalog. Only the first submission of a question is ever stored,
// and a blank counts as an attempt, because explanations open after submission.
import { mockExams } from '../../content/mock-exams.mjs';
import { mockAnswerCorrect, normalizeMockAnswer } from './mock-exam.mjs';

export const MAX_PRACTICE_ANSWERS = 120;
const ID = /^[A-Za-z0-9_.:-]{1,160}$/;

let catalog = null;
export function practiceQuestion(id) {
    catalog ||= new Map(mockExams.flatMap(exam => exam.questions.map(question => [question.id, question])));
    return catalog.get(id) || null;
}

export class PracticeXpError extends Error { constructor(message) { super(message); this.status = 400; } }

/** { questionId: answer } → [{ question_id, correct }] for gradable catalog questions. Unknown ids are skipped. */
export function gradePracticeAnswers(raw, find = practiceQuestion) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new PracticeXpError('Send the answers of one practice test.');
    const entries = Object.entries(raw);
    if (!entries.length || entries.length > MAX_PRACTICE_ANSWERS) throw new PracticeXpError(`Send between 1 and ${MAX_PRACTICE_ANSWERS} answers.`);
    const rows = [];
    for (const [id, value] of entries) {
        if (!ID.test(id) || (value !== null && value !== undefined && typeof value !== 'string') || String(value ?? '').length > 1000) throw new PracticeXpError('An answer could not be read.');
        const question = find(id);
        if (!question || question.type === 'written') continue;
        rows.push({ question_id: id, correct: Boolean(normalizeMockAnswer(value ?? '')) && mockAnswerCorrect(question, value) === true });
    }
    return rows;
}
