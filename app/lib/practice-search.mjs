// One search over every practice tool: SAT domains (lesson and drill), SAT modules, IELTS papers, and the teacher tools.
// The index is built on the server from the same data the pages use, so a result always points at a page that exists.
import { SAT_DOMAINS, SAT_SECTION_LABEL, satStudyHref } from './sat-study-links.mjs';
import { drillHref } from './sat-drill.mjs';
import { mistakesHref } from './mistake-log.mjs';
import { searchText } from '../exam-prep/discovery.mjs';

// Words people type for each official SAT domain (the published content areas), so "grammar" finds Standard English conventions.
export const DOMAIN_KEYWORDS = Object.freeze({
    Algebra: 'linear equations inequalities systems of equations slope word problems',
    'Advanced math': 'quadratics polynomials exponential nonlinear functions equivalent expressions',
    'Problem-solving and data analysis': 'ratios rates percentages statistics probability data tables graphs scatterplots units',
    'Geometry and trigonometry': 'area volume circles triangles angles right triangles sine cosine radians',
    'Craft and structure': 'vocabulary words in context text structure purpose cross-text connections',
    'Information and ideas': 'central ideas details inferences command of evidence quantitative evidence reading comprehension',
    'Standard English conventions': 'grammar punctuation commas sentence boundaries subject verb agreement verb tense pronouns',
    'Expression of ideas': 'rhetorical synthesis transitions notes writing style organisation',
});

const SECTION_GROUP = Object.freeze({ math: 'SAT Math', rw: 'SAT Reading and Writing' });
const plural = (count, word) => count + ' ' + word + (count === 1 ? '' : 's');
// Question types are read from the questions themselves, so a set is only found by a type it really contains.
const readingTypes = exam => {
    const text = JSON.stringify(exam.questions || []).toLowerCase();
    return [/not given/.test(text) && 'true false not given', /heading/.test(text) && 'matching headings'].filter(Boolean).join(' ');
};
const entry = (id, title, group, detail, href, keywords = '') => ({ id, title, group, detail, href, keywords });

/**
 * @param exams       the static mock exams (SAT fixed modules and IELTS reading sets)
 * @param drills      { math: { unit: setCount }, rw: { unit: setCount } }
 * @param moduleLinks [{ kind, number, href }] every SAT module including the bank module
 */
export function buildPracticeIndex({ exams = [], drills = {}, moduleLinks = [], writing = [], speaking = [] } = {}) {
    const index = [];
    for (const kind of ['math', 'rw']) for (const { domain, unit } of SAT_DOMAINS[kind]) {
        const keywords = domain + ' ' + (DOMAIN_KEYWORDS[domain] || '') + ' ' + SECTION_GROUP[kind] + ' sat';
        index.push(entry(`lesson-${kind}-${unit}`, domain + ': lesson', SECTION_GROUP[kind], 'SAT lesson and topic practice', satStudyHref(kind, domain), keywords));
        const sets = drills[kind]?.[unit] || 0;
        if (sets) index.push(entry(`drill-${kind}-${unit}`, domain + ': drill', SECTION_GROUP[kind], plural(sets, 'short drill set') + ' of about 8 questions', drillHref(kind, unit, 1), keywords + ' practice questions'));
    }
    for (const { kind, number, href } of moduleLinks) index.push(entry(`module-${kind}-${number}`, SAT_SECTION_LABEL[kind] + ' module ' + number, SECTION_GROUP[kind], kind === 'math' ? '22 questions · 35 minutes · timed or untimed' : '27 questions · 32 minutes · timed or untimed', href, 'sat module full timed practice test ' + SECTION_GROUP[kind]));
    for (const kind of ['math', 'rw']) index.push(entry('mistakes-' + kind, SAT_SECTION_LABEL[kind] + ': mistakes review', SECTION_GROUP[kind], 'Retake the questions you missed, saved on this device', mistakesHref(kind), 'sat review mistakes wrong answers retake errors ' + SECTION_GROUP[kind]));
    for (const exam of exams.filter(item => item.kind === 'reading')) index.push(entry('reading-' + exam.slug, exam.title.replace(/^IELTS (short )?reading: ?/i, m => (m.toLowerCase().includes('short') ? 'Short reading: ' : 'Reading: ')), 'IELTS Reading', plural(exam.questions.length, 'question') + ' · ' + exam.minutes + ' minutes', '/mock-exams/' + exam.slug, 'ielts academic reading passage ' + readingTypes(exam)));
    index.push(entry('listening-full', 'Listening: full paper with audio', 'IELTS Listening', '4 parts · complete audio', '/mock-exams/listening-full', 'ielts listening audio full paper'));
    index.push(entry('listening-drills', 'Listening: short drills', 'IELTS Listening', 'Quick sets for one part at a time', '/mock-exams/ielts-listening', 'ielts listening drill short practice'));
    for (const paper of writing) index.push(entry('writing-' + paper.id, paper.title.replace(/ · /, ': '), 'IELTS Writing', paper.minutes + ' minutes · two tasks · optional feedback', '/mock-exams/writing/' + paper.id, 'ielts academic writing task 1 task 2 essay graph chart report'));
    for (const test of speaking) index.push(entry('speaking-' + test.id, test.title, 'IELTS Speaking', 'Parts 1 to 3 · private recording', '/mock-exams/speaking/' + test.id, 'ielts speaking interview cue card part 1 part 2 part 3'));
    index.push(entry('tool-report', 'Report generator for a mock test', 'Teacher tools', 'Paste an answer key and answers for class and student reports', '/mock-exams/report', 'teacher class report marks answer key parents telegram csv results'));
    return index;
}

/** Entries where every word of the query appears, best matches first. The title counts three times more than the keywords. */
export function searchPractice(index, query, limit = 10) {
    const words = searchText(query).split(/\s+/).filter(Boolean).slice(0, 8);
    if (!words.length) return [];
    const scored = [];
    index.forEach((item, position) => {
        const title = searchText(item.title), rest = searchText(item.group + ' ' + item.keywords + ' ' + item.detail);
        let score = 0;
        for (const word of words) {
            if (title.split(' ').some(part => part.startsWith(word))) score += 4;
            else if (title.includes(word)) score += 3;
            else if (rest.split(' ').some(part => part.startsWith(word))) score += 1;
            else if (rest.includes(word)) score += 0.5;
            else return;
        }
        scored.push({ item, score, position });
    });
    return scored.sort((a, b) => b.score - a.score || a.position - b.position).slice(0, Math.max(1, limit)).map(row => row.item);
}
