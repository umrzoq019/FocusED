// FocusED credits are the platform's AI tokens, not a model's input/output tokens.
// Both the server debit and the price shown beside an action use this policy.
export const AI_COSTS = Object.freeze({ chat: 1, objective: 0, grade: 2, writing: 2, speaking: 2, plan: 1, university: 1, answerKey: 2 });
// Fallback only: the live monthly amount comes from the plan settings (-1 means unlimited).
export const AI_CREDIT_MONTHLY_ALLOWANCE = 30;
export const AI_CREDIT_CHANGED = 'focused:ai-credits-changed';
export const AI_CREDIT_ENDPOINTS = new Set(['/api/chat', '/api/generate-exam', '/api/grade-paper', '/api/ielts-writing-feedback', '/api/ielts-speaking-feedback', '/api/generate-plan', '/api/university-recommend', '/api/redeem-promo', '/api/mock-answer-key']);

export function aiCost(feature, difficulty = 'medium') {
    if (feature === 'exam') return difficulty === 'hard' ? 5 : difficulty === 'medium' ? 3 : 1;
    if (!Object.hasOwn(AI_COSTS, feature)) throw new Error('Unknown AI feature');
    return AI_COSTS[feature];
}

export function effectiveAICredits(profile, row, now = new Date(), monthlyAllowance = AI_CREDIT_MONTHLY_ALLOWANCE) {
    if (profile?.role === 'admin' || profile?.is_premium || monthlyAllowance < 0) return { balance: null, unlimited: true };
    const monthStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1);
    const reset = row?.last_reset_date ? new Date(row.last_reset_date).getTime() : null;
    // Prize credits (weekly contest) do not reset; they are spent after the monthly credits.
    const bonus = row?.bonus_credits === undefined || row?.bonus_credits === null ? 0 : Number(row.bonus_credits);
    if (!Number.isSafeInteger(bonus) || bonus < 0) throw new Error('Invalid AI credit balance');
    if (!row || reset !== null && Number.isFinite(reset) && reset < monthStart) return { balance: monthlyAllowance + bonus, bonus, unlimited: false };
    const monthly = Number(row.credits);
    if (!Number.isSafeInteger(monthly) || monthly < 0 || row.credits === null || row.credits === undefined) throw new Error('Invalid AI credit balance');
    return { balance: monthly + bonus, bonus, unlimited: false };
}

export function isAICreditRequest(url) {
    try { return AI_CREDIT_ENDPOINTS.has(new URL(url, 'https://focused.invalid').pathname); }
    catch { return false; }
}
