'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import { authFetch } from '../lib/api-client';
import { supabase } from '../lib/supabase';
import { AI_CREDIT_CHANGED } from '../lib/ai-costs.mjs';

const initial = { balance: null, unlimited: false, status: 'loading', error: '' };
const AICreditsContext = createContext({ ...initial, refresh: async () => {} });

export function AICreditsProvider({ children }) {
    const { user } = useAuth();
    const actor = user?.id || '';
    const [state, setState] = useState({ ...initial, owner: '' });
    const owner = useRef(actor), request = useRef(0), alive = useRef(true);
    if (owner.current !== actor) { owner.current = actor; request.current++; }
    const refresh = useCallback(async () => {
        if (!actor || owner.current !== actor) return;
        const version = ++request.current;
        const current = () => alive.current && owner.current === actor && version === request.current;
        try {
            const response = await authFetch('/api/ai-credits', { cache: 'no-store' });
            const data = await response.json();
            if (!response.ok || data.success === false) throw Error(data.error || 'Your balance could not be loaded.');
            if (data.unlimited !== true && (!Number.isSafeInteger(data.balance) || data.balance < 0)) throw Error('Your balance could not be verified.');
            if (current()) setState({ owner: actor, balance: data.balance, unlimited: data.unlimited === true, status: 'ready', error: '' });
        } catch (error) {
            // A failed refresh must never show an old amount as a current balance.
            if (current()) setState({ owner: actor, balance: null, unlimited: false, status: 'error', error: error.message });
        }
    }, [actor]);
    useEffect(() => { alive.current = true; return () => { alive.current = false; request.current++; }; }, []);
    useEffect(() => {
        setState({ ...initial, owner: actor });
        if (!actor) return;
        refresh();
        const changed = () => refresh();
        const visible = () => { if (document.visibilityState === 'visible') refresh(); };
        window.addEventListener(AI_CREDIT_CHANGED, changed);
        window.addEventListener('focus', changed);
        document.addEventListener('visibilitychange', visible);
        const channel = supabase.channel('ai-token-balance-' + actor).on('postgres_changes', { event: '*', schema: 'public', table: 'user_credits', filter: 'user_id=eq.' + actor }, changed).subscribe();
        return () => {
            request.current++;
            window.removeEventListener(AI_CREDIT_CHANGED, changed);
            window.removeEventListener('focus', changed);
            document.removeEventListener('visibilitychange', visible);
            supabase.removeChannel(channel);
        };
    }, [actor, user?.isPremium, user?.role, refresh]);
    const visible = state.owner === actor ? state : initial;
    return <AICreditsContext.Provider value={{ ...visible, refresh }}>{children}</AICreditsContext.Provider>;
}

export function useAICredits() { return useContext(AICreditsContext); }
