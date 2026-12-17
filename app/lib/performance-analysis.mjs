// After a mock or practice test: where the marks were lost, on two axes.
// 1. Topic: the course subtopic each question tests (a question's own skill, a keyword rule for SAT Math, or its domain).
// 2. Thinking: what kind of thinking the question needed (knowledge, method, reasoning, reading data, language).
// A question can declare `thinking` itself; otherwise it is classified from its exam, domain and wording.
// Pure functions over the exam and the attempt; nothing is stored.
import { mockAnswerCorrect, normalizeMockAnswer } from './mock-exam.mjs';

export const THINKING = Object.freeze({
    knowledge: { label: 'Knowledge and recall', short: 'knowing the facts, definitions and vocabulary the question rests on',
        advice: 'Turn the missed facts into flashcards and test yourself on them before the next attempt. Re-reading notes alone rarely fixes recall.' },
    method: { label: 'Method and procedure', short: 'carrying out a known technique accurately, step by step',
        advice: 'Redo each missed question from a blank page without looking at the solution, then compare line by line. Most method marks are lost to one skipped or miscopied step.' },
    reasoning: { label: 'Logical reasoning', short: 'deciding what the question needs, making inferences and linking steps',
        advice: 'Before solving, write one line saying what is being asked and which idea links the information to it. Practise questions where you must choose the method, not just run it.' },
    data: { label: 'Reading data and texts', short: 'finding and interpreting information in a passage, table or graph',
        advice: 'For each missed question, point to the exact line, row or point on the graph that gives the answer. If you cannot, slow down and locate evidence before choosing.' },
    language: { label: 'Language accuracy', short: 'grammar, punctuation and sentence structure',
        advice: 'Group the missed questions by rule (for example sentence boundaries or subject–verb agreement) and learn each rule with two examples before practising again.' },
});

const has = (text, pattern) => pattern.test(text);

