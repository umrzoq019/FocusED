import { supabase } from './supabase';
import { AI_CREDIT_CHANGED, isAICreditRequest } from './ai-costs.mjs';
import { TUTOR_STREAM_TYPE, readTutorStream } from './tutor-stream.mjs';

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

export async function apiRequest(url, body, { signal, onDelta } = {}) {
    const timeout = onDelta ? AbortSignal.timeout(63_000) : undefined;
    const headers = { 'Content-Type': 'application/json' };
    if (onDelta) headers.Accept = TUTOR_STREAM_TYPE;
    try {
        const response = await authFetch(url, {
            method: 'POST', headers, body: JSON.stringify(body),
            signal: signal && timeout ? AbortSignal.any([signal, timeout]) : signal || timeout,
        });
        if (response.ok && onDelta && response.headers.get('content-type')?.includes(TUTOR_STREAM_TYPE)) {
            return await readTutorStream(response.body, onDelta);
        }
        const data = await response.json();
        if (!response.ok || data.success === false) throw new Error(data.error || 'The request could not be completed.');
        return data;
    } catch (error) {
        if (timeout?.aborted) throw new Error('The tutor response timed out. Please retry.');
        throw error;
    } finally {
        if (onDelta && typeof window !== 'undefined') window.dispatchEvent(new Event(AI_CREDIT_CHANGED));
    }
}
