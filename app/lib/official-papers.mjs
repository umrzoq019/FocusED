const HOSTS = ['cambridgeinternational.org','collegeboard.org','ielts.org','britishcouncil.org','ielts.idp.com'];
export function officialResourceURL(value) {
    try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password && HOSTS.some(host => url.hostname === host || url.hostname.endsWith('.' + host)) ? url.href : null; }
    catch { return null; }
}
export function nativeSubjectKey(id) { return typeof id === 'string' && id.startsWith('focused-international-v1-subject-') ? id.slice('focused-international-v1-subject-'.length) : null; }
export function papersForScope(catalog, { examType, subjectId, unitId } = {}) {
    const subject = nativeSubjectKey(subjectId);
    const unitPrefix = subject ? 'focused-international-v1-unit-' + subject + '-' : '';
    const unit = unitPrefix && unitId?.startsWith(unitPrefix) ? unitId.slice(unitPrefix.length) : null;
    return catalog.filter(row => {
        if (!officialResourceURL(row.url)) return false;
        const qualification = row.qualification;
        if (examType === 'A-level' ? qualification !== 'a-level' : examType === 'IELTS' ? qualification !== 'ielts' : examType === 'AP' ? !['ap-calculus-ab','ap-calculus-bc'].includes(qualification) : true) return false;
        const subjects = row.subjectKeys || (row.subjectKey ? [row.subjectKey] : []);
        if (subjectId && (!subject || !subjects.includes(subject))) return false;
        const units = row.unitKeys || (row.unitKey ? [row.unitKey] : []);
        return !unit || !units.length || units.includes(unit);
    });
}
export function practiceProvenance(id) {
    return typeof id === 'string' && (id.startsWith('focused-international-v1-question-') || id.startsWith('focused-depth-v1-') || id.startsWith('focused-mastery-v1-question-')) ? 'original' : 'practice';
}
