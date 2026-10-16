'use client';
import { useEffect, useState } from 'react';
import { authFetch } from '../lib/api-client';
import styles from './exam-scope.module.css';

export default function ExamScopePicker({ actor, value, onChange, disabled = false }) {
    const [courses, setCourses] = useState([]), [loading, setLoading] = useState(false), [error, setError] = useState(''), [retry, setRetry] = useState(0);
    useEffect(() => {
        let current = true;
        setCourses([]); setError(''); setLoading(false);
        if (!actor) return () => { current = false; };
        setLoading(true);
        authFetch('/api/exam-scope', { method: 'GET' }).then(async response => {
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'The course outline could not be loaded.');
            if (current) setCourses(data.courses || []);
        }).catch(error => { if (current) setError(error.message); }).finally(() => { if (current) setLoading(false); });
        return () => { current = false; };
    }, [actor, retry]);
    const course = courses.find(row => row.id === value.courseId);
    const choose = ids => onChange({ courseId: course.id, courseName: course.name, curriculum: course.curriculum, chapterIds: ids });
    return <fieldset className={styles.scope} disabled={disabled}>
        <legend>Course and chapter boundaries</legend>
        <p>Choose the actual course, then tick the chapters you want assessed. Only lessons from those chapters are supplied to the generator.</p>
        <label>Course for question scope<select className="form-input" value={value.courseId || ''} disabled={loading || !actor} onChange={event => {
            const selected = courses.find(row => row.id === event.target.value);
            onChange({ courseId: selected?.id || '', courseName: selected?.name || '', curriculum: selected?.curriculum, chapterIds: [] });
        }}><option value="">General topic — no course selected</option>{courses.map(row => <option key={row.id} value={row.id}>{row.name}</option>)}</select></label>
        {loading && <p role="status">Loading course outlines…</p>}
        {error && <div role="alert"><p>{error}</p><button type="button" className="btn btn-outline btn-sm" onClick={() => setRetry(count => count + 1)}>Retry course outlines</button></div>}
        {!actor && <p>Sign in to load your available course chapters.</p>}
        {course && <>
            <div className={styles.toolbar}><strong>{value.chapterIds.length} of {course.chapters.length} chapters selected</strong><div><button type="button" onClick={() => choose(course.chapters.slice(0, 3).map(row => row.id))}>First {Math.min(3, course.chapters.length)}</button><button type="button" onClick={() => choose(course.chapters.slice(0, 30).map(row => row.id))}>{course.chapters.length > 30 ? 'First 30' : 'All'}</button><button type="button" onClick={() => choose([])}>Clear</button></div></div>
            <div className={styles.chapters}>{course.chapters.map((chapter, index) => <label key={chapter.id}><input type="checkbox" checked={value.chapterIds.includes(chapter.id)} onChange={event => choose(event.target.checked ? [...value.chapterIds, chapter.id] : value.chapterIds.filter(id => id !== chapter.id))} /><span><small>Chapter {index + 1}</small>{chapter.title}</span></label>)}</div>
            {!value.chapterIds.length && <p role="status">Select at least one chapter before generating.</p>}
            <details><summary>What this course covers</summary><p>{course.scope || 'Coverage follows the lessons currently saved in this course.'}</p></details>
        </>}
    </fieldset>;
}
