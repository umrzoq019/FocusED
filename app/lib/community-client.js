'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { authFetch } from './api-client';
import { supabase } from './supabase';

export async function communityRequest(url, { method = 'GET', body, authenticated = false, signal } = {}) {
  const options = { method, signal, cache: 'no-store', ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}) };
  const result = await (authenticated ? authFetch(url, options) : fetch(url, options));
  let data; try { data = await result.json(); } catch { throw new Error('The server response could not be read. Please retry.'); }
  if (!result.ok || data.success !== true) throw new Error(data.error || 'The change could not be completed. Please retry.');
  return data;
}
export function useCommunityResource(url, { poll = 0, realtime = false } = {}) {
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState(null), [loading, setLoading] = useState(false), [error, setError] = useState(''), [refreshKey, setRefreshKey] = useState(0);
  const identity = `${user?.id || ''}:${user?.role || ''}:${user?.isPrimaryAdmin === true}:${JSON.stringify(user?.adminPermissions ?? null)}`;
  const key = `${identity}:${url || ''}`;
  const current = useRef(key); current.current = key;
  const prior = useRef(key);
  const revision = useRef(0);
  useEffect(() => {
    if (prior.current !== key) { setData(null); setError(''); prior.current = key; }
    if (!url || authLoading) { setLoading(false); return; }
    let disposed = false, controller = null, sequence = 0, inFlight = false, queued = false;
    const load = async (quiet = false) => {
      if (quiet && document.hidden) return;
      if (quiet && inFlight) { queued = true; return; }
      controller?.abort(); controller = new AbortController(); const generation = ++sequence, requestedRevision = revision.current;
      inFlight = true;
      if (!quiet) setLoading(true);
      try {
        const result = await communityRequest(url, { authenticated: Boolean(user), signal: controller.signal });
        if (!disposed && current.current === key && generation === sequence && requestedRevision === revision.current) { setData(result); setError(''); }
      } catch (failure) { if (!disposed && current.current === key && generation === sequence && requestedRevision === revision.current && failure.name !== 'AbortError') setError(failure.message); }
      finally {
        if (!disposed && current.current === key && generation === sequence) {
          inFlight = false;
          if (requestedRevision === revision.current) setLoading(false);
          if (queued) { queued = false; load(true); }
        }
      }
    };
    load(); const focus = () => load(true); window.addEventListener('focus', focus);
    const timer = poll ? setInterval(() => load(true), poll) : null;
    let channel = null, debounce = null;
    if (realtime) {
      const parameters = new URL(url, window.location.origin).searchParams, view = parameters.get('view');
      const table = { groups:'community_spaces',messages:'community_messages',notices:'community_notices' }[view];
      const groupId = parameters.get('groupId');
      if (table && (view !== 'messages' || /^[a-zA-Z0-9_-]{1,200}$/.test(groupId || ''))) {
        const refreshFromChange = () => { if (debounce) clearTimeout(debounce); debounce = setTimeout(() => load(true), 180); };
        channel = supabase.channel(`focused-public-community-${Math.random().toString(36).slice(2)}`).on('postgres_changes', { event:'*',schema:'public',table,...(view === 'messages' ? { filter:`group_id=eq.${groupId}` } : {}) }, refreshFromChange).subscribe();
      }
    }
    return () => { disposed = true; controller?.abort(); if (timer) clearInterval(timer); if (debounce) clearTimeout(debounce); if (channel) supabase.removeChannel(channel); window.removeEventListener('focus', focus); };
  }, [key, authLoading, refreshKey, poll, realtime]);
  return { data: prior.current === key ? data : null, loading, error: prior.current === key ? error : '',
    refresh: useCallback(() => { revision.current++; setRefreshKey(value => value + 1); }, []),
    apply: useCallback(update => {
      if (current.current !== key) return;
      revision.current++;
      setData(previous => current.current === key ? update(previous) : previous);
      setLoading(false);
    }, [key]) };
}
export function useCommunityAction() {
  const { user } = useAuth();
  const identity = `${user?.id || ''}:${user?.role || ''}:${user?.isPrimaryAdmin === true}:${JSON.stringify(user?.adminPermissions ?? null)}`;
  const current = useRef(identity); current.current = identity;
  const controller = useRef(null), running = useRef(false);
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [notice, setNotice] = useState('');
  useEffect(() => { controller.current?.abort(); controller.current = null; running.current = false; setBusy(false); setError(''); setNotice(''); return () => controller.current?.abort(); }, [identity]);
  async function run(body, { url = '/api/community', method = 'POST', success = '' } = {}) {
    if (running.current) return null;
    const expected = identity; running.current = true; setBusy(true); setError(''); setNotice('');
    const operation = new AbortController(); controller.current = operation;
    try {
      const result = await communityRequest(url, { method, body, authenticated: true, signal: operation.signal });
      if (current.current !== expected || controller.current !== operation) return null;
      setNotice(success); return result;
    } catch (failure) { if (current.current === expected && controller.current === operation && failure.name !== 'AbortError') setError(failure.message); return null; }
    finally { if (current.current === expected && controller.current === operation) { running.current = false; controller.current = null; setBusy(false); } }
  }
  return { run, busy, error, notice, clear: () => { setError(''); setNotice(''); } };
}
