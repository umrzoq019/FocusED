export const ERROR_TAXONOMY = [
  { id: 'concept_gap', label: 'Concept gap', description: 'Did not know or misunderstood the underlying rule.', color: '#b42318', bg: '#fef3f2' },
  { id: 'careless_slip', label: 'Careless slip', description: 'Sign error, arithmetic typo, or copied a value wrong.', color: '#b54708', bg: '#fffaeb' },
  { id: 'misread_prompt', label: 'Misread prompt', description: 'Missed a keyword, unit, constraint, or what was asked.', color: '#6941c6', bg: '#f9f5ff' },
  { id: 'time_pressure', label: 'Time pressure', description: 'Rushed or ran out of time before checking.', color: '#175cd3', bg: '#eff8ff' },
  { id: 'formula_notation', label: 'Formula / notation', description: 'Recalled the wrong formula, identity, or units.', color: '#027a48', bg: '#ecfdf3' },
];

export const ERROR_TAXONOMY_IDS = new Set(ERROR_TAXONOMY.map(item => item.id));

export const errorTaxonomyKey = userId =>
  `focused_error_taxonomy_v1:${encodeURIComponent(userId || 'guest')}`;

export function getTaxonomyMeta(id) {
  return ERROR_TAXONOMY.find(item => item.id === id) || null;
}

export function readTaxonomyMap(raw) {
  if (typeof raw !== 'string' || !raw || raw.length > 200000) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const clean = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (ERROR_TAXONOMY_IDS.has(v)) clean[k] = v;
    }
    return clean;
  } catch {
    return {};
  }
}

export function summarizeErrorTaxonomy(ids = [], taxonomyMap = {}) {
  const counts = Object.fromEntries(ERROR_TAXONOMY.map(item => [item.id, 0]));
  let untagged = 0;
  for (const id of ids) {
    const tag = taxonomyMap[String(id)];
    if (tag && Object.hasOwn(counts, tag)) counts[tag] += 1;
    else untagged += 1;
  }
  return { counts, untagged, total: ids.length };
}
