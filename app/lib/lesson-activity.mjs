/** Validate explicitly authored lesson activities; never infer an answer from prose. */
export function parseLessonActivity(source) {
    if (typeof source !== 'string' || source.length > 12000) return null;
    let value;
    try { value = JSON.parse(source); } catch { return null; }
    if (!value || typeof value !== 'object' || Array.isArray(value) || value.type !== 'mcq') return null;
    const validText = (text, max) => typeof text === 'string' && Boolean(text.trim()) && text.length <= max;
    if (!validText(value.question, 1200) || !validText(value.explanation, 3000)) return null;
    if (value.title !== undefined && !validText(value.title, 160)) return null;
    if (!Array.isArray(value.options) || value.options.length < 2 || value.options.length > 5 || !value.options.every(option => validText(option, 600))) return null;
    if (new Set(value.options.map(option => option.trim().toLocaleLowerCase())).size !== value.options.length) return null;
    if (!Number.isInteger(value.correctIndex) || value.correctIndex < 0 || value.correctIndex >= value.options.length) return null;
    return { type:'mcq', title:value.title?.trim() || '', question:value.question.trim(), options:value.options.map(option => option.trim()), correctIndex:value.correctIndex, explanation:value.explanation.trim() };
}
