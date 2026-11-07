import { supabase } from './supabase';
import { AI_CREDIT_CHANGED, isAICreditRequest } from './ai-costs.mjs';

export async function authFetch(url, options = {}) {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error || !session?.access_token) throw new Error('Please sign in again to continue.');
    const headers = new Headers(options.headers);
    headers.set('Authorization', `Bearer ${session.access_token}`);
    try { return await fetch(url, { ...options, headers }); }
    finally {
        if (typeof window !== 'undefined' && isAICreditRequest(url)) window.dispatchEvent(new Event(AI_CREDIT_CHANGED));
    }
}

export async function apiRequest(url, body) {
    const response = await authFetch(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
    const data = await response.json();
    if (!response.ok || data.success === false) throw new Error(data.error || 'The request could not be completed.');
    return data;
}
