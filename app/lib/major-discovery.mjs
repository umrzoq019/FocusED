export const MAJOR_INTERESTS = [
    { id: 'code', label: 'Build software and work with data' },
    { id: 'math', label: 'Solve mathematical problems' },
    { id: 'build', label: 'Design machines, buildings or systems' },
    { id: 'life', label: 'Investigate living things and health' },
    { id: 'markets', label: 'Understand business and markets' },
    { id: 'people', label: 'Study people, society and public decisions' },
    { id: 'create', label: 'Write, design or make creative work' },
    { id: 'environment', label: 'Investigate climate and the environment' },
];
const fields = [
    { name: 'Computer science', interests: ['code','math','build'], explore: 'Compare programming, algorithms, systems and theory modules. Try building and explaining a small software project.' },
    { name: 'Mathematics', interests: ['math','code'], explore: 'Compare pure and applied mathematics, proof-based modules and statistics. Try an unfamiliar proof or modelling problem.' },
    { name: 'Engineering', interests: ['build','math','environment'], explore: 'Compare engineering branches, laboratory work, design projects and accreditation. Investigate the required mathematics and science subjects.' },
    { name: 'Physics', interests: ['math','build'], explore: 'Compare experimental work, mathematical physics and computing. Try a measurement project and explain its uncertainty.' },
    { name: 'Biology', interests: ['life','environment'], explore: 'Compare molecular biology, ecology, practical laboratory work and fieldwork. Distinguish a biology degree from a professional medicine route.' },
    { name: 'Medicine', interests: ['life','people'], explore: 'Research patient-facing work, clinical placements, professional regulation and the length of training. Check applicant eligibility and admission tests carefully.' },
    { name: 'Economics', interests: ['markets','math','people'], explore: 'Compare mathematical economics, econometrics and policy modules. Analyse a small dataset and test competing explanations.' },
    { name: 'Business', interests: ['markets','people'], explore: 'Compare accounting, management, finance and entrepreneurship modules. Evaluate a real business decision using evidence.' },
    { name: 'Psychology', interests: ['people','life','math'], explore: 'Compare research methods, statistics and biological, cognitive and social psychology. Check the route to professional practice separately.' },
    { name: 'Political science', interests: ['people','markets'], explore: 'Compare political theory, institutions, international relations and research methods. Write an evidence-based policy comparison.' },
    { name: 'Arts', interests: ['create','people'], explore: 'Compare studio practice, history, criticism and portfolio expectations. Build a small body of original work and document your decisions.' },
    { name: 'Environmental science', interests: ['environment','life','math'], explore: 'Compare ecology, earth systems, chemistry, data analysis and fieldwork. Investigate a local environmental question with evidence.' },
];
export function discoverMajorFields(selected) {
    const interests = new Set((Array.isArray(selected) ? selected : []).filter(id => MAJOR_INTERESTS.some(item => item.id === id)));
    if (!interests.size) return [];
    return fields.map(field => ({ ...field, reasons: field.interests.filter(id => interests.has(id)).map(id => MAJOR_INTERESTS.find(item => item.id === id).label) }))
        .filter(field => field.reasons.length > 0).sort((left, right) => right.reasons.length - left.reasons.length || left.name.localeCompare(right.name));
}
