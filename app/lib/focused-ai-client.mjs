import { readMistakes } from './mistake-log.mjs';
import { readPracticeRecall } from './practice-recall.mjs';
import { readCoachAttempts } from './coach-attempts.mjs';

// Opens FocusED AI from anywhere on the page with a mode and a question context.
export const FOCUSED_AI_EVENT = 'focused-ai:ask';

export const FOCUSED_AI_PENDING = 'focused-ai:pending';
let listeners = 0;
export const markFocusedAIListening = on => { listeners = Math.max(0, listeners + (on ? 1 : -1)); };

/** Opens the panel on this page, or hands the request to /assistant when no panel is mounted. */
export function askFocusedAI(detail, { navigate } = {}) {
    if (typeof window === 'undefined') return false;
    if (listeners > 0) { window.dispatchEvent(new CustomEvent(FOCUSED_AI_EVENT, { detail })); return true; }
    try { window.sessionStorage.setItem(FOCUSED_AI_PENDING, JSON.stringify({ ...detail, at: Date.now() })); } catch { /* storage unavailable */ }
    navigate?.('/assistant');
    return true;
}

/** Reads (once) a request handed over by askFocusedAI within the last five minutes. */
export function takePendingAsk(storage) {
    try {
        const raw = storage.getItem(FOCUSED_AI_PENDING);
        storage.removeItem(FOCUSED_AI_PENDING);
        const value = raw && raw.length < 60000 ? JSON.parse(raw) : null;
        return value && Date.now() - Number(value.at) < 300000 ? value : null;
    } catch { return null; }
}

/** The learner's own on-device practice record, summarised for the weakness coach. */
export function localStudyRecord(storage, actor) {
    if (!storage || !actor) return { recall: [], attempts: [] };
    const recall = readPracticeRecall(storage, actor).slice(0, 60).map(row => ({ subject: row.subject, domain: row.domain }));
    const satMissed = readMistakes(storage, actor).slice(0, 60).map(item => ({ subject: item.k === 'math' ? 'SAT Math' : 'SAT Reading and Writing', domain: item.d || 'Mixed' }));
    const attempts = readCoachAttempts(storage, actor).map(({ title, score, total, weakest }) => ({ title, score, total, weakest }));
    return { recall: [...recall, ...satMissed], attempts };
}
