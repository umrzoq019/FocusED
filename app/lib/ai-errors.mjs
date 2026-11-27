// Provider errors can include request URLs and credentials. Return fixed, useful
// messages instead of forwarding an SDK error to the browser or logs.
function providerCause(error) { return error?.lastError || error?.cause || error; }

// How long the provider asked us to wait before retrying a rate-limited call, in
// milliseconds, or null when it did not say. Reads the Retry-After header and the
// retryDelay / "retry in Ns" hints that Google includes in a 429 body.
export function providerRetryDelayMs(error) {
    const cause = providerCause(error), headers = cause?.responseHeaders || {};
    const header = Number(headers['retry-after'] ?? headers['Retry-After']);
    if (Number.isFinite(header) && header >= 0) return Math.ceil(header * 1000);
    const body = String(cause?.responseBody || '');
    const hint = body.match(/"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/) || body.match(/retry in (\d+(?:\.\d+)?)s/i);
    return hint ? Math.ceil(Number(hint[1]) * 1000) : null;
}

// A daily allowance does not recover by waiting a minute; a per-minute one does.
export function isDailyQuota(error) { return /PerDay|per day|daily/i.test(String(providerCause(error)?.responseBody || '')); }

export function describeAIError(error) {
    const cause = providerCause(error);
    const status = Number(cause?.statusCode || cause?.status);
    if (status === 401 || status === 403) return { status: 503, message: 'The AI provider rejected its credentials or access. Ask an administrator to check AI Settings.' };
    if (status === 404) return { status: 503, message: 'The configured AI model is unavailable. Ask an administrator to select an available model in AI Settings.' };
    if (status === 429) {
        if (isDailyQuota(error)) return { status: 503, message: 'The AI provider quota or rate limit for today has been reached. Please try again tomorrow or ask an administrator to check provider usage.' };
        const wait = providerRetryDelayMs(error);
        return { status: 503, message: 'The AI provider quota or rate limit has been reached' + (wait && wait <= 300_000 ? ', so the service is busy. Please retry in about ' + Math.max(1, Math.ceil(wait / 1000)) + ' seconds.' : '. Please retry shortly or ask an administrator to check provider usage.') };
    }
    if (status === 400) return { status: 503, message: 'The configured AI model does not support this request. Ask an administrator to check the model and document support in AI Settings.' };
    if (status >= 500) return { status: 503, message: 'The AI provider is temporarily unavailable or busy. Please retry shortly. For submitted papers, your teacher can review the saved work.' };
    if (['AbortError', 'TimeoutError', 'APIConnectionTimeoutError'].includes(cause?.name) || ['AbortError', 'TimeoutError'].includes(error?.name)) return { status: 504, message: 'The AI request timed out. Please retry. For submitted papers, your teacher can review the saved work.' };
    return { status: 502, message: 'The AI provider could not complete this request. Please retry or ask an administrator to check AI Settings.' };
}
