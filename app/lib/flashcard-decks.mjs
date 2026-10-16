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
        const subjectId = card.subjectId || unit?.subjectId;
        if (!subjectId || card.subjectId && unit && card.subjectId !== unit.subjectId) return false;
        return decks.subjectCourses.has(subjectId);
    });
}

export function filterFlashcards(cards, decks, courseId, unitId) {
    return cards.filter(card => {
        if (courseId === 'personal') return Boolean(card.userId);
        if (courseId && !decks.courseSubjects.get(courseId)?.has(card.subjectId || decks.unitById.get(card.unitId)?.subjectId)) return false;
        return !unitId || card.unitId === unitId;
    });
}

export function cardCourseId(card, decks) {
    return decks.subjectCourses.get(card.subjectId || decks.unitById.get(card.unitId)?.subjectId) || '';
}
