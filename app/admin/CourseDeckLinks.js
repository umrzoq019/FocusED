'use client';
import { useEffect, useRef, useState } from 'react';
import { authFetch, apiRequest } from '../lib/api-client';
import styles from './admin.module.css';

export default function CourseDeckLinks({ actor }) {
    const [catalog, setCatalog] = useState({ courses: [], subjects: [], links: [] });
    const [courseId, setCourseId] = useState('');
    const [subjectId, setSubjectId] = useState('');
    const [loading, setLoading] = useState(false);
    const [loaded, setLoaded] = useState(false);
    const [error, setError] = useState('');
    const [status, setStatus] = useState('');
    const current = useRef(actor?.id);
    current.current = actor?.id;
    useEffect(() => { setCatalog({ courses: [], subjects: [], links: [] }); setCourseId(''); setSubjectId(''); setLoaded(false); setError(''); setStatus(''); }, [actor?.id]);
    const load = async () => {
        if (loading) return;
        const ownerId = actor.id;
        setLoading(true); setError('');
        try {
            const response = await authFetch('/api/admin/course-decks');
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || 'Connections could not be loaded.');
            if (current.current !== ownerId) return;
            setCatalog(result); setLoaded(true);
        } catch (failure) { if (current.current === ownerId) setError(failure.message); }
        finally { if (current.current === ownerId) setLoading(false); }
    };
    const save = async (action, selectedSubjectId = subjectId) => {
        if (loading || !courseId || !selectedSubjectId) return;
        if (action === 'unlink' && !window.confirm('Remove this connection? Enrolled students lose access to this subject’s flashcards through this course.')) return;
        const ownerId = actor.id, selectedCourseId = courseId;
        setLoading(true); setError(''); setStatus('');
        try {
            await apiRequest('/api/admin/course-decks', { action, courseId: selectedCourseId, subjectId: selectedSubjectId });
            if (current.current !== ownerId) return;
            setCatalog(previous => ({ ...previous, links: [...previous.links.filter(link => link.course_id !== selectedCourseId || link.subject_id !== selectedSubjectId), ...(action === 'link' ? [{ course_id: selectedCourseId, subject_id: selectedSubjectId }] : [])] }));
            setSubjectId(''); setStatus(action === 'link' ? 'Connection saved. Course enrollment now unlocks this subject’s cards.' : 'Connection removed.');
        } catch (failure) { if (current.current === ownerId) setError(failure.message); }
        finally { if (current.current === ownerId) setLoading(false); }
    };
    const selectedLinks = catalog.links.filter(link => link.course_id === courseId);
    return <details className={styles.panel} onToggle={event => { if (event.currentTarget.open && !loaded && !loading) load(); }}>
        <summary style={{ cursor: 'pointer', fontWeight: 700 }}>Course flashcard access</summary>
        <p>Connect preparation subjects to a course. Only enrolled members can read those shared cards. Personal cards stay private.</p>
        {error && <p className={styles.error} role="alert">{error}</p>}{status && <p className={styles.notice} role="status">{status}</p>}
        {!loaded ? <button className={styles.button} disabled={loading} onClick={load}>{loading ? 'Loading…' : 'Load connections'}</button> : <>
            <div className={styles.field}><label htmlFor="deck-link-course">Course</label><select id="deck-link-course" value={courseId} onChange={event => { setCourseId(event.target.value); setSubjectId(''); setStatus(''); }} disabled={loading}><option value="">Choose a course</option>{catalog.courses.map(course => <option key={course.id} value={course.id}>{course.name}</option>)}</select></div>
            {courseId && <><ul>{selectedLinks.map(link => <li key={link.subject_id} style={{ marginBottom: 8 }}>{catalog.subjects.find(subject => subject.id === link.subject_id)?.name || link.subject_id} <button className={styles.textButton} disabled={loading} onClick={() => save('unlink', link.subject_id)}>Remove connection</button></li>)}</ul>{!selectedLinks.length && <p>No shared flashcard subjects are connected to this course yet.</p>}
                <div className={styles.field}><label htmlFor="deck-link-subject">Preparation subject</label><select id="deck-link-subject" value={subjectId} onChange={event => setSubjectId(event.target.value)} disabled={loading}><option value="">Choose a subject to connect</option>{catalog.subjects.filter(subject => !selectedLinks.some(link => link.subject_id === subject.id)).map(subject => <option key={subject.id} value={subject.id}>{subject.exam_type} · {subject.name}</option>)}</select></div>
                <button className={styles.primaryButton} disabled={loading || !subjectId} onClick={() => save('link')}>{loading ? 'Saving…' : 'Connect subject'}</button></>}
        </>}
    </details>;
}
