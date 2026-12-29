// FocusED full SAT practice tests: one Reading and Writing module plus one Math module, numbered in the order
// they were added. Dates are the day each test was published on FocusED (from the repository history).
// These are original FocusED questions, not questions from a real SAT sitting: College Board does not
// publish live SAT papers for free reuse. Official practice tests are in College Board's Bluebook app.
export const SAT_PRACTICE_TESTS = Object.freeze([
    { number: 1, added: '2026-12-13', rw: '/mock-exams/sat-modules?section=reading-writing', math: '/mock-exams/sat-modules?section=math', note: 'Built from the published question bank' },
    { number: 2, added: '2026-12-13', rw: '/mock-exams/sat-rw-module-2', math: '/mock-exams/sat-math-module-2' },
    { number: 3, added: '2026-12-13', rw: '/mock-exams/sat-rw-module-3', math: '/mock-exams/sat-math-module-3' },
    { number: 4, added: '2026-12-13', rw: '/mock-exams/sat-rw-module-4', math: '/mock-exams/sat-math-module-4' },
    { number: 5, added: '2026-12-15', rw: '/mock-exams/sat-rw-module-5', math: '/mock-exams/sat-math-module-5' },
    { number: 6, added: '2026-12-15', rw: '/mock-exams/sat-rw-module-6', math: '/mock-exams/sat-math-module-6', note: 'Reading and Writing module added 17 December 2026' },
    { number: 7, added: '2026-12-17', rw: '/mock-exams/sat-rw-module-7', math: '/mock-exams/sat-math-module-7' },
    { number: 8, added: '2026-12-17', rw: '/mock-exams/sat-rw-module-8', math: '/mock-exams/sat-math-module-8' },
    { number: 9, added: '2026-12-28', rw: null, math: '/mock-exams/sat-math-module-9', note: 'Math-only practice set' },
    { number: 10, added: '2026-12-28', rw: null, math: '/mock-exams/sat-math-module-10', note: 'Math-only practice set' },
    { number: 11, added: '2026-12-28', rw: null, math: '/mock-exams/sat-math-module-11', note: 'Math-only practice set' },
]);

export const OFFICIAL_SAT_PRACTICE = 'https://satsuite.collegeboard.org/practice/practice-tests/bluebook';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const practiceTestDate = iso => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
/** Newest first, as students look for the latest test. */
export const practiceTestsNewestFirst = () => [...SAT_PRACTICE_TESTS].sort((a, b) => b.added.localeCompare(a.added) || b.number - a.number);
