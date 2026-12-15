import { authFetch } from './api-client';

/** Sends every gradable question of a submitted practice test; blanks count as attempts. */
export async function sendPracticeXp(exam, answers = {}) {
    const payload = Object.fromEntries((exam?.questions || []).filter(question => question.type !== 'written').slice(0, 120)
        .map(question => [question.id, typeof answers[question.id] === 'string' ? answers[question.id].slice(0, 1000) : '']));
    if (!Object.keys(payload).length) return null;
    const response = await authFetch('/api/practice-xp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ answers: payload }) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success) throw new Error(data.error || 'Practice XP could not be saved.');
    return data;
}
