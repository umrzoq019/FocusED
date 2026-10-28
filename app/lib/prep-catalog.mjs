// Group by listed preparation-material metadata only. A listed row is not a quality check;
// it does not assert whether content, linked courses, practice or cards exist.
// On a failed read, leave every subject in the main list rather than guessing.
export function groupPreparationSubjects(subjects, units, materials, materialsAvailable = true) {
    const unitsBySubject = new Map();
    for (const unit of units) {
        const subjectId = unit.subjectId ?? unit.subject_id;
        if (!unitsBySubject.has(subjectId)) unitsBySubject.set(subjectId, []);
        unitsBySubject.get(subjectId).push(unit.id);
    }
    const unitIdsWithMaterials = new Set(materials.map(material => material.unitId ?? material.unit_id));
    const withMaterials = [], withoutMaterials = [];
    for (const subject of subjects) {
        const unitIds = unitsBySubject.get(subject.id) || [];
        if (!unitIds.length) continue;
        const destination = !materialsAvailable || unitIds.some(id => unitIdsWithMaterials.has(id)) ? withMaterials : withoutMaterials;
        destination.push(subject);
    }
    return { withMaterials, withoutMaterials };
}
