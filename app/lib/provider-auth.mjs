export const OAUTH_PROVIDERS = ['google', 'github', 'apple'];
// Phone integration is deferred at the user's request. Enabling the SMS provider
// alone must not expose a flow before phone-only profiles and session races are verified.
export const PHONE_SIGN_IN_READY = false;

export function normalizePhone(value) {
    const phone = String(value || '').replace(/[\s().-]/g, '');
    if (!/^\+[1-9]\d{7,14}$/.test(phone)) throw new Error('Enter a phone number with its country code, for example +998901234567.');
    return phone;
}

export function safeAuthDestination(value) {
    if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || /[\\\u0000-\u001f]/.test(value)) return '/dashboard';
    try {
        const url = new URL(value, 'https://focused.invalid');
        if (url.origin !== 'https://focused.invalid' || /^\/(?:login|register|auth\/callback)(?:\/|$)/.test(url.pathname)) return '/dashboard';
        // Telegram's signed launch payload may contain personal information.
        // Keep it in the initial fragment, never in a login URL/query or saved return link.
        if (/(?:^#|&)tgWebApp[A-Za-z]*=/.test(url.hash)) url.hash = '';
        for (const key of [...url.searchParams.keys()]) if (/^tgWebApp/i.test(key)) url.searchParams.delete(key);
        return url.pathname + url.search + url.hash;
    } catch { return '/dashboard'; }
}

export function publicProviderSettings(settings) {
    return { providers: Object.fromEntries(OAUTH_PROVIDERS.map(provider => [provider, settings?.external?.[provider] === true])), phone: PHONE_SIGN_IN_READY && settings?.phone_enabled === true };
}
