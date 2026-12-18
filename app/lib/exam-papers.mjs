// Exam paper components, so topics can be filtered and practised paper by paper.
// Which papers a unit is examined in is stored on prep_units.papers; the component names
// below come from the Cambridge International AS & A Level syllabuses for each subject.

const SCIENCE = { 1: 'Multiple choice', 2: 'AS structured questions', 4: 'A Level structured questions' };

export const SUBJECT_PAPERS = Object.freeze({
    sub_alevel_phys: SCIENCE,
    sub_alevel_chem: SCIENCE,
    sub_1772034524775pfum2i: SCIENCE,
    'focused-international-v1-subject-cambridge-9618-information-representation': { 1: 'Theory fundamentals', 2: 'Problem-solving and programming', 3: 'Advanced theory', 4: 'Practical' },
    'focused-international-v1-subject-cambridge-9231-further-mathematics': { 1: 'Further Pure 1', 2: 'Further Pure 2', 3: 'Further Mechanics', 4: 'Further Probability and Statistics' },
    'focused-international-v1-subject-cambridge-9709-as-mathematics': { 1: 'Pure Mathematics 1', 5: 'Probability and Statistics 1' },
    'focused-international-v1-subject-cambridge-9709-a2-mathematics': { 3: 'Pure Mathematics 3', 6: 'Probability and Statistics 2' },
    sub_1772096226377i45p21: { 4: 'Mechanics' },
});

/** Paper numbers a unit is examined in, as sorted strings ('1', '2', …). */
export function unitPapers(unit) {
    const raw = Array.isArray(unit?.papers) ? unit.papers : [];
    return [...new Set(raw.map(value => String(value).trim()).filter(value => /^[1-9]$/.test(value)))].sort();
}

/** "Paper 1" or, when the subject's component is known, "Paper 1 · Multiple choice". */
export function paperLabel(subjectId, paper, { short = false } = {}) {
    const name = SUBJECT_PAPERS[subjectId]?.[paper];
    if (short) return 'P' + paper;
    return name ? `Paper ${paper} · ${name}` : `Paper ${paper}`;
}

/** Papers that at least one of the subject's units is tagged with, in order. */
export function subjectPapers(units = []) {
    return [...new Set(units.flatMap(unitPapers))].sort();
}

/** Units of one paper; with no paper chosen every unit is kept. */
export function filterByPaper(units = [], paper = '') {
    return paper ? units.filter(unit => unitPapers(unit).includes(String(paper))) : units;
}

/** Reads "paper 4", "p4" or "4" from free text; returns the digit or ''. */
export function paperFromText(text = '') {
    const match = /\b(?:paper|p)\s*([1-9])\b/i.exec(String(text));
    return match ? match[1] : '';
}
