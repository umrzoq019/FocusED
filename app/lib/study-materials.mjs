import { PREP_LESSON_ORDER } from './prep-lesson-order.mjs';

export function studyResourceHref(value) {
    if (typeof value !== 'string' || !value.trim() || /\s/.test(value.trim())) return null;
    try { const url = new URL(value.trim()); return ['https:', 'http:'].includes(url.protocol) ? value.trim() : null; } catch { return null; }
}

// Some historic records store teaching in `url`; future imports may supply
// `content` too. Preserve both distinct text fields and accompanying links.
export function materialStudyContent(material) {
    return [...new Set([material.content, material.url].filter(value => typeof value === 'string' && value.trim() && !studyResourceHref(value)))].join('\n\n');
}

export function classifyStudyMaterials(materials) {
    const lessons = [], guides = [], sources = [];
    for (const material of materials) {
        const body = materialStudyContent(material);
        const links = [...new Set([material.url, material.content].map(studyResourceHref).filter(Boolean))];
        links.forEach((href, index) => sources.push({ ...material, id: material.id + ':source:' + index, href }));
        if (body || !links.length) (/^\s*start here:\s*syllabus/i.test(material.title || '') ? guides : lessons).push({ ...material, studyContent: body });
    }
    return { lessons, guides, sources };
}

export function orderedStudyMaterials(materials) {
    const rank = material => Number.isInteger(material.sortOrder) ? material.sortOrder : PREP_LESSON_ORDER[material.id] ?? 10000;
    return [...materials].sort((left, right) => rank(left) - rank(right) || String(left.title || '').localeCompare(String(right.title || ''), undefined, { numeric: true }) || left.id.localeCompare(right.id));
}
