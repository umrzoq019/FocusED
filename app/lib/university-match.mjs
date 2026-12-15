// Score match for the university catalog. Compares a student's SAT total with a
// university's published middle-50% SAT section ranges (College Scorecard) and
// its admission rate. It describes where a score sits; it never predicts an
// admission decision.

export const MATCH_BANDS = Object.freeze(['reach', 'target', 'safety']);
const HIGHLY_SELECTIVE = 15; // percent
const SELECTIVE = 30;

const figureValue = (figures, metric) => {
    const row = Array.isArray(figures) ? figures.find(item => item?.metric === metric) : null;
    const value = Number(row?.value);
    return Number.isFinite(value) && value >= 200 && value <= 800 ? value : null;
};

/** Approximate middle-50% SAT total from the 25th and 75th percentile section scores. */
export function satRange(figures) {
    const parts = ['SATVR25', 'SATMT25', 'SATVR75', 'SATMT75'].map(metric => figureValue(figures, metric));
    if (parts.some(value => value === null)) return null;
    const [vr25, mt25, vr75, mt75] = parts;
    return { low: vr25 + mt25, high: vr75 + mt75 };
}

/** SAT total range from a university_sat_ranges view row. */
export function rangeFromRow(row) {
    const parts = [row?.vr25, row?.mt25, row?.vr75, row?.mt75].map(Number);
    if (parts.some(value => !Number.isFinite(value) || value < 200 || value > 800)) return null;
    return { low: parts[0] + parts[1], high: parts[2] + parts[3] };
}

/** Admission rate in percent from a published acceptance_rate fact, if any. */
export function admissionRate(facts = []) {
    const fact = facts.find(row => row?.metric === 'acceptance_rate');
    if (!fact) return null;
    let value = fact.numeric_value == null || fact.numeric_value === '' ? Number.NaN : Number(fact.numeric_value);
    if (!Number.isFinite(value)) value = Number(String(fact.value_text || '').replace(/[^0-9.]/g, ''));
    if (!Number.isFinite(value) || value < 0) return null;
    if (value > 0 && value <= 1 && !/%/.test(String(fact.value_text || ''))) value *= 100;
    return value <= 100 ? Math.round(value * 10) / 10 : null;
}

export function parseSat(value) {
    const score = Number(String(value ?? '').trim());
    return Number.isInteger(score) && score >= 400 && score <= 1600 ? score : null;
}

/** Latest SAT total recorded in the applicant workspace test attempts. */
export function satFromTestScores(rows = []) {
    const candidates = rows.filter(row => /\bsat\b/i.test(String(row?.test || '')))
        .map(row => ({ score: parseSat(String(row.score || '').match(/\d{3,4}/)?.[0]), date: String(row.date || '') }))
        .filter(row => row.score !== null)
        .sort((a, b) => b.date.localeCompare(a.date));
    return candidates[0]?.score ?? null;
}

/**
 * Reach / target / safety for one university, or null when there is no SAT
 * range to compare with. Very selective universities are always a reach.
 */
export function matchBand(sat, range, rate = null) {
    const score = parseSat(sat);
    if (score === null || !range) return null;
    if (rate !== null && rate < HIGHLY_SELECTIVE) return { band: 'reach', reason: `Admits fewer than ${HIGHLY_SELECTIVE}% of applicants, so it is a reach for every applicant.` };
    if (score < range.low) return { band: 'reach', reason: `Your ${score} is below the middle 50% range (${range.low}–${range.high}).` };
    if (score <= range.high) return { band: 'target', reason: `Your ${score} is inside the middle 50% range (${range.low}–${range.high}).` };
    if (rate !== null && rate < SELECTIVE) return { band: 'target', reason: `Your ${score} is above the middle 50% range (${range.low}–${range.high}), but it admits under ${SELECTIVE}% of applicants.` };
    return { band: 'safety', reason: `Your ${score} is above the middle 50% range (${range.low}–${range.high}).` };
}

export function countBands(bands) {
    const counts = { reach: 0, target: 0, safety: 0, unknown: 0 };
    for (const value of bands) counts[value?.band || 'unknown']++;
    return counts;
}
