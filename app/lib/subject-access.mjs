// What a learner can open in an exam-preparation subject.
// Free accounts study a limited number of subjects in full: the ones in My courses. Every other subject is
// open for its first unit and previewed in the rest, so the free course limit means something while each
// subject can still be tried before it is added. Premium accounts, teachers and admins open everything.
export const PREVIEW_LESSONS = 1;
export const PREVIEW_QUESTIONS = 3;

export function subjectAccess({ user, enrolled = false, hasCourse = true, unitIndex = 0 }) {
    if (user && (user.isPremium || user.role === 'admin' || user.role === 'teacher')) return { full: true, reason: 'plan' };
    if (enrolled) return { full: true, reason: 'enrolled' };
    if (!hasCourse) return { full: true, reason: 'open' };
    if (unitIndex <= 0) return { full: true, reason: 'first-unit' };
    return { full: false, reason: user ? 'not-enrolled' : 'guest' };
}

/** The part of a unit a preview shows. Full access returns the lists unchanged. */
export function previewUnit(access, { materials = [], questions = [] }) {
    if (access.full) return { materials, questions, hiddenMaterials: 0, hiddenQuestions: 0 };
    const shownMaterials = materials.slice(0, PREVIEW_LESSONS), shownQuestions = questions.slice(0, PREVIEW_QUESTIONS);
    return { materials: shownMaterials, questions: shownQuestions, hiddenMaterials: materials.length - shownMaterials.length, hiddenQuestions: questions.length - shownQuestions.length };
}
