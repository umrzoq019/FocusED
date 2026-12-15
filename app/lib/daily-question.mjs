// The dashboard's Daily Question: one question per Tashkent day, a streak of
// consecutive days answered, stored per account on this browser.
import { dayNumber } from './quick-question.mjs';

export const dailyKey = actor => `focused_daily_question_v1:${actor}`;

export function readDaily(storage, actor) {
    try {
        const raw = storage.getItem(dailyKey(actor));
        const value = raw && raw.length < 2000 ? JSON.parse(raw) : null;
        if (!value || typeof value !== 'object') return { day: null, picked: null, streak: 0, best: 0 };
        return {
            day: Number.isInteger(value.day) ? value.day : null,
            picked: typeof value.picked === 'string' ? value.picked.slice(0, 400) : null,
            streak: Number.isInteger(value.streak) && value.streak > 0 ? value.streak : 0,
            best: Number.isInteger(value.best) && value.best > 0 ? value.best : 0,
        };
    } catch { return { day: null, picked: null, streak: 0, best: 0 }; }
}

/** Today's view of the saved state: yesterday's streak survives until a day is missed. */
export function dailyView(state, now = Date.now()) {
    const today = dayNumber(now);
    const answeredToday = state.day === today && state.picked !== null;
    const alive = state.day === today || state.day === today - 1;
    return { today, answeredToday, picked: answeredToday ? state.picked : null, streak: alive ? state.streak : 0, best: state.best };
}

/** Records today's answer once; answering again on the same day changes nothing. */
export function answerDaily(state, picked, now = Date.now()) {
    const view = dailyView(state, now);
    if (view.answeredToday) return state;
    const streak = state.day === view.today - 1 ? view.streak + 1 : 1;
    return { day: view.today, picked: String(picked).slice(0, 400), streak, best: Math.max(state.best || 0, streak) };
}

export function saveDaily(storage, actor, state) {
    try { storage.setItem(dailyKey(actor), JSON.stringify(state)); return true; } catch { return false; }
}
