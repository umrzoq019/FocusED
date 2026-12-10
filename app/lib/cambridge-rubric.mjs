import { ExamValidationError, normalizeExam } from './exam-validation.mjs';

const questionLabel = /^(?:Q\s*)?\d{1,2}(?:\([a-z0-9]{1,6}\)){0,3}$/i;
const pointCode = /^[MAB]([1-9]\d?)(?:\.[1-9]\d?)?$/;

export function parseCambridgeRubric(text) {
    if (typeof text !== 'string' || !text.trim() || text.length > 20000) {
        throw new ExamValidationError('Enter up to 20,000 characters of marking points.');
    }
    const groups = new Map();
    for (const [index, line] of text.split(/\r?\n/).entries()) {
        if (!line.trim()) continue;
        const [label, rawCode, description, prerequisite = '', ...extra] = line.split('|').map(value => value.trim());
        const code = (rawCode || '').toUpperCase();
        const point = pointCode.exec(code);
        const error = message => new ExamValidationError('Line ' + (index + 1) + '. ' + message);
        if (!questionLabel.test(label) || !point || !description || description.length > 1600 || extra.length) {
            throw error('Use question part | M1, A1 or B1 | marking requirement | optional prerequisite.');
        }
        const id = label.replace(/^Q\s*/i, '').toLowerCase();
        if (!groups.has(id)) groups.set(id, []);
        const criteria = groups.get(id);
        if (criteria.some(row => row.id === code)) throw error('Use a unique code in this part, such as M1.2 for a second M1 point.');
        const requires = prerequisite ? prerequisite.split(',').map(value => value.trim().toUpperCase()) : [];
        if (requires.some(value => !criteria.some(row => row.id === value))) throw error('A prerequisite must be an earlier point in the same question part.');
        criteria.push({ id: code, description: code + ' · ' + description, partLabel: '', marks: Number(point[1]), ...(requires.length ? { requires } : {}) });
    }

    const questions = [], markScheme = [];
    for (const [id, criteria] of groups) {
        const marks = criteria.reduce((sum, point) => sum + point.marks, 0);
        const instructions = criteria.map(point => point.description).join('\n');
        questions.push({ id, type: 'short', text: 'Enter the student’s working for this part.', marks });
        markScheme.push({ questionId: id, answers: instructions, markAllocation: instructions, totalMarks: marks, criteria });
    }
    const validated = normalizeExam({ questions, markScheme }, { requireCriteria: true });
    return {
        title: 'Cambridge marking points', curriculum: 'Cambridge', rubricMode: 'cambridge',
        questions: validated.questions.map((question, index) => ({ ...question, id: questions[index].id })),
        markScheme: validated.markScheme.map((scheme, index) => ({ ...scheme, questionId: questions[index].id })),
        totalMarks: validated.totalMarks,
    };
}
