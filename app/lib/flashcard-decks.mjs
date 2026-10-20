export function flashcardDecks(courses = [], enrollments = [], units = [], links = []) {
    const courseById = new Map(courses.map(course => [course.id, course]));
    const enrolledIds = new Set(enrollments.map(row => row.courseId));
    const subjectCourses = new Map();
    const courseSubjects = new Map();
    for (const link of links) {
        if (!enrolledIds.has(link.courseId) || !courseById.has(link.courseId)) continue;
        if (!subjectCourses.has(link.subjectId)) subjectCourses.set(link.subjectId, link.courseId);
        if (!courseSubjects.has(link.courseId)) courseSubjects.set(link.courseId, new Set());
        courseSubjects.get(link.courseId).add(link.subjectId);
    }
    return { courseById, subjectCourses, courseSubjects, unitById: new Map(units.map(unit => [unit.id, unit])) };
}

export function availableFlashcards(cards, actor, decks) {
    return cards.filter(card => {
        if (card.userId) return card.userId === actor?.id;
        if (actor?.role === 'admin') return true;
        const unit = decks.unitById.get(card.unitId);
        if (card.unitId && !unit) return false;
        const subjectId = card.subjectId || unit?.subjectId;
        if (!subjectId || card.subjectId && unit && card.subjectId !== unit.subjectId) return false;
        return decks.subjectCourses.has(subjectId);
    });
}

export function filterFlashcards(cards, decks, courseId, unitId) {
    if (!courseId) return [];
    return cards.filter(card => {
        if (courseId === 'personal') return Boolean(card.userId);
        if (card.userId) return false;
        if (courseId && !decks.courseSubjects.get(courseId)?.has(card.subjectId || decks.unitById.get(card.unitId)?.subjectId)) return false;
        if (unitId === 'general') return !card.unitId;
        return !unitId || card.unitId === unitId;
    }).sort((a, b) => Number(decks.unitById.get(a.unitId)?.ord || 0) - Number(decks.unitById.get(b.unitId)?.ord || 0) ||
        Number(a.ord || 0) - Number(b.ord || 0) || String(a.id).localeCompare(String(b.id)));
}

/** The library is a course -> ordered topic -> card hierarchy, never a mixed queue. */
export function flashcardLibrary(cards, decks, ratings = []) {
    const statuses = new Map(ratings.map(row => [row.flashcardId, row.status]));
    const summary = items => ({ count: items.length, due: items.filter(card => statuses.get(card.id) !== 'mastered').length });
    return [...decks.courseSubjects.keys()].map(courseId => {
        const selected = filterFlashcards(cards, decks, courseId, '');
        const topics = [...decks.unitById.values()].filter(unit => decks.courseSubjects.get(courseId).has(unit.subjectId))
            .sort((a, b) => Number(a.ord || 0) - Number(b.ord || 0) || String(a.id).localeCompare(String(b.id)))
            .map(unit => ({ ...unit, ...summary(selected.filter(card => card.unitId === unit.id)) }));
        const general = selected.filter(card => !card.unitId);
        if (general.length) topics.push({ id: 'general', name: '', ...summary(general) });
        return { course: decks.courseById.get(courseId), courseId, topics, ...summary(selected) };
    }).sort((a, b) => String(a.course?.title || a.course?.name || '').localeCompare(String(b.course?.title || b.course?.name || '')));
}

export function cardCourseId(card, decks) {
    return decks.subjectCourses.get(card.subjectId || decks.unitById.get(card.unitId)?.subjectId) || '';
}
