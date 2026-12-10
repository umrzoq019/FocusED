import { LOCAL_PREP_NAMESPACE, LOCAL_PREP_UNITS } from '../../content/local-prep-starter.mjs';
import { NATIONAL_COURSE_NAMESPACE, NATIONAL_COURSE_LESSONS } from '../../content/national-course-foundations.mjs';

const decks = new Map([
    ...LOCAL_PREP_UNITS.map(unit => [LOCAL_PREP_NAMESPACE, unit]),
    ...NATIONAL_COURSE_LESSONS.map(unit => [NATIONAL_COURSE_NAMESPACE, unit]),
].map(([namespace, unit]) => [namespace + '-unit-' + unit.key,
    unit.cards.map(([front, back], index) => ({ id: namespace + '-card-' + unit.key + '-' + (index + 1), front, back })),
]));

export function localPrepFlashcards(unitId) {
    return decks.get(unitId) || [];
}
