'use client';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { classesCopy, classroomOverview, filterClassrooms } from '../lib/classes-copy.mjs';
import { IconClasses, ArrowRight } from '../components/AppIcons';
import styles from './classes.module.css';

function ClassDialog({ kind, copy, busy, onClose, children }) {
    const dialog = useRef(null);
    const blocked = useRef(busy), close = useRef(onClose);
    blocked.current = busy; close.current = onClose;
    useEffect(() => {
        const prior = document.activeElement, root = dialog.current, overflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        root?.querySelector('input')?.focus();
        const keyboard = event => {
            if (event.key === 'Escape' && !blocked.current) { event.preventDefault(); close.current(); }
            if (event.key !== 'Tab') return;
            const targets = [...(root?.querySelectorAll('button:not(:disabled),input:not(:disabled),a[href]') || [])].filter(element => element.offsetParent !== null);
            const first = targets[0], last = targets.at(-1);
            if (!first) { event.preventDefault(); root?.focus(); }
            else if (event.shiftKey && (document.activeElement === first || !root.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
            else if (!event.shiftKey && (document.activeElement === last || !root.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
        };
        document.addEventListener('keydown', keyboard);
        return () => { document.body.style.overflow = overflow; document.removeEventListener('keydown', keyboard); if (prior?.isConnected) prior.focus(); };
    }, []);
    return <div className={styles.backdrop} onClick={() => !busy && onClose()}>
        <section className={styles.dialog} ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="class-dialog-title" aria-describedby="class-dialog-hint" aria-busy={busy} onClick={event => event.stopPropagation()}>
            <header className={styles.dialogHeader}><h2 id="class-dialog-title">{kind === 'create' ? copy.createTitle : copy.joinTitle}</h2><button type="button" className={styles.close} onClick={onClose} disabled={busy} aria-label={copy.close}>×</button></header>
            <p id="class-dialog-hint" className={styles.dialogHint}>{kind === 'create' ? copy.createHint : copy.joinHint}</p>
            {children}
        </section>
    </div>;
}

export default function ClassesPage() {
    const { user, loading, isAuthenticated } = useAuth();
    const { getMyClasses, createClass, joinClass, loading: dataLoading, dataReady, dataErrors, rolePermissions, refreshData } = useData();
    const { language } = useLanguage();
    const copy = classesCopy[language] || classesCopy.en;
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [search, setSearch] = useState('');
    const [subject, setSubject] = useState('');
    const [view, setView] = useState('all');
    const [modal, setModal] = useState(null);
    const [name, setName] = useState('');
    const [newSubject, setNewSubject] = useState('');
    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [copyStatus, setCopyStatus] = useState('');
    const [notice, setNotice] = useState('');
    const actor = `${user?.id || ''}:${user?.role || ''}:${user?.isPrimaryAdmin === true}:${JSON.stringify(user?.adminPermissions ?? null)}`;
    const actorRef = useRef(actor), operation = useRef(0), busyRef = useRef(false), copyTimer = useRef(null);
    actorRef.current = actor;

    useEffect(() => { setMounted(true); if (typeof window !== 'undefined') setNotice(new URLSearchParams(window.location?.search || '').get('notice') || ''); return () => { operation.current += 1; clearTimeout(copyTimer.current); }; }, []);
    useEffect(() => {
        operation.current += 1; busyRef.current = false;
        setModal(null); setName(''); setNewSubject(''); setCode(''); setError(''); setBusy(false); setCopyStatus(''); setRefreshing(false);
        setSearch(''); setSubject(''); setView('all');
    }, [actor]);
    useEffect(() => { if (mounted && !loading && !isAuthenticated) router.replace('/login?next=' + encodeURIComponent('/classes' + (typeof window === 'undefined' ? '' : window.location?.search || ''))); }, [mounted, loading, isAuthenticated, router]);
    // Invite links (/classes?join=CODE) open the join dialog with the code filled in.
    useEffect(() => {
        if (!mounted || !user || user.role !== 'student' || typeof window === 'undefined') return;
        const invited = new URLSearchParams(window.location.search).get('join');
        if (!invited || !/^[A-Za-z0-9-]{4,16}$/.test(invited)) return;
        window.history.replaceState(null, '', '/classes');
        setCode(invited.toUpperCase()); setError(''); setModal({ kind: 'join', actor });
    }, [mounted, actor]); // eslint-disable-line react-hooks/exhaustive-deps

    const showDialog = kind => { if (!busyRef.current) { setError(''); setModal({ kind, actor }); } };
    const closeDialog = () => { if (!busyRef.current) { setModal(null); setError(''); } };
    const handleSubmit = async event => {
        event.preventDefault();
        if (busyRef.current || modal?.actor !== actorRef.current) return;
        setError('');
        if (modal.kind === 'create' ? !name.trim() || !newSubject.trim() : !/^[A-Z0-9]{6}$/i.test(code.trim())) { setError(modal.kind === 'create' ? copy.required : copy.invalidCode); return; }
        const currentActor = actorRef.current, request = ++operation.current;
        const current = () => currentActor === actorRef.current && request === operation.current;
        busyRef.current = true; setBusy(true);
        try {
            if (modal.kind === 'create') {
                const classroom = await createClass(name.trim(), newSubject.trim());
                if (!classroom?.id) throw new Error(copy.failed);
                if (!current()) return;
                setModal(null); setName(''); setNewSubject(''); router.push(`/classroom/${classroom.id}`);
            } else {
                const result = await joinClass(code.trim().toUpperCase());
                if (!result?.success || !result.classId) throw new Error(result?.error || copy.failed);
                if (!current()) return;
                setModal(null); setCode(''); router.push(`/classroom/${result.classId}`);
            }
        } catch (failure) { if (current()) setError(failure.message || copy.failed); }
        finally { if (current()) { busyRef.current = false; setBusy(false); } }
    };
    const refresh = async () => {
        if (refreshing || dataLoading || busyRef.current) return;
        const currentActor = actorRef.current;
        setRefreshing(true);
        try { await refreshData(); }
        catch { if (currentActor === actorRef.current) setCopyStatus(copy.loadError); }
        finally { if (currentActor === actorRef.current) setRefreshing(false); }
    };
    const copyCode = async value => {
        const currentActor = actorRef.current;
        try { await navigator.clipboard.writeText(value); if (actorRef.current === currentActor) setCopyStatus(copy.copied); }
        catch { if (actorRef.current === currentActor) setCopyStatus(copy.copyFailed); }
        clearTimeout(copyTimer.current); copyTimer.current = setTimeout(() => { if (actorRef.current === currentActor) setCopyStatus(''); }, 4500);
    };

    if (!mounted || loading || !user || !dataReady) return <div className={styles.loading} role="status"><div className="spinner" aria-hidden="true" /><p>{copy.loading}</p></div>;
    const canCreate = user.role === 'admin' ? user.isPrimaryAdmin === true || user.adminPermissions == null || user.adminPermissions.can_manage_classes === true : user.role === 'teacher' && rolePermissions.find(row => row.role === user.role && row.feature_key === 'can_create_class')?.enabled !== false;
    const classrooms = getMyClasses().map(classroom => classroomOverview(classroom, user));
    const teachingCount = classrooms.filter(classroom => classroom.teaching).length;
    const joinedCount = classrooms.length - teachingCount;
    const subjects = [...new Set(classrooms.map(classroom => classroom.subject).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    const activeSubject = subjects.includes(subject) ? subject : '';
    const visible = filterClassrooms(classrooms, { search, subject: activeSubject, view });
    const failures = dataErrors.filter(item => ['classes', 'class_students', 'classroom'].includes(item.table));
    const formatDate = value => new Intl.DateTimeFormat({ en: 'en-GB', uz: 'uz-UZ', ru: 'ru-RU', ko: 'ko-KR', zh: 'zh-CN' }[language] || 'en-GB', { day: 'numeric', month: 'short' }).format(value);
    const clearFilters = () => { setSearch(''); setSubject(''); setView('all'); };

    return <div className={`${styles.page} page-enter`}>
        <header className={styles.header}>
            <div><span className={styles.eyebrow}>{copy.eyebrow}</span><h1>{copy.title}</h1><p>{canCreate ? copy.teachingIntroduction : copy.introduction}</p></div>
            <div className={styles.actions}><button type="button" className="btn btn-outline" onClick={() => showDialog('join')}>{copy.join}</button>{canCreate && <button type="button" className="btn btn-primary" onClick={() => showDialog('create')}><span aria-hidden="true">＋</span>{copy.create}</button>}</div>
        </header>
        <div className={styles.summary}><span><strong>{classrooms.length}</strong> {language === 'en' && classrooms.length === 1 ? 'classroom' : copy.classrooms}</span>{teachingCount > 0 && <span><strong>{teachingCount}</strong> {copy.teaching.toLocaleLowerCase()}</span>}{joinedCount > 0 && <span><strong>{joinedCount}</strong> {copy.joined.toLocaleLowerCase()}</span>}</div>
        {notice === 'classroom-deleted' && <p role="status">The classroom was deleted for everyone, including its assessments and private community.</p>}
        {notice === 'classroom-left' && <p role="status">You left the classroom. Your access to its private community has ended.</p>}
        {failures.length > 0 && <div className={styles.error} role="alert"><span>{copy.loadError}</span><button type="button" className="btn btn-outline btn-sm" onClick={refresh} disabled={refreshing || dataLoading}>{refreshing || dataLoading ? copy.refreshing : copy.retry}</button></div>}
        <p className={styles.copyStatus} role="status" aria-live="polite">{copyStatus}</p>
        {classrooms.length > 0 ? <>
            <div className={styles.toolbar}>
                <div className={styles.search}><label className={styles.srOnly} htmlFor="class-search">{copy.search}</label><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4.5 4.5" /></svg><input id="class-search" type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder={copy.searchPlaceholder} /></div>
                {subjects.length > 1 && <div className={styles.subjectFilter}><label className={styles.srOnly} htmlFor="class-subject">{copy.subject}</label><select id="class-subject" value={activeSubject} onChange={event => setSubject(event.target.value)}><option value="">{copy.allSubjects}</option>{subjects.map(value => <option key={value} value={value}>{value}</option>)}</select></div>}
                <button type="button" className={styles.refresh} aria-label={copy.retry} title={copy.retry} onClick={refresh} disabled={refreshing || dataLoading || busy}><span aria-hidden="true">↻</span></button>
            </div>
            <div className={styles.listHeader}>
                {teachingCount > 0 && joinedCount > 0 ? <div className={styles.filters} role="group" aria-label={copy.title}>{[['all', copy.all], ['teaching', copy.teaching], ['joined', copy.joined]].map(([key, label]) => <button type="button" key={key} aria-pressed={view === key} className={view === key ? styles.filterActive : ''} onClick={() => setView(key)}>{label}</button>)}</div> : <span>{copy.all}</span>}
                <span role="status">{copy.showing.replace('{shown}', visible.length).replace('{total}', classrooms.length)}</span>
            </div>
            {visible.length > 0 ? <div className={styles.classList}>
                {visible.map(classroom => <article key={classroom.id} className={styles.classCard}>
                    <div className={styles.cardTop}><span className={styles.classIcon} aria-hidden="true"><IconClasses size={22} /></span><div className={styles.cardTitle}><p>{classroom.subject || copy.classTools}</p><h2><Link href={`/classroom/${classroom.id}`}>{classroom.name}</Link></h2></div><span className={classroom.teaching ? styles.teachingBadge : styles.joinedBadge}>{classroom.teaching ? copy.teaching : copy.joined}</span></div>
                    <p className={styles.teacher}>{copy.teacher}: <strong>{classroom.teaching ? copy.you : classroom.teacherName || copy.noTeacher}</strong></p>
                    <div className={styles.cardMetrics}><span><strong>{classroom.memberCount}</strong> {copy.students}</span><span><strong>{classroom.assignmentCount}</strong> {copy.assignments}</span></div>
                    <div className={styles.activity}>{classroom.readyCount > 0 ? <><span className={styles.ready}>{classroom.readyCount} {classroom.teaching ? copy.readyTeacher : copy.ready}</span>{classroom.nextDue && <span>{copy.nextDue}: <time dateTime={new Date(classroom.nextDue).toISOString()}>{formatDate(classroom.nextDue)}</time></span>}</> : classroom.upcomingCount > 0 ? <span>{classroom.upcomingCount} {copy.upcoming}</span> : <span>{copy.noAssignments}</span>}</div>
                    <footer className={styles.cardFooter}>{classroom.canSeeCode ? <div className={styles.code}><span>{copy.code}</span><code>{classroom.code}</code><button type="button" aria-label={`${copy.copyCode}: ${classroom.name}`} title={copy.copyCode} onClick={() => copyCode(classroom.code)}><svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4" /></svg></button></div> : <span className={styles.classTools}>{copy.classTools}</span>}<Link className={styles.openClass} href={`/classroom/${classroom.id}`}>{copy.open}<span aria-hidden="true"><ArrowRight size={16} /></span></Link></footer>
                </article>)}
            </div> : <section className={styles.empty}><h2>{copy.noMatches}</h2><p>{copy.noMatchesHint}</p><button type="button" className="btn btn-outline" onClick={clearFilters}>{copy.clear}</button></section>}
        </> : <section className={styles.empty}><span className={styles.emptyIcon} aria-hidden="true"><IconClasses size={30} /></span><h2>{copy.emptyTitle}</h2><p>{canCreate ? copy.emptyTeacher : user.role === 'parent' ? copy.emptyParent : copy.emptyLearner}</p><div className={styles.actions}><button type="button" className="btn btn-primary" onClick={() => showDialog(canCreate ? 'create' : 'join')}>{canCreate ? copy.create : copy.join}</button>{user.role === 'parent' && <Link className="btn btn-outline" href="/parent">{copy.parentPortal}</Link>}</div></section>}
        {modal?.actor === actor && <ClassDialog kind={modal.kind} copy={copy} busy={busy} onClose={closeDialog}>
            <form onSubmit={handleSubmit}>
                {error && <p className={styles.formError} role="alert" id="class-form-error">{error}</p>}
                <fieldset disabled={busy} className={styles.fields}>
                    {modal.kind === 'create' ? <><label htmlFor="class-name">{copy.name}<input id="class-name" className="form-input" required maxLength={100} value={name} onChange={event => setName(event.target.value)} placeholder={copy.namePlaceholder} aria-describedby={error ? 'class-form-error' : undefined} /></label><label htmlFor="class-new-subject">{copy.subject}<input id="class-new-subject" className="form-input" required maxLength={80} value={newSubject} onChange={event => setNewSubject(event.target.value)} placeholder={copy.subjectPlaceholder} /></label></> : <label htmlFor="class-join-code"><span id="class-code-label">{copy.code}</span><input aria-labelledby="class-code-label" id="class-join-code" className={`form-input ${styles.codeInput}`} required maxLength={6} autoComplete="off" autoCapitalize="characters" spellCheck={false} value={code} onChange={event => setCode(event.target.value.toUpperCase().replace(/\s/g, ''))} placeholder={copy.codePlaceholder} aria-describedby={`class-code-help${error ? ' class-form-error' : ''}`} /><span id="class-code-help" className={styles.fieldHint}>{copy.codeHint}</span></label>}
                </fieldset>
                <div className={styles.dialogActions}><button type="button" className="btn btn-outline" disabled={busy} onClick={closeDialog}>{copy.cancel}</button><button type="submit" className="btn btn-primary" disabled={busy}>{modal.kind === 'create' ? busy ? copy.creating : copy.createSubmit : busy ? copy.joining : copy.joinSubmit}</button></div>
                {busy && <span role="status" className={styles.srOnly}>{modal.kind === 'create' ? copy.creating : copy.joining}</span>}
            </form>
        </ClassDialog>}
    </div>;
}

