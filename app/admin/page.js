'use client';
import Link from 'next/link';
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import ContentEditor, { Dialog, Field } from './AdminDialog';
import AiSettings from './AiSettings';
import AccountAccess from './AccountAccess';
import dynamic from 'next/dynamic';
const CommunityReview = dynamic(() => import('./CommunityReview'), { loading: () => <p role="status">Loading requests…</p> });
const SupportInbox = dynamic(() => import('./SupportInbox'), { loading: () => <p role="status">Loading support…</p> });
const CourseDeckLinks = dynamic(() => import('./CourseDeckLinks'), { loading: () => <p role="status">Loading course connections…</p> });
const PremiumManagement = dynamic(() => import('./PremiumManagement'), { loading: () => <p role="status">Loading Premium settings…</p> });
import { ADMIN_PERMISSIONS, CMS, SECTIONS, SETTING_PRESETS, canManage, fieldValue, isSecretSetting, labelFor, validateDraft, validateImport } from './model.mjs';
import styles from './admin.module.css';
import { supabase } from '../lib/supabase';
import { isPrimaryAdmin, canManageAdministratorAccounts } from '../lib/primary-admin.mjs';

const PAGE_SIZE = 20;
const USER_FIELDS = [
    { key: 'firstName', label: 'First name', required: true }, { key: 'surname', label: 'Surname', required: true },
    { key: 'username', label: 'Username', required: true }, { key: 'email', label: 'Email', type: 'email', required: true },
    { key: 'role', label: 'Role', type: 'select', options: ['student', 'teacher', 'parent', 'admin'], required: true },
    { key: 'isPremium', label: 'Premium access', type: 'boolean' }, { key: 'credits', label: 'AI credits', type: 'number', integer: true, min: 0 },
    { key: 'streak', label: 'Study streak', type: 'number', integer: true, min: 0 }, { key: 'badges', label: 'Badges (comma separated)' },
];

function UserEditor({ row, actor, credits, busy, error, onClose, onSave, onAccessUpdate, onAccessRefresh, onAccessSaved, onRequestDelete }) {
    const [draft, setDraft] = useState(() => ({ firstName: row?.firstName || '', surname: row?.surname || '', username: row?.username || '', email: row?.email || '', role: row?.role || 'student', isPremium: row?.isPremium || false, streak: row?.streak ?? 0, credits: credits ?? 30, badges: (row?.badges || []).join(', '), password: '', newPassword: '' }));
    const [unrestricted, setUnrestricted] = useState(row?.adminPermissions == null);
    const [permissions, setPermissions] = useState(row?.adminPermissions || Object.fromEntries(ADMIN_PERMISSIONS.map(([key]) => [key, true])));
    const grantAccess = canManageAdministratorAccounts(actor) && row?.id !== actor.id;
    const canEdit = !row || row.id === actor.id || (row.role !== 'admin' && !isPrimaryAdmin(row)) || canManageAdministratorAccounts(actor);
    return <Dialog title={row ? `Edit ${row.firstName || row.username}` : 'Create an account'} subtitle="Account access is verified by the server. Passwords cannot be viewed." onClose={onClose} busy={busy}>
        <form onSubmit={event => { event.preventDefault(); onSave({ ...draft, ...(grantAccess && draft.role === 'admin' ? { adminPermissions: unrestricted ? null : permissions } : {}) }); }}>
            <div className={styles.dialogBody}>
                {error && <div className={styles.error} role="alert">{error}</div>}
                {!canEdit && <p className={styles.help}>Only the primary administrator can edit another administrator account.</p>}
                {row && <AccountAccess target={row} currentUser={actor} onUpdate={onAccessUpdate} onRefresh={onAccessRefresh} onSaved={onAccessSaved} onRequestDelete={onRequestDelete} disabled={busy} />}
                <div className={styles.formGrid}>{USER_FIELDS.filter(f => row || !['isPremium', 'credits', 'streak', 'badges'].includes(f.key)).map(f => <Field key={f.key} field={{ ...f, ...(f.key === 'role' && !grantAccess ? { options: row?.role === 'admin' ? ['admin'] : ['student','teacher','parent'] } : {}) }} value={draft[f.key]} onChange={value => setDraft(p => ({ ...p, [f.key]: value }))} collections={{}} disabled={busy || !canEdit || (f.key === 'role' && (row?.id === actor.id || row?.role === 'admin' && !grantAccess))} />)}
                    <Field field={{ key: row ? 'newPassword' : 'password', label: row ? 'New password (leave blank to keep current access)' : 'Initial password', type: 'password', required: !row, help: 'Use at least 8 characters, an uppercase letter, and a number. Existing passwords cannot be viewed.' }} value={row ? draft.newPassword : draft.password} onChange={value => setDraft(p => ({ ...p, [row ? 'newPassword' : 'password']: value }))} collections={{}} disabled={busy || !canEdit} />
                </div>
                {draft.role === 'admin' && grantAccess && <fieldset className={styles.permissions}><legend>Administrator permissions</legend><label className={styles.checkField}><input type="checkbox" checked={unrestricted} onChange={event => setUnrestricted(event.target.checked)} disabled={busy} />Full administrator access</label>{!unrestricted && ADMIN_PERMISSIONS.map(([key, label]) => <label className={styles.checkField} key={key}><input type="checkbox" checked={permissions[key] === true || (key === 'can_manage_uni' && permissions.can_manage_universities === true)} disabled={busy} onChange={event => setPermissions(p => ({ ...p, [key]: event.target.checked, ...(key === 'can_manage_uni' ? { can_manage_universities: event.target.checked } : {}) }))} />{label}</label>)}</fieldset>}
            </div>
            <div className={styles.dialogFoot}><button type="button" className={styles.button} onClick={onClose} disabled={busy}>Cancel</button><button type="submit" className={styles.primaryButton} disabled={busy || !canEdit}>{busy ? 'Saving…' : row ? 'Save account' : 'Create account'}</button></div>
        </form>
    </Dialog>;
}

