'use client';
import { uiLocale } from '../lib/ui-locale.mjs';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { authFetch } from '../lib/api-client';
import { canJoinClassSession, classSessionState } from '../lib/classroom-sessions.mjs';
import styles from './classroom-sessions.module.css';

function localInput(value) {
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return '';
    return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}
function freshForm() {
    const starts = Math.ceil((Date.now() + 30 * 60_000) / (15 * 60_000)) * 15 * 60_000;
    return { title: '', description: '', meetingUrl: '', startsAt: localInput(starts), endsAt: localInput(starts + 60 * 60_000), status: 'scheduled' };
}
function readableTime(value) {
    const date = new Date(value);
    return Number.isFinite(date.getTime()) ? date.toLocaleString(uiLocale(), { dateStyle: 'medium', timeStyle: 'short' }) : 'Time unavailable';
}
async function request(method, body, signal) {
    const response = await authFetch('/api/classroom-sessions', { method, signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    let result;
    try { result = await response.json(); } catch { throw new Error('Sessions could not be loaded or saved. Please try again.'); }
    if (!response.ok || result.success !== true) throw new Error(result.error || 'Sessions could not be loaded or saved. Please try again.');
    return result;
}

/** Only mount after the classroom is available. canManage is a presentation gate;
 * every read and mutation is independently authorized by the API and native RLS. */
export default function ClassroomSessions({ classId, canManage = false }) {
    const { user, loading: authLoading } = useAuth();
    const [sessions, setSessions] = useState([]);
    const [scope, setScope] = useState('upcoming');
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [serverCanManage, setServerCanManage] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [busy, setBusy] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(null);
    const [deleteId, setDeleteId] = useState(null);
    const [refresh, setRefresh] = useState(0);
    const [now, setNow] = useState(Date.now());
    const [timezone, setTimezone] = useState('your local timezone');
    const generation = useRef(0);
    const mutation = useRef(null);
    const identity = `${user?.authUserId || ''}:${user?.id || ''}:${user?.role || ''}:${user?.isPrimaryAdmin === true}:${JSON.stringify(user?.adminPermissions || null)}:${classId || ''}:${canManage}`;
    const available = !authLoading && Boolean(user && classId) && ['student', 'teacher', 'admin'].includes(user.role);
    const editable = available && canManage && serverCanManage;

    useEffect(() => {
        generation.current += 1;
        mutation.current?.abort();
        mutation.current = null;
        setSessions([]); setScope('upcoming'); setPage(1); setHasMore(false); setServerCanManage(false);
        setForm(null); setEditing(null); setDeleteId(null); setBusy(false); setError(''); setNotice('');
        return () => { generation.current += 1; mutation.current?.abort(); mutation.current = null; };
    }, [identity]);
    useEffect(() => { setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone || 'your local timezone'); }, []);
    useEffect(() => {
        if (!available) return;
        let active = true;
        const controller = new AbortController();
        const expectedGeneration = generation.current;
        const load = async () => {
            setLoading(true); setError('');
            try {
                const params = new URLSearchParams({ classId, scope, page: String(page) });
                const response = await authFetch(`/api/classroom-sessions?${params}`, { signal: controller.signal });
                const result = await response.json();
                if (!response.ok || result.success !== true || !Array.isArray(result.sessions)) throw new Error(result.error || 'Sessions could not be loaded.');
                if (!active || expectedGeneration !== generation.current) return;
                setSessions(result.sessions); setHasMore(result.hasMore === true); setServerCanManage(result.canManage === true);
                setNow(Date.now());
            } catch (failure) {
                if (active && expectedGeneration === generation.current && failure.name !== 'AbortError') setError(failure.message || 'Sessions could not be loaded. Please try again.');
            } finally { if (active && expectedGeneration === generation.current) setLoading(false); }
        };
        load();
        return () => { active = false; controller.abort(); };
    }, [available, identity, classId, scope, page, refresh]);
    useEffect(() => {
        if (!available) return;
        const update = () => { setNow(Date.now()); if (document.visibilityState === 'visible') setRefresh(value => value + 1); };
        window.addEventListener('focus', update);
        document.addEventListener('visibilitychange', update);
        const timer = window.setInterval(update, 60_000);
        return () => { window.removeEventListener('focus', update); document.removeEventListener('visibilitychange', update); window.clearInterval(timer); };
    }, [available, identity]);

    const mutate = useCallback(async (method, body, message) => {
        if (!available || !editable || mutation.current) return;
        const expectedGeneration = generation.current;
        const controller = new AbortController();
        mutation.current = controller; setBusy(true); setError(''); setNotice('');
        try {
            await request(method, { ...body, classId }, controller.signal);
            if (expectedGeneration !== generation.current) return;
            setNotice(message); setForm(null); setEditing(null); setDeleteId(null); setRefresh(value => value + 1);
        } catch (failure) {
            if (expectedGeneration === generation.current && failure.name !== 'AbortError') setError(failure.message || 'The session could not be saved.');
        } finally {
            if (mutation.current === controller) mutation.current = null;
            if (expectedGeneration === generation.current) setBusy(false);
        }
    }, [available, editable, classId]);

    const edit = session => {
        setEditing(session?.id || null); setDeleteId(null); setError(''); setNotice('');
        setForm(session ? { title: session.title, description: session.description || '', meetingUrl: session.meeting_url,
            startsAt: localInput(session.starts_at), endsAt: localInput(session.ends_at), status: session.status } : freshForm());
    };
    const save = event => {
        event.preventDefault();
        let startsAt, endsAt;
        try { startsAt = new Date(form.startsAt).toISOString(); endsAt = new Date(form.endsAt).toISOString(); }
        catch { setError('Choose a valid start and end time.'); return; }
        mutate(editing ? 'PATCH' : 'POST', { ...form, startsAt, endsAt, ...(editing ? { id: editing } : {}) }, editing ? 'Session updated.' : 'Session scheduled.');
    };
    const change = event => setForm(value => ({ ...value, [event.target.name]: event.target.value }));

    if (!available) return null;
    return <section className={`card ${styles.panel}`} aria-labelledby="classroom-sessions-title">
        <div className={styles.heading}>
            <div><h2 id="classroom-sessions-title">Live class sessions</h2><p>Scheduled meetings open in the teacher’s external meeting service.</p></div>
            {editable && <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={() => edit(null)}>Schedule session</button>}
        </div>
        <p className={styles.timezone}>Times shown in {timezone}. Your meeting provider may require its own account.</p>
        <div className={styles.tabs}>
            <button type="button" className={`btn ${scope === 'upcoming' ? 'btn-primary' : 'btn-outline'} btn-sm`} aria-pressed={scope === 'upcoming'} onClick={() => { setScope('upcoming'); setPage(1); }}>Upcoming</button>
            <button type="button" className={`btn ${scope === 'history' ? 'btn-primary' : 'btn-outline'} btn-sm`} aria-pressed={scope === 'history'} onClick={() => { setScope('history'); setPage(1); }}>Previous sessions</button>
            <button type="button" className="btn btn-ghost btn-sm" disabled={loading || busy} onClick={() => setRefresh(value => value + 1)}>{loading ? 'Refreshing…' : 'Refresh'}</button>
        </div>
        {error && <p role="alert" className={styles.error}>{error}</p>}
        {notice && <p role="status" className={styles.notice}>{notice}</p>}
        {form && editable && <form className={styles.form} onSubmit={save}>
            <h3>{editing ? 'Edit session' : 'Schedule a session'}</h3>
            <label>Session title<input className="input" name="title" required maxLength={160} value={form.title} onChange={change} disabled={busy} /></label>
            <label>Description<textarea className="input" name="description" rows={3} maxLength={4000} value={form.description} onChange={change} disabled={busy} /></label>
            <label>External meeting link<input className="input" type="url" name="meetingUrl" placeholder="https://your-meeting-service.com/meeting" required maxLength={2048} value={form.meetingUrl} onChange={change} disabled={busy} /></label>
            <div className={styles.dates}>
                <label>Starts ({timezone})<input className="input" type="datetime-local" name="startsAt" required value={form.startsAt} onChange={change} disabled={busy} /></label>
                <label>Ends ({timezone})<input className="input" type="datetime-local" name="endsAt" required value={form.endsAt} onChange={change} disabled={busy} /></label>
            </div>
            <label>Status<select className="input" name="status" value={form.status} onChange={change} disabled={busy}><option value="scheduled">Scheduled</option><option value="cancelled">Cancelled</option></select></label>
            <div className={styles.actions}><button className="btn btn-primary btn-sm" disabled={busy}>{busy ? 'Saving…' : 'Save session'}</button><button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={() => { setForm(null); setEditing(null); }}>Close form</button></div>
        </form>}
        {loading && !sessions.length ? <p role="status" className={styles.empty}>Loading classroom sessions…</p> : !sessions.length && !error ? <p className={styles.empty}>{scope === 'upcoming' ? 'No upcoming sessions. Your teacher can schedule the next meeting here.' : 'No previous sessions.'}</p> : null}
        <div className={styles.list}>
            {sessions.map(session => {
                const state = classSessionState(session, now);
                return <article key={session.id} className={styles.session}>
                    <div className={styles.heading}><h3>{session.title}</h3><span className={`${styles.badge} ${state === 'live' ? styles.live : ''}`}>{({ live: 'In progress', upcoming: 'Upcoming', cancelled: 'Cancelled', finished: 'Finished', unavailable: 'Unavailable' })[state]}</span></div>
                    <p className={styles.times}><time dateTime={session.starts_at}>{readableTime(session.starts_at)}</time> – <time dateTime={session.ends_at}>{readableTime(session.ends_at)}</time></p>
                    {session.description && <p className={styles.description}>{session.description}</p>}
                    <div className={styles.actions}>
                        {canJoinClassSession(session, now) && <a className="btn btn-primary btn-sm" href={session.meeting_url} target="_blank" rel="noopener noreferrer">Open meeting link ↗</a>}
                        {editable && <><button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={() => edit(session)}>Edit session</button>
                            {state !== 'finished' && <button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={() => mutate('PATCH', { id: session.id, status: session.status === 'cancelled' ? 'scheduled' : 'cancelled' }, session.status === 'cancelled' ? 'Session rescheduled.' : 'Session cancelled.')}>{session.status === 'cancelled' ? 'Reschedule' : 'Cancel session'}</button>}
                            <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => setDeleteId(session.id)}>Delete session</button></>}
                    </div>
                    {editable && deleteId === session.id && <div className={styles.confirm}><p>Delete this session permanently?</p><div className={styles.actions}><button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={() => mutate('DELETE', { id: session.id }, 'Session deleted.')}>Confirm delete</button><button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => setDeleteId(null)}>Keep session</button></div></div>}
                </article>;
            })}
        </div>
        {(page > 1 || hasMore) && <div className={styles.pagination}><button type="button" className="btn btn-outline btn-sm" disabled={page === 1 || loading} onClick={() => setPage(value => value - 1)}>Previous</button><span>Page {page}</span><button type="button" className="btn btn-outline btn-sm" disabled={!hasMore || loading} onClick={() => setPage(value => value + 1)}>Next</button></div>}
    </section>;
}
