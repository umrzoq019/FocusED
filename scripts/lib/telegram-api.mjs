const METHODS = new Set(['getMe', 'getChat', 'getChatMember', 'getWebhookInfo', 'getMyCommands', 'getMyDescription', 'getMyShortDescription', 'getChatMenuButton', 'setMyCommands', 'setMyDescription', 'setMyShortDescription', 'setChatMenuButton', 'setWebhook', 'sendMessage', 'sendPoll', 'answerCallbackQuery']);

// Errors omit request URLs, tokens, response bodies and chat identifiers.
export async function telegramRequest(token, method, payload = {}, { fetchImpl = fetch } = {}) {
    if (!token || !METHODS.has(method)) throw new Error('Telegram request configuration is invalid.');
    let response;
    try {
        response = await fetchImpl(`https://api.telegram.org/bot${token}/${method}`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: AbortSignal.timeout(15000),
        });
    } catch { throw new Error(`Telegram ${method} could not be reached.`); }
    let data;
    try { data = await response.json(); } catch { throw new Error(`Telegram ${method} returned an invalid response.`); }
    if (data?.ok === false && Number.isInteger(data.error_code) && data.error_code >= 400 && data.error_code < 500) {
        const error = new Error(`Telegram ${method} was rejected (HTTP ${response.status}).`);
        error.telegramRejected = true;
        throw error;
    }
    if (!response.ok || !data || typeof data !== 'object' || Array.isArray(data) || data.ok !== true) throw new Error(`Telegram ${method} was not accepted (HTTP ${response.status}).`);
    return data.result;
}
