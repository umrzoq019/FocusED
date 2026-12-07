// Short practice sets for one SAT domain, assembled from the questions in the fixed SAT modules.
// Slugs are pure functions of section, domain and set number, so the pages can be generated ahead of time and the skills
// map can find the next unfinished set without loading any question content.
import { SAT_DOMAINS } from './sat-study-links.mjs';

export const DRILL_SIZE = 8;
const MIN_LAST_SET = 4; // a short leftover joins the previous set instead of becoming a tiny set of its own
const SECTION_PARAM = Object.freeze({ math: 'math', rw: 'reading-writing' });
const KIND_OF = Object.freeze({ math: 'math', 'reading-writing': 'rw' });
const TITLE = Object.freeze({ math: 'Math', rw: 'Reading and Writing' });

export const drillSlug = (kind, unit, set) => `sat-drill-${kind}-${unit}-${set}`;
export const drillHref = (kind, unit, set) => `/mock-exams/drill/${SECTION_PARAM[kind]}/${unit}/${set}`;
export const drillKindOf = section => KIND_OF[section] || null;
export const drillDomainOf = (kind, unit) => (SAT_DOMAINS[kind] || []).find(row => row.unit === unit) || null;

/** The question pool for a domain, taking turns between modules so every set mixes them. */
export function drillPool(exams, kind, domain) {
  const lists = exams.filter(exam => exam.kind === kind && Array.isArray(exam.questions))
    .map(exam => exam.questions.filter(question => question.domain === domain).map(question => ({ exam, question })))
    .filter(list => list.length);
  const pool = [];
  for (let round = 0; lists.some(list => round < list.length); round++) for (const list of lists) if (round < list.length) pool.push(list[round]);
  return pool;
}

/** Split a pool into sets of DRILL_SIZE, folding a short last set into the one before it. */
export function drillChunks(pool) {
  const chunks = [];
  for (let index = 0; index < pool.length; index += DRILL_SIZE) chunks.push(pool.slice(index, index + DRILL_SIZE));
  if (chunks.length > 1 && chunks[chunks.length - 1].length < MIN_LAST_SET) chunks[chunks.length - 2].push(...chunks.pop());
  return chunks;
}

export const drillSetCount = (exams, kind, domain) => drillChunks(drillPool(exams, kind, domain)).length;

/** The practice set object the exam room expects, or null when the set does not exist. */
export function buildDrill(exams, kind, unit, set) {
  const row = drillDomainOf(kind, unit);
  const number = Number(set);
  if (!row || !Number.isInteger(number) || number < 1) return null;
  const chunks = drillChunks(drillPool(exams, kind, row.domain));
  const chunk = chunks[number - 1];
  if (!chunk) return null;
  const passages = [], seen = new Set();
  for (const { exam, question } of chunk) {
    if (!question.passageId || seen.has(question.passageId)) continue;
    const passage = (exam.passages || []).find(item => item.id === question.passageId);
    if (passage) { passages.push(passage); seen.add(passage.id); }
  }
  const size = chunk.length;
  return {
    slug: drillSlug(kind, unit, number),
    title: `SAT ${TITLE[kind]} drill · ${row.domain} · set ${number} of ${chunks.length}`,
    qualification: 'Digital SAT', kind,
    minutes: Math.max(10, Math.round(size * (kind === 'math' ? 1.6 : 1.2))),
    description: `${size} original questions on ${row.domain}, taken from the practice modules. Use it after reading the lesson, or to follow up a weak result.`,
    scope: `A fixed ${size}-question drill on one SAT domain. It is not a full module, not adaptive, and not an official College Board test.`,
    instructions: [
      'Choose one answer for multiple-choice questions. For numeric responses, enter an integer, decimal or fraction, such as 3/5. Do not enter units.',
      kind === 'math' ? 'You may use a calculator throughout. Have it and scratch paper ready.' : 'Read each passage carefully before choosing an answer.',
      'Untimed practice is a good way to learn from a drill. Timed mode uses the suggested time.',
      'Answers and explanations appear after you submit.',
    ],
    passages,
    questions: chunk.map(({ question }) => question),
  };
}

/** Every set of every domain, for generating the pages ahead of time. */
export function allDrills(exams) {
  const drills = [];
  for (const kind of Object.keys(SECTION_PARAM)) for (const row of SAT_DOMAINS[kind]) {
    const count = drillSetCount(exams, kind, row.domain);
    for (let set = 1; set <= count; set++) drills.push({ kind, unit: row.unit, set });
  }
  return drills;
}
