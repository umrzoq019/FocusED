// Maps the domain names printed on SAT practice questions to the matching lesson unit in the SAT course,
// so a finished module can send each learner straight to the topic they most need.
import { prepHref } from './prep-navigation.mjs';

const SUBJECTS = Object.freeze({
  math: 'focused-international-v1-subject-sat-mathematics',
  rw: 'focused-international-v1-subject-sat-reading-writing',
});
const UNIT_PREFIX = Object.freeze({
  math: 'focused-international-v1-unit-sat-mathematics-',
  rw: 'focused-international-v1-unit-sat-reading-writing-',
});

// Official Digital SAT domain order; the same order is used wherever domains are listed.
export const SAT_DOMAINS = Object.freeze({
  math: Object.freeze([
    { domain: 'Algebra', unit: 'algebra' },
    { domain: 'Advanced math', unit: 'advanced-math' },
    { domain: 'Problem-solving and data analysis', unit: 'problem-solving-data' },
    { domain: 'Geometry and trigonometry', unit: 'geometry-trigonometry' },
  ]),
  rw: Object.freeze([
    { domain: 'Craft and structure', unit: 'craft-structure' },
    { domain: 'Information and ideas', unit: 'information-ideas' },
    { domain: 'Standard English conventions', unit: 'standard-english' },
    { domain: 'Expression of ideas', unit: 'expression-ideas' },
  ]),
});

export const SAT_SECTION_LABEL = Object.freeze({ math: 'Math', rw: 'Reading and Writing' });
export const satSectionParam = kind => (kind === 'math' ? 'math' : 'reading-writing');

/** Study-view link for one domain, or the section's study overview when the domain is unknown. */
export function satStudyHref(kind, domain) {
  if (!Object.hasOwn(SUBJECTS, kind)) return '/exam-prep/sat';
  const row = SAT_DOMAINS[kind].find(item => item.domain === domain);
  return prepHref('sat', SUBJECTS[kind], row ? UNIT_PREFIX[kind] + row.unit : undefined, 'study');
}

/** Count questions per domain, in official order. Unknown domains are kept after the known ones. */
export function satDomainCounts(kind, questions = []) {
  const counts = new Map();
  for (const question of questions) counts.set(question.domain, (counts.get(question.domain) || 0) + 1);
  const known = (SAT_DOMAINS[kind] || []).map(item => item.domain).filter(domain => counts.has(domain));
  const extra = [...counts.keys()].filter(domain => !known.includes(domain));
  return [...known, ...extra].map(domain => ({ domain, count: counts.get(domain) }));
}

/**
 * Order the scored domains of a finished module by need: lowest share correct first,
 * ties broken by the official domain order. Each row carries its study link.
 */
export function satStudyPlan(kind, byDomain = {}) {
  const order = (SAT_DOMAINS[kind] || []).map(item => item.domain);
  const rank = domain => { const at = order.indexOf(domain); return at === -1 ? order.length : at; };
  return Object.entries(byDomain)
    .filter(([, group]) => group.scored > 0)
    .map(([domain, group]) => ({ domain, correct: group.correct, scored: group.scored, accuracy: group.correct / group.scored, href: satStudyHref(kind, domain) }))
    .sort((a, b) => a.accuracy - b.accuracy || rank(a.domain) - rank(b.domain));
}

export const IELTS_READING_STUDY_HREF = prepHref('ielts', 'focused-international-v1-subject-ielts-academic-reading', undefined, 'study');
