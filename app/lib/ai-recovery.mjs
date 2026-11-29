import { providerRetryDelayMs, isDailyQuota } from './ai-errors.mjs';

// Google's per-minute limits are shared by every user of one API key, so a burst of
// requests can briefly exhaust it. Instead of failing the person's request, wait out a
// short provider-requested delay once, try the optional AI_FALLBACK_MODEL, and retry a
// transient server error once. A daily quota is never waited on.
export const MAX_RATE_WAIT_MS = 20_000;
const statusOf = error => { const cause = error?.lastError || error?.cause || error; return Number(cause?.statusCode || cause?.status); };
const pause = (ms, signal) => new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const onAbort = () => { clearTimeout(timer); reject(signal.reason); };
    const timer = setTimeout(() => { signal?.removeEventListener('abort', onAbort); resolve(); }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
});

export async function withRateLimitRecovery(run, { model, fallbackModel = process.env.AI_FALLBACK_MODEL, signal, wait = pause } = {}) {
    try { return await run(model); }
    catch (error) {
        const status = statusOf(error);
        if (status >= 500) { await wait(1000, signal); return run(model); }
        if (status !== 429 || isDailyQuota(error)) throw error;
        const fallback = fallbackModel?.replace(/^models\//, '');
        if (fallback && fallback !== model) {
            try { return await run(fallback); } catch (second) { if (statusOf(second) !== 429) throw second; }
        }
        const delay = providerRetryDelayMs(error);
        if (delay === null || delay > MAX_RATE_WAIT_MS) throw error;
        await wait(delay + 250, signal);
        return run(model);
    }
}
