export function examOutputSchema(count, questionType = 'mixed', scope = null) {
    // Gemini's responseSchema uses string-only enums; numeric IDs are checked
    // against the requested sequence by the prompt and local validation.
    const id = { type: 'integer', description: `Unique sequential question number from 1 to ${count}.` };
    const marks = { type: 'integer', minimum: 1, maximum: 100 };
    // Google's installed adapter preserves anyOf, enums and null types, but
    // drops maxItems. Null fields prevent substantive incompatible arrays even
    // after that conversion; an empty-array maxItems: 0 would not do so.
    const question = type => ({ type: 'object', additionalProperties: false, required: ['id', 'type', 'text', 'marks', 'topic', 'subtopic', 'skill', 'parts', 'options', ...(scope ? ['sourceChapterId', 'sourceLessonId', 'sourceQuote'] : [])], properties: {
            id, type: { type: 'string', enum: [type] },
            text: { type: 'string' }, marks, topic: { type: 'string' },
            subtopic: { type: 'string', description: 'A specific subtopic inside the topic, 1–6 words.' },
            skill: { type: 'string', enum: ['knowledge', 'application', 'reasoning'], description: 'knowledge: recall or understanding; application: using it in a new situation; reasoning: multi-step analysis or evaluation.' },
            parts: type === 'structured' ? { type: 'array', minItems: 1, maxItems: 20, items: { type: 'object', additionalProperties: false, required: ['label', 'text', 'marks'], properties: { label: { type: 'string' }, text: { type: 'string' }, marks } } } : { type: 'null', description: 'Must be null: only structured questions have parts.' },
            options: type === 'mcq' ? { type: 'array', minItems: 2, maxItems: 5, items: { type: 'string' } } : { type: 'null', description: 'Must be null: only MCQs have answer options.' },
            ...(scope ? { sourceChapterId: { type: 'string', enum: scope.chapters.map(row => row.id) }, sourceLessonId: { type: 'string', enum: scope.lessons.map(row => row.id) }, sourceQuote: { type: 'string', description: 'An exact 24–350 character supporting excerpt from this source lesson, copied without changing its words.' } } : {}),
        } });
    return { type: 'object', additionalProperties: false, required: ['title', 'questions', 'markScheme'], properties: {
        title: { type: 'string' },
        questions: { type: 'array', minItems: count, maxItems: count, items: questionType === 'mixed' ? { anyOf: ['mcq', 'short', 'structured', 'essay'].map(question) } : question(questionType) },
        markScheme: { type: 'array', minItems: count, maxItems: count, items: { type: 'object', additionalProperties: false, required: ['questionId', 'answers', 'markAllocation', 'totalMarks', 'criteria'], properties: {
            questionId: id, answers: { type: 'string' }, markAllocation: { type: 'string' }, totalMarks: marks,
            criteria: { type: 'array', minItems: 1, maxItems: 100, items: { type: 'object', additionalProperties: false, required: ['id', 'description', 'marks', 'partLabel'], properties: {
                id: { type: 'string', description: 'Unique criterion ID within this question, such as m1.' }, description: { type: 'string', description: 'An explicit observable marking point, including accepted alternatives where useful.' }, marks,
                partLabel: { type: 'string', description: 'Exact structured part label, such as (a); use an empty string for a question without parts.' },
            } } },
        } } },
    } };
}