export default function AdminHub() {
    const auth = useAuth();
    const data = useData();
    const { user, users = [], loading: authLoading } = auth;
    const router = useRouter();
    const [section, setSection] = useState('overview');
    const [table, setTable] = useState('courses');
    const [query, setQuery] = useState('');
    const search = useDeferredValue(query.trim().toLowerCase());
    const [page, setPage] = useState(1);
    const [examFilter, setExamFilter] = useState('');
    const [subjectFilter, setSubjectFilter] = useState('');
    const [unitFilter, setUnitFilter] = useState('');
    const [courseFilter, setCourseFilter] = useState('');
    const [curriculumFilter, setCurriculumFilter] = useState('');
    const [classFilter, setClassFilter] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [editor, setEditor] = useState(null);
    const [deletion, setDeletion] = useState(null);
    const [confirmation, setConfirmation] = useState('');
    const [confirmedUsername, setConfirmedUsername] = useState('');
    const [importRows, setImportRows] = useState(null);
    const [busy, setBusy] = useState(false);
    const [actionError, setActionError] = useState('');
    const [notice, setNotice] = useState(null);
    const editorActor = useRef(user?.id);
    editorActor.current = user?.id;
    const editorRequest = useRef(0);
    useEffect(() => { editorRequest.current += 1; setEditor(null); setDeletion(null); setImportRows(null); }, [user?.id]);
    useEffect(() => { if (!authLoading && user?.role !== 'admin') router.replace(user ? '/dashboard' : '/login'); }, [authLoading, user, router]);
    useEffect(() => { setPage(1); }, [search, section, table, examFilter, subjectFilter, unitFilter, courseFilter, curriculumFilter, classFilter, roleFilter]);
    const collections = useMemo(() => ({ ...data, users, teachers: users.filter(person => ['teacher', 'admin'].includes(person.role)), summatives: data.summatives || (data.classes || []).flatMap(c => (c.summatives || []).map(s => ({ ...s, classId: c.id }))) }), [data, users]);
    const availableSections = SECTIONS.filter(s => s.key === 'overview' || (s.permissions ? s.permissions.some(permission => canManage(user, permission)) : s.permission ? canManage(user, s.permission) : (s.tables || []).some(t => canManage(user, CMS[t].permission))));
    const activeSection = availableSections.find(s => s.key === section) || SECTIONS[0];
    const schema = CMS[table];
    const defaults = { ...(subjectFilter ? { subject_id: subjectFilter } : {}), ...(unitFilter ? { unit_id: unitFilter } : {}), ...(examFilter ? { exam_type: examFilter } : {}), ...(courseFilter ? { course_id: courseFilter } : {}), ...(curriculumFilter ? { subtopic_id: curriculumFilter } : {}), ...(classFilter ? { class_id: classFilter } : {}) };
    const selectedSubjects = (data.prepSubjects || []).filter(s => !examFilter || (s.examType ?? s.exam_type) === examFilter);
    const selectedUnits = (data.prepUnits || []).filter(u => subjectFilter ? (u.subjectId ?? u.subject_id) === subjectFilter : selectedSubjects.some(s => s.id === (u.subjectId ?? u.subject_id)));
    const selectedCurriculum = (data.courseSubtopics || []).filter(s => !courseFilter || (s.courseId ?? s.course_id) === courseFilter);
    const rows = useMemo(() => {
        let list = section === 'users' ? users : (collections[CMS[table]?.collection] || []);
        if (table === 'system_settings') list = list.filter(row => !isSecretSetting(row.key));
        if (section === 'users' && roleFilter) list = list.filter(row => row.role === roleFilter);
        if (section === 'prep') {
            const subjectIds = new Set(selectedSubjects.map(s => s.id));
            const unitIds = new Set(selectedUnits.map(u => u.id));
            list = list.filter(row => table === 'prep_subjects' ? subjectIds.has(row.id) : table === 'prep_units' ? unitIds.has(row.id) : (unitFilter ? (row.unitId ?? row.unit_id) === unitFilter : unitIds.has(row.unitId ?? row.unit_id)));
        }
        if (section === 'courses') {
            if (table === 'courses' && courseFilter) list = list.filter(row => row.id === courseFilter);
            if (table === 'course_subtopics' && courseFilter) list = list.filter(row => (row.courseId ?? row.course_id) === courseFilter);
            if (table === 'course_lectures' && (courseFilter || curriculumFilter)) list = list.filter(row => curriculumFilter ? (row.subtopicId ?? row.subtopic_id) === curriculumFilter : selectedCurriculum.some(s => s.id === (row.subtopicId ?? row.subtopic_id)));
        }
        if (['summatives','class_sessions'].includes(table) && classFilter) list = list.filter(row => (row.classId ?? row.class_id) === classFilter);
        if (search) list = list.filter(row => {
            const searchable = section === 'users' ? [labelFor(row), row.username, row.email, row.role] : [labelFor(row), ...(CMS[table]?.fields || []).filter(f => f.type !== 'json').flatMap(f => f.type === 'relation' ? [fieldValue(row, f), labelFor((collections[f.source] || []).find(parent => parent.id === fieldValue(row, f)))] : [fieldValue(row, f)])];
            return searchable.some(value => String(value ?? '').toLowerCase().includes(search));
        });
        return list;
    }, [section, table, collections, users, roleFilter, search, examFilter, subjectFilter, unitFilter, courseFilter, curriculumFilter, classFilter]);
    const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    const currentPage = Math.min(page, pageCount);
    const visibleRows = rows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    const selectSection = key => {
        const next = availableSections.find(s => s.key === key);
        if (!next) return;
        setSection(key); setQuery(''); setNotice(null);
        setTable(next.tables ? next.tables.find(t => canManage(user, CMS[t].permission)) : 'courses');
    };
    const run = useCallback(async (action, success, close) => {
        setBusy(true); setActionError(''); setNotice(null);
        try {
            const result = await action();
            if (result?.success === false) throw new Error(result.error || 'The change could not be saved.');
            close?.(); setNotice({ message: [success, result?.warning].filter(Boolean).join(' '), type: 'success' });
        } catch (error) { setActionError(error.message || 'The request failed. Try again.'); setNotice({ message: error.message || 'The request failed. Try again.', type: 'error' }); }
        finally { setBusy(false); }
    }, []);
    const refresh = () => run(() => (data.refreshData || data.refreshAll)(), 'Data refresh finished. Check database status for any issues.');
    const openEditor = async (row, preset) => {
        const target = section === 'users' ? 'users' : table;
        const actor = user?.id, request = ++editorRequest.current;
        setActionError('');
        if (row && ['prep_materials','course_lectures'].includes(target)) {
            setBusy(true);
            try {
                const { data: fullRow, error } = await supabase.from(target).select('*').eq('id', row.id).single();
                if (actor !== editorActor.current || request !== editorRequest.current) return;
                if (error || !fullRow) throw new Error('This record could not be loaded. Retry before editing its content.');
                setEditor({ table: target, row: fullRow, defaults: preset });
            } catch (error) { if (actor === editorActor.current && request === editorRequest.current) setActionError(error.message); }
            finally { if (request === editorRequest.current) setBusy(false); }
        } else setEditor({ table: target, row: row || null, defaults: preset });
    };
    const saveContent = (draft, file) => run(async () => {
        if (!canManage(user, CMS[editor.table].permission)) throw new Error('Your administrator account cannot manage this content.');
        const config = CMS[editor.table];
        const payload = validateDraft(editor.table, { ...draft, ...(file ? { [config.upload.key]: 'https://upload-pending.invalid/resource' } : {}) }, { editing: Boolean(editor.row), collections });
        for (const f of config.fields.filter(f => f.type === 'relation')) {
            if (payload[f.key] && !(collections[f.source] || []).some(row => row.id === payload[f.key])) throw new Error(`Choose an available ${f.label.toLowerCase()}.`);
        }
        if (editor.table === 'prep_flashcards') {
            const unit = (data.prepUnits || []).find(row => row.id === payload.unit_id);
            if ((unit?.subjectId ?? unit?.subject_id) !== payload.subject_id) throw new Error('The flashcard unit must belong to the selected subject.');
        }
        if (editor.table === 'classes') {
            const teacher = users.find(person => person.id === payload.teacher_id);
            if (!teacher || !['teacher', 'admin'].includes(teacher.role)) throw new Error('Choose an available teacher.');
            payload.teacher_name = labelFor(teacher);
        }
        if (file) {
            if (file.size > 10 * 1024 * 1024) throw new Error('Choose a resource smaller than 10 MB.');
            if (!/\.(pdf|docx?|pptx?|txt|png|jpe?g|webp)$/i.test(file.name)) throw new Error('Choose a PDF, document, presentation, text file, or image.');
            if (!data.uploadFile) throw new Error('File uploads are not available. Use a resource link.');
            const url = await data.uploadFile(config.upload.bucket, payload.unit_id || payload.subtopic_id || editor.row?.id || user.id, file);
            if (!url) throw new Error('The resource upload failed. Please try again.');
            payload[config.upload.key] = url;
        }
        if (editor.row) return data.adminUpdate(editor.table, editor.row[config.pk || 'id'], payload, false, editor.table === 'system_settings' && editor.row.updated_at ? { expectedUpdatedAt: editor.row.updated_at } : {});
        return data.adminCreate(editor.table, payload);
    }, `${CMS[editor.table].singular} saved.`, () => setEditor(null));
    const saveUser = draft => run(async () => {
        if (!canManage(user, 'can_manage_users')) throw new Error('Your account cannot manage users.');
        const fields = { ...draft, badges: draft.badges.split(',').map(b => b.trim()).filter(Boolean), credits: Number(draft.credits), streak: Number(draft.streak) };
        if (!Number.isInteger(fields.credits) || fields.credits < 0 || !Number.isInteger(fields.streak) || fields.streak < 0) throw new Error('Credits and streak must be nonnegative whole numbers.');
        if (editor.row) { delete fields.password; if (!fields.newPassword) delete fields.newPassword; return auth.adminUpdateUser(editor.row.id, fields); }
        return auth.register(fields);
    }, editor.row ? 'Account saved.' : 'Account created.', () => setEditor(null));
    const changeAccountAccess = async (id, updates) => { setBusy(true); try { return await auth.adminUpdateUser(id, updates); } finally { setBusy(false); } };
    const refreshAccountAccess = async () => { setBusy(true); try { return await auth.refreshUser(); } finally { setBusy(false); } };
    const accountAccessSaved = result => { setEditor(null); setNotice({ message: [result.message || 'Account access saved.', result.warning].filter(Boolean).join(' '), type: 'success' }); };
    const requestAccountDeletion = row => { setActionError(''); setConfirmation(''); setConfirmedUsername(''); setEditor(null); setDeletion({ table: 'users', row }); };
    const confirmDelete = () => run(async () => {
        if (deletion.table === 'users') return auth.adminDeleteUser(deletion.row.id, confirmation, confirmedUsername);
        return data.adminUpdate(deletion.table, deletion.row[CMS[deletion.table].pk || 'id'], {}, true, deletion.table === 'classes' ? { confirmation } : deletion.table === 'system_settings' && deletion.row.updated_at ? { expectedUpdatedAt: deletion.row.updated_at } : {});
    }, deletion?.table === 'users' ? 'Account permanently deleted. Its private data and sign-in were removed; shared classrooms and other members’ contributions were preserved.' : 'Record deleted.', () => setDeletion(null));
    const loadImport = async event => {
        const file = event.target.files?.[0]; event.target.value = '';
        if (!file) return;
        setActionError(''); setNotice(null);
        try {
            if (file.size > 2 * 1024 * 1024) throw new Error('CSV must be smaller than 2 MB.');
            setImportRows({ table, rows: validateImport(table, await file.text(), defaults), filename: file.name });
        } catch (error) { setNotice({ type: 'error', message: error.message }); }
    };
    const downloadTemplate = () => {
        const keys = CMS[table].fields.map(f => f.key);
        const values = keys.map(key => String(defaults[key] || '').replaceAll('"', '""'));
        const url = URL.createObjectURL(new Blob([`${keys.join(',')}\n${values.map(v => `"${v}"`).join(',')}\n`], { type: 'text/csv;charset=utf-8' }));
        const link = document.createElement('a'); link.href = url; link.download = `${table}-template.csv`; link.click(); URL.revokeObjectURL(url);
    };
    if (authLoading || user?.role !== 'admin') return <div className="spinner-container"><div className="spinner" /><span>Checking administrator access…</span></div>;
    const connection = data.connectionStatus || (data.loading ? 'checking' : 'unknown');
    const lastSynced = data.lastSyncedAt ? new Date(data.lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null;
    const overviewCards = [ ['Users', users.length, 'users'], ['Courses', data.courses?.length || 0, 'courses'], ['Prep questions', data.prepQuestions?.length || 0, 'prep'], ['Universities', data.universities?.length || 0, 'universities'], ['Classrooms', data.classes?.length || 0, 'classrooms'], ['Community posts', data.uniPosts?.length || 0, 'community'] ];
    return <div className={styles.page}>
        <header className={styles.pageHeader}><div><span className={styles.eyebrow}>FOCUSED ADMINISTRATION</span><h1>Manage your learning platform</h1><p>Keep university preparation, certificates, courses, and classrooms connected.</p></div><div className={styles.headerActions}><span className={`${styles.connection} ${connection === 'connected' ? styles.connected : connection === 'error' ? styles.degraded : ''}`}>{connection === 'connected' ? 'Supabase connected' : connection === 'error' ? 'Data needs attention' : connection === 'checking' ? 'Checking Supabase…' : 'Connection unverified'}</span><button className={styles.button} disabled={busy || data.loading} onClick={refresh}>{busy ? 'Working…' : 'Refresh data'}</button></div></header>
        {notice && <div className={notice.type === 'error' ? styles.error : styles.notice} role={notice.type === 'error' ? 'alert' : 'status'}><span>{notice.message}</span><button className={styles.iconButton} aria-label="Dismiss notification" onClick={() => setNotice(null)}>×</button></div>}
        <div className={styles.layout}>
            <nav className={styles.navigation} aria-label="Admin sections">{availableSections.map(s => <button key={s.key} type="button" className={`${styles.navButton} ${activeSection.key === s.key ? styles.navActive : ''}`} onClick={() => selectSection(s.key)} aria-current={activeSection.key === s.key ? 'page' : undefined}><strong>{s.label}</strong><small>{s.hint}</small></button>)}<div className={styles.navigationFoot}>Signed in as {user.firstName || user.username}<Link href="/dashboard">Open learner dashboard →</Link></div></nav>
            <main className={styles.content}>
                {activeSection.key === 'premium' ? <PremiumManagement key={auth.user?.id || 'guest'} /> : activeSection.key === 'approvals' ? <CommunityReview /> : activeSection.key === 'support' ? <SupportInbox /> : activeSection.key === 'overview' ? <>
                    <div className={styles.sectionTitle}><div><h2>Platform overview</h2><p>{lastSynced ? `Last synchronized at ${lastSynced}. Counts reflect the data available to your account.` : 'Refresh data to check the current platform state.'}</p></div></div>
                    <div className={styles.statsGrid}>{overviewCards.filter(([, , target]) => availableSections.some(s => s.key === target)).map(([label, count, target]) => <button className={styles.statCard} key={label} onClick={() => selectSection(target)}><span>{label}</span><strong>{count.toLocaleString()}</strong><small>Manage →</small></button>)}</div>
                    <div className={styles.panel}><h3>Build a complete learning journey</h3><div className={styles.workflow}>{[ ['1', 'Plan university admission', 'Maintain admission requirements, tuition, scholarships, and university tags.', 'universities'], ['2', 'Prepare for exams', 'Organize certificates by subject and unit, with resources, practice questions, and flashcards.', 'prep'], ['3', 'Teach structured courses', 'Create courses, order the curriculum, and add video lessons and learning materials.', 'courses'], ['4', 'Assess progress', 'Manage classrooms, timed assessments, answer keys, and saved exam papers.', 'classrooms'] ].map(([number, title, detail, target]) => <div className={styles.workflowRow} key={number}><span>{number}</span><div><strong>{title}</strong><p>{detail}</p></div>{availableSections.some(s => s.key === target) && <button className={styles.textButton} onClick={() => selectSection(target)}>Manage →</button>}</div>)}</div></div>
                    <div className={styles.panel}><h3>Database status</h3><p>Connection status is based on actual data requests. A successful save is confirmed by the database.</p>{data.dataErrors?.length ? <ul className={styles.errorList}>{data.dataErrors.map((error, index) => <li key={index}>{typeof error === 'string' ? error : `${error.table || error.source || 'Data'}: ${error.message || error.error || 'Could not load'}`}</li>)}</ul> : <p className={styles.statusCopy}>{connection === 'connected' ? 'The latest data refresh completed successfully.' : 'A completed refresh is required to verify the connection.'}</p>}</div>
                </> : <>
                    <div className={styles.sectionTitle}><div><h2>{activeSection.label}</h2><p>{activeSection.hint}. Edit a record to update the information learners see.</p></div>{!(section !== 'users' && schema.noCreate) && <button className={styles.primaryButton} onClick={() => openEditor(null)} disabled={busy}>+ Add {section === 'users' ? 'account' : schema.singular}</button>}</div>
                    {activeSection.tables?.length > 1 && <div className={styles.tabs} role="tablist" aria-label={`${activeSection.label} content`}>{activeSection.tables.filter(t => canManage(user, CMS[t].permission)).map(t => <button key={t} role="tab" aria-selected={table === t} className={table === t ? styles.activeTab : styles.tab} onClick={() => { setTable(t); setQuery(''); }}>{CMS[t].label}<span>{(collections[CMS[t].collection] || []).length}</span></button>)}</div>}
                    {['courses', 'prep'].includes(activeSection.key) && <CourseDeckLinks actor={user} />}
                    <div className={styles.toolbar}><div className={styles.searchBox}><label htmlFor="admin-search" className={styles.srOnly}>Search {section === 'users' ? 'users' : schema.label}</label><input id="admin-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={`Search ${section === 'users' ? 'name, username or email' : schema.label.toLowerCase()}…`} /></div>
                        {section === 'users' && <select aria-label="Filter users by role" value={roleFilter} onChange={event => setRoleFilter(event.target.value)}><option value="">All roles</option>{['student', 'teacher', 'parent', 'admin'].map(role => <option key={role}>{role}</option>)}</select>}
                        {section === 'prep' && <><select aria-label="Filter by certificate" value={examFilter} onChange={e => { setExamFilter(e.target.value); setSubjectFilter(''); setUnitFilter(''); }}><option value="">All certificates</option>{[...new Set((data.prepSubjects || []).map(s => s.examType ?? s.exam_type))].sort().map(type => <option key={type}>{type}</option>)}</select>{table !== 'prep_subjects' && <select aria-label="Filter by subject" value={subjectFilter} onChange={e => { setSubjectFilter(e.target.value); setUnitFilter(''); }}><option value="">All subjects</option>{selectedSubjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>}{!['prep_subjects', 'prep_units'].includes(table) && <select aria-label="Filter by prep unit" value={unitFilter} onChange={e => setUnitFilter(e.target.value)}><option value="">All units</option>{selectedUnits.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}</select>}</>}
                        {section === 'courses' && <><select aria-label="Filter by course" value={courseFilter} onChange={e => { setCourseFilter(e.target.value); setCurriculumFilter(''); }}><option value="">All courses</option>{(data.courses || []).map(c => <option key={c.id} value={c.id}>{labelFor(c)}</option>)}</select>{table === 'course_lectures' && <select aria-label="Filter by curriculum unit" value={curriculumFilter} onChange={e => setCurriculumFilter(e.target.value)}><option value="">All curriculum units</option>{selectedCurriculum.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}</select>}</>}
                        {['summatives','class_sessions'].includes(table) && <select aria-label="Filter by classroom" value={classFilter} onChange={e => setClassFilter(e.target.value)}><option value="">All classrooms</option>{(data.classes || []).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>}
                    </div>
                    {schema.importable && section !== 'users' && <div className={styles.importBar}><span>Bulk add with CSV. Review every row before saving.</span><button className={styles.textButton} onClick={downloadTemplate}>Download template</button><label className={styles.button}>Import CSV<input className={styles.srOnly} type="file" accept=".csv,text/csv" onChange={loadImport} disabled={busy} /></label></div>}
                    {table === 'system_settings' && <p className={styles.help}>Changes apply to supported platform setting keys. Edit the promocodes setting to create and manage promotional codes.</p>}
                    {table === 'system_settings' && <div className={styles.panel}>
                        <h3>Telegram</h3>
                        <p>Use the Mini App to open FocusED inside Telegram. Webhook readiness checks the server configuration. Scheduled channel posts and polls are not available in this panel.</p>
                        <Link href="/telegram">Open the Mini App entry</Link>{' · '}<Link href="/api/telegram">View webhook readiness</Link>
                    </div>}
                    {table === 'system_settings' && <AiSettings />}
                    {table === 'system_settings' && SETTING_PRESETS.some(p => !(data.systemSettings || []).some(s => s.key === p.key)) && <div className={styles.importBar}><span>Add supported platform settings:</span>{SETTING_PRESETS.filter(p => !(data.systemSettings || []).some(s => s.key === p.key)).map(p => <button key={p.key} className={styles.textButton} disabled={busy} onClick={() => openEditor(null, p)}>{p.label}</button>)}</div>}
                    {data.loading && <div className={styles.help} role="status">Refreshing content…</div>}
                    <div className={styles.tableWrap}><table className={styles.table}><thead><tr><th>{section === 'users' ? 'Person' : 'Record'}</th><th>{section === 'users' ? 'Role & access' : 'Details'}</th><th className={styles.actionHeading}>Actions</th></tr></thead><tbody>{visibleRows.map(row => {
                        const rowId = section === 'users' ? row.id : row[schema.pk || 'id'];
                        const relationField = section === 'users' ? null : schema.fields.find(f => f.type === 'relation');
                        const parent = relationField ? (collections[relationField.source] || []).find(p => p.id === fieldValue(row, relationField)) : null;
                        const student = table === 'parent_student_links' ? users.find(person => person.id === (row.studentId ?? row.student_id)) : null;
                        const recordLabel = table === 'parent_student_links' ? `${labelFor(parent)} → ${labelFor(student)}` : labelFor(row);
                        const detail = section === 'users' ? `${isPrimaryAdmin(row) ? 'Primary administrator' : row.role} · ${row.disabledAt ? 'Disabled' : 'Active'}${row.isPremium ? ' · Premium' : ''}` : table === 'parent_student_links' ? row.status : table === 'system_settings' ? row.value : table === 'role_permissions' ? `${row.role} · ${row.enabled ? 'Enabled' : 'Disabled'}` : parent ? labelFor(parent) : row.examType || row.location || row.subject || row.description || row.type || row.content || '—';
                        return <tr key={rowId}><td><strong className={styles.recordTitle}>{recordLabel}</strong><small>{section === 'users' ? `@${row.username} · ${row.email || 'Email unavailable'}` : rowId}</small></td><td><span className={styles.detail}>{typeof detail === 'object' ? JSON.stringify(detail) : detail}</span>{table === 'classes' && <small>{row.students?.length || 0} students · Join code: {row.code}</small>}{table === 'summatives' && <small>{row.totalMarks ?? row.total_marks} marks · {row.examType || row.exam_type || 'online'}</small>}</td><td><div className={styles.rowActions}><button className={styles.button} onClick={() => openEditor(row)} disabled={busy}>Edit</button>{table === 'classes' && section !== 'users' && <Link className={styles.textButton} href={`/classroom/${row.id}`}>Open</Link>}{table === 'courses' && section !== 'users' && <Link className={styles.textButton} href={`/courses?course=${encodeURIComponent(row.id)}`}>Manage content</Link>}<button className={styles.deleteButton} onClick={() => section === 'users' ? requestAccountDeletion(row) : (setActionError(''), setConfirmation(''), setDeletion({ table, row }))} disabled={busy || (section === 'users' && (row.id === user.id || isPrimaryAdmin(row) || row.role === 'admin' && !canManageAdministratorAccounts(user)))}>{section === 'users' ? 'Delete permanently' : 'Delete'}</button></div></td></tr>;
                    })}{!visibleRows.length && <tr><td colSpan={3}><div className={styles.emptyState}><strong>{search ? 'No matching records' : `No ${section === 'users' ? 'users' : schema.label.toLowerCase()} in this view`}</strong><p>{search ? 'Try a different search or reset the filters.' : 'Choose another filter or add the first record. If content should be here, check database status in Overview.'}</p></div></td></tr>}</tbody></table></div>
                    <div className={styles.pagination}><span>{rows.length ? `${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(currentPage * PAGE_SIZE, rows.length)} of ${rows.length}` : '0 records'}</span><div><button className={styles.button} disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>Previous</button><span>Page {currentPage} of {pageCount}</span><button className={styles.button} disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)}>Next</button></div></div>
                </>}
            </main>
        </div>
        {editor && (editor.table === 'users' ? <UserEditor key={editor.row?.id || 'new-user'} row={users.find(person => person.id === editor.row?.id) || editor.row} actor={user} credits={data.userCredits?.find(c => c.userId === editor.row?.id)?.credits} busy={busy} error={actionError} onClose={() => setEditor(null)} onSave={saveUser} onAccessUpdate={changeAccountAccess} onAccessRefresh={refreshAccountAccess} onAccessSaved={accountAccessSaved} onRequestDelete={requestAccountDeletion} /> : <ContentEditor key={`${editor.table}-${editor.row?.id || editor.row?.key || 'new'}`} table={editor.table} row={editor.row} defaults={{ ...defaults, ...editor.defaults }} collections={collections} busy={busy} error={actionError} onClose={() => setEditor(null)} onSave={saveContent} />)}
        {deletion && <Dialog title={deletion.table === 'users' ? 'Permanently delete this account?' : 'Delete this record?'} onClose={() => setDeletion(null)} busy={busy}><div className={styles.dialogBody}>{actionError && <div className={styles.error} role="alert">{actionError}</div>}<p className={styles.deleteSummary}>{labelFor(deletion.row)}</p><p>{deletion.table === 'users' ? 'This cannot be undone. Sign-in, personal documents and uploads, AI conversations, private messages, exam submissions, learning progress and account information will be permanently removed. Owned classrooms, shared teaching resources and group management transfer to you. Other members and their contributions stay available. If cleanup fails, the account stays restricted; retry this same action to finish.' : CMS[deletion.table].cascade || 'This record will be permanently removed from the platform.'}</p><div className={styles.field}><label htmlFor="delete-confirmation">Type DELETE to confirm</label><input id="delete-confirmation" value={confirmation} onChange={e => setConfirmation(e.target.value)} autoComplete="off" disabled={busy} /></div>{deletion.table === 'users' && <div className={styles.field}><label htmlFor="delete-username">Type the username: {deletion.row.username}</label><input id="delete-username" value={confirmedUsername} onChange={event => setConfirmedUsername(event.target.value)} autoComplete="off" spellCheck="false" disabled={busy} /></div>}</div><div className={styles.dialogFoot}><button className={styles.button} disabled={busy} onClick={() => setDeletion(null)}>Cancel</button><button className={styles.dangerButton} disabled={busy || confirmation !== 'DELETE' || deletion.table === 'users' && confirmedUsername !== deletion.row.username} onClick={confirmDelete}>{busy ? 'Working…' : 'Delete permanently'}</button></div></Dialog>}
        {importRows && <Dialog title={`Review ${importRows.rows.length} ${CMS[importRows.table].label.toLowerCase()}`} subtitle={`${importRows.filename} · No data has been saved yet.`} onClose={() => setImportRows(null)} busy={busy}><div className={styles.dialogBody}>{actionError && <div className={styles.error} role="alert">{actionError}</div>}<p>All rows passed validation. Preview of the first {Math.min(importRows.rows.length, 5)} records:</p><ol className={styles.importPreview}>{importRows.rows.slice(0, 5).map((row, index) => <li key={index}><strong>{labelFor(row)}</strong><small>{row.answer || row.location || row.description || '—'}</small></li>)}</ol><p>Import adds new records. It does not replace existing content.</p></div><div className={styles.dialogFoot}><button className={styles.button} onClick={() => setImportRows(null)} disabled={busy}>Cancel</button><button className={styles.primaryButton} disabled={busy} onClick={() => run(() => data.adminCreate(importRows.table, importRows.rows), `${importRows.rows.length} records imported.`, () => setImportRows(null))}>{busy ? 'Importing…' : `Import ${importRows.rows.length} records`}</button></div></Dialog>}
    </div>;
}
