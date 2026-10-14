export function examOutputSchema(count, questionType = 'mixed') {
    // Gemini's responseSchema uses string-only enums; numeric IDs are checked
    // against the requested sequence by the prompt and local validation.
    const id = { type: 'integer', description: `Unique sequential question number from 1 to ${count}.` };
    const marks = { type: 'integer', minimum: 1, maximum: 100 };
    return { type: 'object', required: ['title', 'questions', 'markScheme'], properties: {
        title: { type: 'string' },
        questions: { type: 'array', minItems: count, maxItems: count, items: { type: 'object', required: ['id', 'type', 'text', 'marks', 'topic'], properties: {
            id, type: { type: 'string', enum: questionType === 'mixed' ? ['mcq', 'short', 'structured', 'essay'] : [questionType] },
            text: { type: 'string' }, marks, topic: { type: 'string' },
            parts: { type: 'array', items: { type: 'object', required: ['label', 'text', 'marks'], properties: { label: { type: 'string' }, text: { type: 'string' }, marks } } },
            options: { type: 'array', items: { type: 'string' } },
        } } },
        markScheme: { type: 'array', minItems: count, maxItems: count, items: { type: 'object', required: ['questionId', 'answers', 'markAllocation', 'totalMarks'], properties: {
            questionId: id, answers: { type: 'string' }, markAllocation: { type: 'string' }, totalMarks: marks,
        } } },
    } };
}
