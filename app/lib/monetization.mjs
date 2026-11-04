export const DEFAULT_PLAN = Object.freeze({ monthly_uzs:100000, annual_uzs:1000000, free_creator:5, free_checker:5, premium_creator:30, premium_checker:50, free_courses:2 });
export function planConfig(value = {}) {
    return Object.fromEntries(Object.entries(DEFAULT_PLAN).map(([key,fallback]) => [key, Number.isInteger(Number(value[key])) && Number(value[key]) >= 0 && Number(value[key]) <= (key.endsWith('_uzs') ? 100000000 : 1000) ? Number(value[key]) : fallback]));
}
export function normalizePromo(input) {
    const code = String(input.code || '').trim().toUpperCase();
    if (!/^[A-Z0-9][A-Z0-9_-]{2,39}$/.test(code)) throw new Error('Use a 3–40 character code containing letters, numbers, underscores or hyphens.');
    const kind = input.kind;
    if (!['percent','fixed','free_months'].includes(kind)) throw new Error('Choose a percentage, UZS discount or free months.');
    const amount = Number(input.amount), maxUses = Number(input.max_uses);
    if (!Number.isInteger(amount) || amount < 1 || amount > (kind === 'percent' ? 100 : kind === 'free_months' ? 24 : 100000000)) throw new Error('Enter a valid discount amount.');
    if (!Number.isInteger(maxUses) || maxUses < 1 || maxUses > 100000) throw new Error('Limit the code to 1–100,000 accounts.');
    const starts = new Date(input.starts_at), ends = new Date(input.ends_at);
    if (!Number.isFinite(+starts) || !Number.isFinite(+ends) || +ends <= +starts) throw new Error('Provide a valid start and end date.');
    if (!['monthly','annual','both'].includes(input.plan_scope)) throw new Error('Choose monthly, annual or both plans.');
    return { code,kind,amount,max_uses:maxUses,starts_at:starts.toISOString(),ends_at:ends.toISOString(),plan_scope:input.plan_scope,enabled:input.enabled !== false };
}
export function discountedPrice(price, promo) {
    if (!Number.isInteger(price) || price < 0) throw new Error('Invalid price.');
    if (!promo) return price;
    if (promo.kind === 'free_months') return 0;
    return Math.max(0,promo.kind === 'percent' ? price-Math.round(price*promo.amount/100) : price-promo.amount);
}
export function formatUZS(value) { return `${Number(value).toLocaleString('en-US')} UZS`; }
