// Keep the revision tied to question order and content so edited answers cannot
// inherit obsolete self-review flags from an earlier version of a unit.
export function bankRevision(questions) {
    const source = JSON.stringify(questions.map(question => [question.id, question.question, question.answer]));
    let hash = 2166136261;
    for (let i = 0; i < source.length; i++) hash = Math.imul(hash ^ source.charCodeAt(i), 16777619);
    return (hash >>> 0).toString(36);
}
