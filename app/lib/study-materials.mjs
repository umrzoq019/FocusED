import { PREP_LESSON_ORDER } from './prep-lesson-order.mjs';

export function orderedStudyMaterials(materials) {
    const rank = material => Number.isInteger(material.sortOrder) ? material.sortOrder : PREP_LESSON_ORDER[material.id] ?? 10000;
    return [...materials].sort((left, right) => rank(left) - rank(right) || String(left.title || '').localeCompare(String(right.title || ''), undefined, { numeric: true }) || left.id.localeCompare(right.id));
}
