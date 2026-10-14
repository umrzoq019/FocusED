// Provider errors can include request URLs and credentials. Return fixed, useful
// messages instead of forwarding an SDK error to the browser or logs.
export function describeAIError(error) {
    const cause = error?.lastError || error?.cause || error;
    const status = Number(cause?.statusCode || cause?.status);
    if (status === 401 || status === 403) return { status: 503, message: 'The AI provider rejected its credentials or access. Ask an administrator to check AI Settings.' };
    if (status === 404) return { status: 503, message: 'The configured AI model is unavailable. Ask an administrator to select an available model in AI Settings.' };
    if (status === 429) return { status: 503, message: 'The AI provider quota or rate limit has been reached. Please retry later or ask an administrator to check provider usage.' };
    if (status === 400) return { status: 503, message: 'The configured AI model does not support this request. Ask an administrator to check the model and document support in AI Settings.' };
    if (status >= 500) return { status: 503, message: 'The AI provider is temporarily unavailable or busy. Please retry shortly. For submitted papers, your teacher can review the saved work.' };
    if (['AbortError', 'TimeoutError', 'APIConnectionTimeoutError'].includes(cause?.name) || ['AbortError', 'TimeoutError'].includes(error?.name)) return { status: 504, message: 'The AI request timed out. Please retry. For submitted papers, your teacher can review the saved work.' };
    return { status: 502, message: 'The AI provider could not complete this request. Please retry or ask an administrator to check AI Settings.' };
}
