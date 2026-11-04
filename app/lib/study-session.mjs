// Resume a location, never a grade or a claim that a lesson is completed.
export function lessonResumeKey(actor, unitId) {
    if (typeof actor !== 'string' || !actor || actor === 'guest' || actor.length > 300 || typeof unitId !== 'string' || !unitId || unitId.length > 300) return null;
    return `focused_lesson_v1:${encodeURIComponent(actor)}:${encodeURIComponent(unitId)}`;
}

export function restoredLessonId(raw, availableIds = []) {
    if (typeof raw !== 'string' || raw.length > 4096) return null;
    try {
        const saved = JSON.parse(raw);
        return saved?.version === 1 && typeof saved.lessonId === 'string' && availableIds.includes(saved.lessonId) ? saved.lessonId : null;
    } catch { return null; }
}

export function practiceReviewSummary(questions = [], entries = {}) {
    const result = { total: questions.length, drafted: 0, understood: 0, revisit: 0, reviewed: 0, unreviewed: 0 };
    for (const question of questions) {
        const entry = entries[question.id];
        if (typeof entry?.draft === 'string' && entry.draft.trim()) result.drafted++;
        if (entry?.revealed === true && entry.review === 'understood') result.understood++;
        if (entry?.revealed === true && entry.review === 'revisit') result.revisit++;
    }
    result.reviewed = result.understood + result.revisit;
    result.unreviewed = result.total - result.reviewed;
    return result;
}
