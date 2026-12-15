// Shortlist balance from published admission rates. This describes how selective
// each university is for all applicants; it is never a personal admission chance.
export const TIERS = [
    { id: 'unpredictable', max: 10, label: 'Under 10% admitted', note: 'Unpredictable for every applicant, however strong.' },
    { id: 'highly', max: 25, label: '10–25% admitted', note: 'Highly selective.' },
    { id: 'selective', max: 50, label: '25–50% admitted', note: 'Selective.' },
    { id: 'most', max: 100.0001, label: 'Over 50% admitted', note: 'Admits most applicants.' },
];
export const UNKNOWN = { id: 'unknown', label: 'No published rate', note: 'Check the university’s own admissions statistics.' };

export function selectivityTier(rate) {
    const value = typeof rate === 'number' ? rate : Number.NaN;
    if (!Number.isFinite(value) || value < 0 || value > 100) return UNKNOWN;
    return TIERS.find(tier => value < tier.max) || UNKNOWN;
}

export function listBalance(shortlist, rates) {
    const rows = (Array.isArray(shortlist) ? shortlist : []).filter(row => row && (row.name || row.universityId));
    const items = rows.map(row => {
        const fact = row.universityId ? rates?.[row.universityId] : null;
        const rate = fact && typeof fact.rate === 'number' ? fact.rate : null;
        return { id: row.id, universityId: row.universityId || '', name: row.name || 'Unnamed university', rate, period: fact?.period || '', tier: selectivityTier(rate) };
    });
    const counts = Object.fromEntries([...TIERS, UNKNOWN].map(tier => [tier.id, 0]));
    for (const item of items) counts[item.tier.id] += 1;
    const known = items.length - counts.unknown;
    const reach = counts.unpredictable + counts.highly;
    let advice;
    if (!items.length) advice = { id: 'empty', text: 'Save universities from Discover to see how your list is balanced.' };
    else if (!known) advice = { id: 'unknown', text: 'None of these has a published admission rate here yet. Look up each university’s own admissions statistics before you decide.' };
    else if (counts.most === 0 && known >= 3) advice = { id: 'add-likely', text: 'Every university with a published rate admits half of applicants or fewer. Add one or two that admit most applicants and that you would be glad to attend.' };
    else if (known >= 2 && reach === known) advice = { id: 'all-reach', text: 'Every university here admits a quarter of applicants or fewer. Strong applicants are turned down by all of them each year, so add some less selective choices.' };
    else if (reach > 0 && counts.most > 0) advice = { id: 'balanced', text: 'Your list mixes very selective and broadly open universities. Keep checking each programme’s own requirements and deadlines.' };
    else advice = { id: 'mixed', text: 'Compare programmes, costs and requirements, not only admission rates; they are published for all applicants together.' };
    return { items, counts, known, total: items.length, advice };
}
