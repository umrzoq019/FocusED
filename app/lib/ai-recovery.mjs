import { providerRetryDelayMs, isDailyQuota } from './ai-errors.mjs';

// Google's limits are per model and per API key, so every user of the key shares them.
// When a request hits a limit, instead of failing the person's request:
//   1. a server error is retried once on the same model;
//   2. a rate limit (per-minute or daily), an unavailable model or a busy server moves on
//      to the next fallback model, which has its own allowance;
//   3. if every model is rate limited per minute, a short provider-requested delay is waited
//      out once and the first model is tried again. A daily quota is never waited on.
export const MAX_RATE_WAIT_MS = 20_000;
const statusOf = error => { const cause = error?.lastError || error?.cause || error; return Number(cause?.statusCode || cause?.status); };
const canTryAnotherModel = status => status === 429 || status === 404 || status >= 500;
const cleanName = value => String(value ?? '').trim().replace(/^models\//, '');
const pause = (ms, signal) => new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const onAbort = () => { clearTimeout(timer); reject(signal.reason); };
    const timer = setTimeout(() => { signal?.removeEventListener('abort', onAbort); resolve(); }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
});

export async function withRateLimitRecovery(run, { model, fallbackModel = process.env.AI_FALLBACK_MODEL, fallbackModels = [], signal, wait = pause, onFallback } = {}) {
    const fallbacks = [...new Set([...fallbackModels, fallbackModel].map(cleanName).filter(Boolean))].filter(name => name !== model);
    let failure;
    try { return await run(model); } catch (error) { failure = error; }
    let status = statusOf(failure);
    if (status >= 500) {
        await wait(1000, signal);
        try { return await run(model); } catch (retry) { failure = retry; status = statusOf(retry); }
    }
    if (!canTryAnotherModel(status)) throw failure;
    for (const next of fallbacks) {
        signal?.throwIfAborted?.();
        try {
            const result = await run(next);
            onFallback?.({ from: model, to: next, status });
            return result;
        } catch (error) { if (!canTryAnotherModel(statusOf(error))) throw error; }
    }
    if (status !== 429 || isDailyQuota(failure)) throw failure;
    const delay = providerRetryDelayMs(failure);
    if (delay === null || delay > MAX_RATE_WAIT_MS) throw failure;
    await wait(delay + 250, signal);
    return run(model);
}
