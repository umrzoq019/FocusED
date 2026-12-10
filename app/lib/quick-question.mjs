/** One SAT Math question on the homepage, no account needed. The day picks the question, so everyone sees the same one on a given day (Tashkent time). */
const DAY_MS = 86400000;
const TASHKENT_OFFSET_MS = 5 * 3600000;

export const dayNumber = (now = Date.now()) => Math.floor((now + TASHKENT_OFFSET_MS) / DAY_MS);
export const dailyIndex = (size, now = Date.now()) => (size > 0 ? ((dayNumber(now) % size) + size) % size : 0);
export const nextIndex = (index, size) => (size > 0 ? (index + 1) % size : 0);
export const isCorrectChoice = (question, option) => option === question.answer;