/** SAT Math subtopics, by keyword. Falls back to the domain. */
export function satMathSubtopic(question) {
    const text = String(question.prompt || '').toLowerCase();
    switch (question.domain) {
        case 'Algebra':
            if (has(text, /system|both equations|intersect/)) return 'Systems of linear equations';
            if (has(text, /inequalit|[<>≤≥]/)) return 'Linear inequalities';
            if (has(text, /slope|y-intercept|graph of|line in the xy-plane|linear function/)) return 'Linear functions and graphs';
            return 'Linear equations';
        case 'Advanced math':
            if (has(text, /exponential|grow|decay|doubl|half-life|\^\s*\(?[a-z]\b|percent per/)) return 'Exponential functions';
            if (has(text, /quadratic|parabola|vertex|x\^2|x²|discriminant/)) return 'Quadratics';
            if (has(text, /polynomial|factor|zero of|zeros of|remainder/)) return 'Polynomials';
            if (has(text, /equivalent|simplif|rewrite/)) return 'Equivalent expressions';
            if (has(text, /f\(|g\(|h\(|function/)) return 'Function notation';
            return 'Nonlinear equations';
        case 'Problem-solving and data analysis':
            if (has(text, /probabilit|chance|at random/)) return 'Probability';
            if (has(text, /mean|median|mode|standard deviation|range|average/)) return 'Statistics';
            if (has(text, /percent|%/)) return 'Percentages';
            if (has(text, /scatter|table|graph|survey|sample/)) return 'Data and samples';
            if (has(text, /ratio|rate|per |unit|convert|speed/)) return 'Ratios, rates and units';
            return 'Problem solving';
        case 'Geometry and trigonometry':
            if (has(text, /circle|radius|diameter|arc|π|\bpi\b|sector/)) return 'Circles';
            if (has(text, /sin|cos|tan|right triangle|hypotenuse|similar/)) return 'Right triangles and trigonometry';
            if (has(text, /volume|surface area|cylinder|cube|prism|sphere|cone/)) return 'Volume and surface area';
            if (has(text, /area|perimeter|rectangle|square/)) return 'Area and perimeter';
            if (has(text, /angle|parallel|transversal|degrees/)) return 'Lines and angles';
            return 'Triangles and polygons';
        default:
            return question.domain || 'General';
    }
}

/** The course subtopic a question tests. */
export function questionSubtopic(exam, question) {
    if (question.subtopic) return question.subtopic;
    if (question.skill) return question.skill;
    if (exam.kind === 'math') return satMathSubtopic(question);
    return question.domain || 'General';
}

const RW_THINKING = {
    'Words in context': 'knowledge', 'Text structure and purpose': 'reasoning', 'Cross-text connections': 'reasoning',
    'Central ideas and details': 'data', 'Command of evidence': 'data', 'Inferences': 'reasoning',
    'Boundaries': 'language', 'Form, structure and sense': 'language', 'Rhetorical synthesis': 'reasoning', 'Transitions': 'reasoning',
};
const IELTS_THINKING = {
    'Matching headings': 'reasoning', 'True / False / Not given': 'reasoning', 'Multiple choice': 'reasoning',
    'Summary completion': 'data', 'Sentence completion': 'data', 'Short-answer questions': 'data', 'Reading': 'data',
};
const DATA_WORDS = /\b(table|graph|chart|scatterplot|scatter plot|diagram|data|survey|results show|the figure)\b|jadval|grafik|diagramma/i;
const REASONING_WORDS = /\b(explain|why|suggest|deduce|prove|show that|justify|evaluate|predict|which must be true|could be|most likely|infer|best supports|conclude)\b|nega|isbotlang|asoslang|xulosa/i;
const METHOD_WORDS = /\b(calculate|find|solve|determine|work out|differentiate|integrate|expand|simplify|factori[sz]e|evaluate|value of|how many|what is the value|equivalent)\b|toping|hisoblang|soddalashtiring|yeching|necha|qiymatini/i;
const KNOWLEDGE_WORDS = /\b(define|state|name|what is meant|which of the following is a|identify the term|which term)\b|nima deyiladi|ta[ʼ‘']rifi|qaysi biri|kim |qachon|nomini/i;
const WORD_PROBLEM = /\b(company|store|shop|each|costs?|students?|population|after \d|per (day|hour|week|month|year)|model|bought|sold|charges?|rents?|salary|earns?)\b/i;

/** The kind of thinking a question needs. */
export function questionThinking(exam, question) {
    if (question.thinking && THINKING[question.thinking]) return question.thinking;
    if (exam.kind === 'rw') return RW_THINKING[question.skill] || (question.domain === 'Standard English conventions' ? 'language' : 'reasoning');
    if (exam.kind === 'reading') return IELTS_THINKING[question.domain] || 'data';
    const text = String(question.prompt || '');
    if (DATA_WORDS.test(text)) return 'data';
    if (exam.kind === 'math') {
        if (WORD_PROBLEM.test(text)) return 'reasoning';
        return 'method';
    }
    if (REASONING_WORDS.test(text)) return 'reasoning';
    if (KNOWLEDGE_WORDS.test(text)) return 'knowledge';
    if (METHOD_WORDS.test(text) || /\d/.test(text)) return 'method';
    return 'knowledge';
}

const tally = () => ({ total: 0, correct: 0, unanswered: 0 });
const pct = row => row.total ? Math.round(row.correct / row.total * 100) : 0;
const rank = rows => rows.sort((a, b) => (b.total - b.correct) - (a.total - a.correct) || a.pct - b.pct || b.total - a.total);

/**
 * Analyse one finished attempt. Written (self-reviewed) questions are left out of the marks.
 * Returns the overall mark, topic and thinking breakdowns ranked weakest first, the main weaknesses,
 * the strengths, and patterns in how marks were lost.
 */
export function analyseAttempt(exam, attempt) {
    const scored = exam.questions.filter(question => question.type !== 'written');
    const topics = new Map(), thinking = new Map(), domains = new Map();
    const lost = [];
    let correct = 0, unanswered = 0, flaggedWrong = 0;
    const halves = [tally(), tally()];
    scored.forEach((question, index) => {
        const value = attempt.answers?.[question.id];
        const answered = Boolean(normalizeMockAnswer(value));
        const right = mockAnswerCorrect(question, value);
        const topic = questionSubtopic(exam, question), kind = questionThinking(exam, question);
        for (const [map, key, extra] of [[topics, topic, { domain: question.domain }], [thinking, kind, {}], [domains, question.domain || 'General', {}]]) {
            const row = map.get(key) || { key, ...extra, ...tally() };
            row.total++; row.correct += Number(right); row.unanswered += Number(!answered);
            map.set(key, row);
        }
        const half = halves[index < scored.length / 2 ? 0 : 1];
        half.total++; half.correct += Number(right); half.unanswered += Number(!answered);
        correct += Number(right); unanswered += Number(!answered);
        if (!right && attempt.flags?.[question.id]) flaggedWrong++;
        if (!right) lost.push({ id: question.id, number: exam.questions.indexOf(question) + 1, topic, thinking: kind, answered });
    });
    const finish = map => rank([...map.values()].map(row => ({ ...row, pct: pct(row) })));
    const byTopic = finish(topics), byThinking = finish(thinking).map(row => ({ ...row, label: THINKING[row.key].label })), byDomain = finish(domains);
    const total = scored.length;
    const overall = total ? correct / total : 0;
    // A weakness is a group with at least one mark lost that scores below the attempt as a whole, or below 60%.
    const weak = rows => rows.filter(row => row.correct < row.total && (row.pct < 60 || row.correct / row.total < overall));
    const weakTopics = weak(byTopic).slice(0, 3);
    const weakThinking = weak(byThinking).slice(0, 2);
    const strengths = byTopic.filter(row => row.total >= 2 && row.correct === row.total).map(row => row.key).slice(0, 4);
    const patterns = [];
    if (unanswered) patterns.push({ key: 'unanswered', text: `${unanswered} ${unanswered === 1 ? 'question was' : 'questions were'} left blank. On a test with no penalty for wrong answers, always enter your best answer.` });
    const [first, second] = halves.map(row => row.total ? row.correct / row.total : 0);
    if (attempt.mode === 'timed' && halves[1].total >= 4 && first - second >= 0.25) patterns.push({ key: 'fade', text: `Accuracy fell from ${Math.round(first * 100)}% in the first half to ${Math.round(second * 100)}% in the second. That usually means running short of time or focus, so practise pacing: note the time at the halfway question.` });
    if (flaggedWrong >= 2) patterns.push({ key: 'flagged', text: `${flaggedWrong} questions you marked for review were still wrong. When you return to a marked question, rework it from the start rather than rechecking your first answer.` });
    if (total >= 6 && overall >= 0.85) patterns.push({ key: 'strong', text: 'This was a strong attempt. Move up to harder or timed practice so it keeps stretching you.' });
    return { total, correct, unanswered, overall, byTopic, byThinking, byDomain, weakTopics, weakThinking, strengths, patterns, lost };
}

/** One-paragraph summary in plain words, built from the analysis. */
export function analysisSummary(analysis) {
    if (!analysis.total) return '';
    const parts = [`You scored ${analysis.correct} of ${analysis.total} (${Math.round(analysis.overall * 100)}%).`];
    const [topic] = analysis.weakTopics, [thinking] = analysis.weakThinking;
    if (topic) parts.push(`Most marks were lost in ${topic.key} (${topic.correct} of ${topic.total}).`);
    if (thinking) {
        const best = [...analysis.byThinking].filter(row => row.key !== thinking.key && row.total >= 2).sort((a, b) => b.pct - a.pct)[0];
        parts.push(best && best.pct - thinking.pct >= 20
            ? `Your ${THINKING[best.key].label.toLowerCase()} is stronger (${best.pct}%) than your ${THINKING[thinking.key].label.toLowerCase()} (${thinking.pct}%), so the gap is in ${THINKING[thinking.key].short}, not in the topic content alone.`
            : `The weakest kind of thinking was ${THINKING[thinking.key].label.toLowerCase()}: ${THINKING[thinking.key].short}.`);
    }
    if (!topic && !thinking) parts.push('No topic or kind of thinking stood out as weak.');
    return parts.join(' ');
}
