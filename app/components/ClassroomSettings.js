'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useData } from '../contexts/DataContext';
import { classroomMemberRole, canManageClassroom } from '../lib/classroom-controls.mjs';
import styles from './classroom-settings.module.css';

export default function ClassroomSettings({ classroom, user }) {
    const { updateClassroom } = useData();
    const router = useRouter();
    const role = classroomMemberRole(classroom, user);
    const manage = canManageClassroom(classroom, user);
    const ownerAccess = ['owner', 'administrator'].includes(role);
    const [name, setName] = useState(classroom.name || '');
    const [subject, setSubject] = useState(classroom.subject || '');
    const [username, setUsername] = useState('');
    const [memberRole, setMemberRole] = useState('student');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [status, setStatus] = useState('');
    const [confirmAction, setConfirmAction] = useState(null);
    const [confirmation, setConfirmation] = useState('');
    const actor = `${classroom.id}:${user.id}`;
    const actorRef = useRef(actor), operation = useRef(0), busyRef = useRef(false);
    const confirmationPanel = useRef(null);
    actorRef.current = actor;
    useEffect(() => {
        operation.current++;
        busyRef.current = false;
        setBusy(false); setName(classroom.name || ''); setSubject(classroom.subject || '');
        setUsername(''); setMemberRole('student'); setError(''); setStatus(''); setConfirmation(''); setConfirmAction(null);
        return () => { operation.current++; };
    }, [actor]);
    useEffect(() => {
        if (!confirmAction) return;
        confirmationPanel.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
        const target = confirmationPanel.current?.querySelector('input') || confirmationPanel.current;
        target?.focus?.({ preventScroll: true });
    }, [confirmAction]);

    const act = async (action, values = {}) => {
        if (busyRef.current) return;
        const identity = actorRef.current, request = ++operation.current;
        const current = () => actorRef.current === identity && operation.current === request;
        busyRef.current = true; setBusy(true); setError(''); setStatus('');
        try {
            const result = await updateClassroom(classroom.id, action, values);
            if (!current()) return;
            if (action === 'delete' || action === 'leave') { router.replace(`/classes?notice=${action === 'delete' ? 'classroom-deleted' : 'classroom-left'}`); return; }
            setConfirmAction(null); setConfirmation('');
            if (action === 'add_member') { setUsername(''); setStatus(`${result.member?.name || 'The account'} is now a ${result.member?.role || memberRole} in this classroom.`); }
            else setStatus(action === 'rename' ? 'Classroom details saved.' : 'Classroom member removed.');
        } catch (failure) { if (current()) setError(failure.message || 'Classroom settings could not be saved.'); }
        finally { if (current()) { busyRef.current = false; setBusy(false); } }
    };
    const teachers = [{ userId: classroom.teacherId, name: classroom.teacherName || 'Classroom owner', owner: true }, ...(classroom.teachers || [])];
    const students = classroom.students || [];
    const members = [...teachers.map(member => ({ ...member, role: 'Teacher' })), ...students.map(member => ({ ...member, role: 'Student' }))];

    return <div className={styles.settings} aria-busy={busy}>
        <header><h2>Classroom settings</h2><p>Your role: <strong>{role === 'owner' ? 'Owner and teacher' : role === 'administrator' ? 'Administrator' : role === 'teacher' ? 'Teacher' : 'Student'}</strong>. Classroom roles apply only to this classroom.</p></header>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <p className={styles.status} role="status" aria-live="polite">{status}</p>
        {manage && <>
            <section className={styles.section}><h3>Classroom details</h3>
                <form onSubmit={event => { event.preventDefault(); act('rename', { name, subject }); }}>
                    <fieldset disabled={busy} className={styles.fields}>
                        <label htmlFor="classroom-settings-name">Classroom name<input id="classroom-settings-name" className="form-input" value={name} maxLength={100} required onChange={event => setName(event.target.value)} /></label>
                        <label htmlFor="classroom-settings-subject">Subject<input id="classroom-settings-subject" className="form-input" value={subject} maxLength={80} required onChange={event => setSubject(event.target.value)} /></label>
                        <div><button className="btn btn-primary" type="submit">{busy ? 'Saving…' : 'Save classroom details'}</button></div>
                    </fieldset>
                </form>
                <p>Join code: <code>{classroom.code}</code>. Anyone joining with this code enters as a student. Existing classroom teachers keep their teaching role.</p>
            </section>
            <section className={styles.section}><h3>Add an account by username</h3><p>Enter the exact username. The platform does not display its account directory here.</p>
                <form onSubmit={event => { event.preventDefault(); act('add_member', { username, role: memberRole }); }}>
                    <fieldset disabled={busy} className={styles.fields}>
                        <label htmlFor="classroom-member-username">Username<input id="classroom-member-username" className="form-input" value={username} onChange={event => setUsername(event.target.value)} autoComplete="off" spellCheck={false} maxLength={21} required placeholder="@username" /></label>
                        <label htmlFor="classroom-member-role">Role in this classroom<select id="classroom-member-role" className="form-input" value={memberRole} onChange={event => setMemberRole(event.target.value)}><option value="student">Student</option>{ownerAccess && <option value="teacher">Teacher</option>}</select></label>
                        <div><button type="submit" className="btn btn-primary" disabled={!username.trim()}>{busy ? 'Adding…' : 'Add to classroom'}</button></div>
                    </fieldset>
                </form>
                <p>Teachers can manage classroom details, lessons and assessments. The owner appoints teachers and controls deletion. Account permissions elsewhere stay the same.</p>
            </section>
            <section className={styles.section}><h3>Members <span className={styles.count}>{members.length}</span></h3><p>{teachers.length} teaching · {students.length} students</p>
                <ul className={styles.members}>{members.map(member => <li key={member.userId}><div><strong>{member.name}</strong><span>{member.owner ? 'Owner and teacher' : member.role}{member.userId === user.id ? ' · You' : ''}</span></div>{!member.owner && member.userId !== user.id && (member.role === 'Student' || ownerAccess) && <button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={() => { setConfirmAction({ kind: 'remove_member', member }); setError(''); }}>Remove</button>}</li>)}</ul>
            </section>
        </>}
        {role !== 'owner' && ['student', 'teacher'].includes(role) && <section className={styles.section}><h3>Leave this classroom</h3><p>You will lose access to its lessons, assessments and private community. Your submitted work stays with the teacher. Ask the teacher for a code if you want to join again.</p><button type="button" className="btn btn-outline" disabled={busy} onClick={() => { setConfirmAction({ kind: 'leave' }); setError(''); }}>Leave classroom</button></section>}
        {ownerAccess && <section className={`${styles.section} ${styles.danger}`}><h3>Delete classroom for everyone</h3><p>This permanently removes the classroom, member access, assessments, submitted classroom work, scheduled lessons and its private community. Every member loses access. This action cannot be undone.</p><button type="button" className="btn btn-danger" disabled={busy} onClick={() => { setConfirmAction({ kind: 'delete' }); setConfirmation(''); setError(''); }}>Delete classroom</button></section>}
        {confirmAction && <section ref={confirmationPanel} className={`${styles.section} ${styles.confirmation}`} role="region" aria-label="Confirm classroom action" tabIndex={-1}>
            <h3>{confirmAction.kind === 'delete' ? 'Permanently delete this classroom?' : confirmAction.kind === 'leave' ? 'Leave this classroom?' : `Remove ${confirmAction.member.name}?`}</h3>
            <p>{confirmAction.kind === 'delete' ? 'This deletes the classroom for every teacher and student. Type DELETE to confirm.' : confirmAction.kind === 'leave' ? 'Your classroom and private community access will end.' : 'This account will lose access to the classroom and its private community.'}</p>
            {confirmAction.kind === 'delete' && <label className={styles.confirmLabel} htmlFor="classroom-delete-confirmation">Type DELETE<input id="classroom-delete-confirmation" className="form-input" value={confirmation} onChange={event => setConfirmation(event.target.value)} autoComplete="off" disabled={busy} /></label>}
            <div className={styles.actions}><button type="button" className="btn btn-outline" disabled={busy} onClick={() => { setConfirmAction(null); setConfirmation(''); }}>Cancel</button><button type="button" className={confirmAction.kind === 'delete' ? 'btn btn-danger' : 'btn btn-primary'} disabled={busy || confirmAction.kind === 'delete' && confirmation !== 'DELETE'} onClick={() => act(confirmAction.kind, confirmAction.kind === 'delete' ? { confirmation } : confirmAction.kind === 'remove_member' ? { memberId: confirmAction.member.userId } : {})}>{busy ? 'Working…' : confirmAction.kind === 'delete' ? 'Delete for everyone' : confirmAction.kind === 'leave' ? 'Confirm leave' : 'Confirm removal'}</button></div>
        </section>}
    </div>;
}
