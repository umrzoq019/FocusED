const groupOrder = [
    { id: 'applying', title: 'Applying & entry requirements', metrics: ['admissions_url'] },
    { id: 'funding', title: 'Tuition, living costs & funding', metrics: ['tuition', 'total_cost', 'financial_aid_url'] },
    { id: 'statistics', title: 'Rankings & institutional statistics', metrics: null },
];

// A university can have multiple useful guides for one metric and entry route.
// Do not collapse language, academic and deadline records into one latest link.
export function universityDetailGroups(facts, universityId) {
    const rows = (Array.isArray(facts) ? facts : []).filter(row => row.university_id === universityId && row.published !== false && row.metric !== 'country');
    const used = new Set();
    return groupOrder.map(group => {
        const selected = rows.filter(row => group.metrics ? group.metrics.includes(row.metric) : !used.has(row.id));
        selected.forEach(row => used.add(row.id));
        return {
            id: group.id, title: group.title,
            rows: selected.toSorted((a, b) => String(b.verified_at || '').localeCompare(String(a.verified_at || '')) || a.id.localeCompare(b.id)),
        };
    }).filter(group => group.rows.length);
}
