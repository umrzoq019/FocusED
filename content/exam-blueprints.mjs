// What each exam looks like: its sections and how much each unit counts. Taken from the published
// College Board specifications (Digital SAT specifications; AP Course and Exam Descriptions). Unit
// weights are the published ranges for the multiple-choice section, so they do not add up to 100%.
// `weights` follows the subject's unit order; it is left out where FocusED groups units differently.

export const BLUEPRINTS_REVIEWED = '2026-12-14';

const SAT_ADAPTIVE = 'Adaptive by module: how you do in module 1 sets the difficulty of module 2.';

export const EXAM_BLUEPRINTS = {
    'focused-international-v1-subject-sat-mathematics': {
        exam: 'Digital SAT', minutes: 70, score: '200–800', note: SAT_ADAPTIVE + ' A graphing calculator is allowed on every question.',
        sections: [['Module 1', 22, 35, null], ['Module 2', 22, 35, null]],
        weights: ['13–15 questions (about 35%)', '13–15 questions (about 35%)', '5–7 questions (about 15%)', '5–7 questions (about 15%)'],
        share: [35, 35, 15, 15],
    },
    'focused-international-v1-subject-sat-reading-writing': {
        exam: 'Digital SAT', minutes: 64, score: '200–800', note: SAT_ADAPTIVE + ' Every question has its own short passage.',
        sections: [['Module 1', 27, 32, null], ['Module 2', 27, 32, null]],
        weights: ['12–14 questions (about 26%)', '13–15 questions (about 28%)', '8–12 questions (about 20%)', '11–15 questions (about 26%)'],
        share: [26, 28, 20, 26],
    },
    'focused-international-v1-subject-calculus-ab': {
        exam: 'AP Calculus AB', minutes: 195, score: '1–5', note: 'Free-response answers are handwritten in a paper booklet; the rest is taken in Bluebook.',
        sections: [['Multiple choice A, no calculator', 30, 60, 33.3], ['Multiple choice B, graphing calculator', 15, 45, 16.7], ['Free response A, graphing calculator', 2, 30, 16.7], ['Free response B, no calculator', 4, 60, 33.3]],
        weights: ['10–12%', '10–12%', '9–13%', '10–15%', '15–18%', '17–20%', '6–12%', '10–15%'],
        share: [11, 11, 11, 12.5, 16.5, 18.5, 9, 12.5],
    },
    'focused-international-v1-subject-calculus-bc': {
        exam: 'AP Calculus BC', minutes: 195, score: '1–5 (with an AB subscore)', note: 'Free-response answers are handwritten in a paper booklet; the rest is taken in Bluebook.',
        sections: [['Multiple choice A, no calculator', 30, 60, 33.3], ['Multiple choice B, graphing calculator', 15, 45, 16.7], ['Free response A, graphing calculator', 2, 30, 16.7], ['Free response B, no calculator', 4, 60, 33.3]],
        weights: ['4–7%', '4–7%', '4–7%', '6–9%', '8–11%', '17–20%', '6–9%', '6–9%', '11–12%', '17–18%'],
        share: [5.5, 5.5, 5.5, 7.5, 9.5, 18.5, 7.5, 7.5, 11.5, 17.5],
    },
    'focused-international-v1-subject-statistics': {
        exam: 'AP Statistics', minutes: 180, score: '1–5', note: 'A graphing calculator is allowed throughout. Five free-response questions are short; one is a longer investigative task.',
        sections: [['Multiple choice', 40, 90, 50], ['Free response', 6, 90, 50]],
    },
    'focused-international-v1-subject-computer-science-a': {
        exam: 'AP Computer Science A', minutes: 180, score: '1–5', note: 'Code is written in Java. The free-response section asks for complete methods and classes.',
        sections: [['Multiple choice', 42, 90, 55], ['Free response', 4, 90, 45]],
        weights: ['15–25%', '25–35%', '10–18%', '30–40%'],
        share: [20, 30, 14, 35],
    },
    'focused-international-v1-subject-physics-1': {
        exam: 'AP Physics 1', minutes: 180, score: '1–5', note: 'A graphing calculator and the equation sheet are allowed throughout.',
        sections: [['Multiple choice', 40, 80, 50], ['Free response', 4, 100, 50]],
        weights: ['10–15%', '18–23%', '18–23%', '10–15%', '10–15%', '5–8%', '5–8%', '10–15%'],
        share: [12.5, 20.5, 20.5, 12.5, 12.5, 6.5, 6.5, 12.5],
    },
};

/** The blueprint for a subject, with unit weights kept only when they line up with its units. */
export function blueprintFor(subjectId, unitCount) {
    const blueprint = EXAM_BLUEPRINTS[subjectId];
    if (!blueprint) return null;
    const aligned = Array.isArray(blueprint.weights) && blueprint.weights.length === unitCount;
    return { ...blueprint, weights: aligned ? blueprint.weights : null, share: aligned ? blueprint.share : null };
}

/** Index of the unit that counts most, or -1 without weights. */
export const heaviestUnit = blueprint => (blueprint?.share ? blueprint.share.indexOf(Math.max(...blueprint.share)) : -1);
