'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { authFetch } from '../lib/api-client';
import { emptyApplicantWorkspace, normalizeApplicantWorkspace } from '../lib/university-workspace.mjs';

async function request(url, options = {}) {
    const response = await authFetch(url, { cache: 'no-store', ...options });
    let result;
    try { result = await response.json(); } catch { throw new Error('The server could not return your workspace. Please retry.'); }
    if (!response.ok || result.success !== true) throw new Error(result.error || 'Your private workspace could not be saved.');
    return result;
}
export default function useApplicantWorkspace(user) {
    const [workspace, setWorkspace] = useState(null);
    const [draft, setDraft] = useState(emptyApplicantWorkspace);
    const [dirty, setDirty] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const mounted = useRef(false), actor = useRef({ id: user?.id }), working = useRef(false), draftRef = useRef(draft), dirtyRef = useRef(dirty), loadGeneration = useRef(0);
    if (actor.current.id !== user?.id) actor.current = { id: user?.id };
    useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
    const active = identity => mounted.current && actor.current === identity;
    const accept = (next, savedSection) => {
        const retained = savedSection ? dirtyRef.current.filter(section => section !== savedSection) : dirtyRef.current;
        const payload = normalizeApplicantWorkspace(next.payload);
        for (const section of retained) payload[section] = draftRef.current[section];
        setWorkspace(next); draftRef.current = payload; setDraft(payload); dirtyRef.current = retained; setDirty(retained);
    };
    const reload = useCallback(async () => {
        const identity = actor.current;
        if (!identity.id || working.current) return;
        const generation = ++loadGeneration.current;
        const current = () => active(identity) && generation === loadGeneration.current;
        setLoading(true); setError('');
        try {
            const result = await request('/api/applicant-workspace');
            if (current()) { dirtyRef.current = []; setDirty([]); accept(result.workspace); setNotice(''); }
        } catch (error) { if (current()) setError(error.message); }
        finally { if (current()) setLoading(false); }
    }, []);
    useEffect(() => {
        working.current = false; setBusy(false); setWorkspace(null); setError(''); setNotice(''); dirtyRef.current = []; setDirty([]); draftRef.current = emptyApplicantWorkspace(); setDraft(draftRef.current);
        if (user?.id) reload(); else setLoading(false);
    }, [user?.id, reload]);
    useEffect(() => {
        const warn = event => { event.preventDefault(); event.returnValue = ''; };
        if (dirty.length) window.addEventListener('beforeunload', warn);
        return () => window.removeEventListener('beforeunload', warn);
    }, [dirty.length]);
    const change = (section, value) => {
        if (!workspace || loading || working.current) return;
        const nextValue = typeof value === 'function' ? value(draftRef.current[section]) : value;
        const next = { ...draftRef.current, [section]: nextValue }; draftRef.current = next; setDraft(next);
        const pending = [...new Set([...dirtyRef.current, section])]; dirtyRef.current = pending; setDirty(pending); setNotice('');
    };
    const run = async (fn, section, message) => {
        if (!workspace || loading || working.current) return false;
        const identity = actor.current; working.current = true; setBusy(true); setError(''); setNotice('');
        try {
            const result = await fn(workspace.version);
            if (!active(identity)) return false;
            if (result.workspace) accept(result.workspace, section);
            setNotice(result.warning || message || 'Saved to your private workspace.');
            return result;
        } catch (error) { if (active(identity)) setError(error.message); return false; }
        finally { if (active(identity)) { working.current = false; setBusy(false); } }
    };
    const save = section => run(version => request('/api/applicant-workspace', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ section, value: draftRef.current[section], version }) }), section);
    const upload = (file, category) => run(version => { const form = new FormData(); form.set('file', file); form.set('category', category); form.set('version', String(version)); return request('/api/applicant-documents', { method: 'POST', body: form }); }, 'documents', 'Document uploaded to private storage.');
    const removeDocument = id => run(version => request('/api/applicant-documents', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, version }) }), 'documents', 'Private document removed.');
    const download = id => run(() => request('/api/applicant-documents', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, action: 'download' }) }), null, 'Your download is ready.');
    return { workspace, draft, dirty, loading, busy, error, notice, change, save, upload, removeDocument, download, reload };
}
