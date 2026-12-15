// Which question bank the dashboard's daily question draws from, by the student's exam goal.
// Banks load on demand so the dashboard does not ship every question up front.
// Only standalone multiple-choice questions are used (no long reading passages).

const shortEnough = question => (!question.text || question.text.length <= 950) && question.prompt.length <= 300 && question.options.every(option => option.length <= 120);
const normal = (question, extra = {}) => ({ id: question.id, domain: question.domain || 'Mixed', prompt: question.prompt, text: question.text || '', options: question.options, answer: question.answer ?? question.answers?.[0], explanation: question.explanation || '', ...extra });

// Plain-text maths only: no LaTeX and nothing that needs a figure or table to answer.
const plainMaths = question => question.type === 'choice' && question.answers?.length === 1 && question.options?.length === 4
    && !/[$\\]/.test(question.prompt + question.options.join('')) && !/figure|graph|table|shown|below/i.test(question.prompt);
async function satMath() {
    const [quick, modules, m5, m6] = await Promise.all([import('../../content/quick-questions.mjs'), import('../../content/sat-math-modules.mjs'), import('../../content/sat-math-module-5.mjs'), import('../../content/sat-math-module-6.mjs')]);
    const seen = new Set(quick.quickQuestions.map(question => question.id));
    const more = [...modules.satMathModules.flatMap(module => module.questions), ...m5.satMathModule5.questions, ...m6.satMathModule6.questions]
        .filter(question => plainMaths(question) && shortEnough(question) && !seen.has(question.id));
    return [...quick.quickQuestions, ...more].map(question => normal(question));
}
async function satEnglish() {
    const [m2, m3, m4] = await Promise.all([import('../../content/sat-rw-module-2.mjs'), import('../../content/sat-rw-module-3.mjs'), import('../../content/sat-rw-module-4.mjs')]);
    return [m2.satRwModule2Questions, m3.satRwModule3Questions, m4.satRwModule4Questions].flat().filter(question => question.text && shortEnough(question)).map(question => normal(question));
}
async function yadi() {
    const { mockExams } = await import('../../content/mock-exams.mjs');
    return mockExams.filter(exam => exam.qualification === 'YaDI (DTM)').flatMap(exam => exam.questions)
        .filter(question => question.type === 'choice' && question.options?.length >= 2 && question.answers?.length === 1 && shortEnough(question)).map(question => normal(question));
}

/**
 * The bank for a goal. `subject` is what the card says the question is; `day` alternates
 * SAT Maths and Reading & Writing. Exams without their own short-question bank yet get the
 * closest skill, labelled honestly (English reading for IELTS, maths for Cambridge/AP/IB).
 */
export function dailyTrack(examId = '', day = 0) {
    const english = { key: 'english', subject: 'English reading', load: satEnglish, lang: 'en', moreHref: '/mock-exams/sat#reading-writing', moreLabel: 'More reading practice', aiExam: 'English' };
    const maths = { key: 'maths', subject: 'Maths', load: satMath, lang: 'en', moreHref: '/mock-exams', moreLabel: 'More maths practice', aiExam: 'Maths' };
    if (examId === 'sat') return day % 2
        ? { ...english, key: 'sat-rw', subject: 'SAT Reading and Writing', moreLabel: 'More SAT practice', aiExam: 'SAT' }
        : { ...maths, key: 'sat-math', subject: 'SAT Math', moreHref: '/mock-exams/sat#math', moreLabel: 'More SAT practice', aiExam: 'SAT' };
    if (examId === 'dtm') return { key: 'dtm', subject: 'YaDI', load: yadi, lang: 'uz', moreHref: '/mock-exams/uzbekistan', moreLabel: 'Ko‘proq YaDI mashqi', aiExam: 'YaDI (DTM)' };
    if (examId === 'ielts') return { ...english, key: 'ielts', moreHref: '/mock-exams/ielts', moreLabel: 'IELTS practice tests' };
    if (['igcse', 'a-level', 'ap', 'ib'].includes(examId)) return maths;
    return { ...maths, key: 'sat-math', subject: 'SAT Math', moreHref: '/mock-exams/sat', moreLabel: 'More SAT practice', aiExam: 'SAT' };
}
