const identity = value => String(value || '').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
export function planUniversityImport(directory, facts, existingUniversities, existingFacts) {
    const current = new Map(existingUniversities.map(row => [row.id, row]));
    const names = new Map();
    for (const row of existingUniversities) {
        const name = identity(row.name);
        if (name && names.has(name) && names.get(name) !== row.id) throw new Error('The current catalog contains duplicate institution names. Review those records before importing.');
        if (name) names.set(name, row.id);
    }
    const factIds = new Map(existingFacts.map(row => [row.id, row]));
    const mappedIds = new Map(), institutions = [];
    for (const row of directory) {
        const existingId = current.has(row.id) ? row.id : names.get(identity(row.name));
        mappedIds.set(row.id, existingId || row.id);
        if (!existingId) institutions.push(row);
    }
    const missingFacts = [];
    for (const row of facts) {
        const universityId = mappedIds.get(row.university_id);
        if (!universityId) throw new Error('A source record refers to an institution outside the reviewed directory.');
        const existing = factIds.get(row.id);
        if (existing && existing.university_id !== universityId) throw new Error('A source record has been reassigned to another institution. Resolve the conflict before importing.');
        if (!existing) missingFacts.push({ ...row, university_id: universityId });
    }
    return { institutions, facts: missingFacts, preservedInstitutions: directory.length - institutions.length, preservedFacts: facts.length - missingFacts.length, mappedIds };
}
