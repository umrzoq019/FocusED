'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { CMS, canManage } from '../admin/model.mjs';
import { apiRequest } from '../lib/api-client';
import { supabase } from '../lib/supabase';
import { PREP_EXAM_TYPES } from '../lib/prep-navigation.mjs';
import { courseContentDraft, courseContentSubjects, courseSubjectHref, readCourseContentRows, saveCourseContent } from '../lib/course-content-management.mjs';
import styles from './course-content-manager.module.css';

const fields = {
    courses: ['name', 'code', 'description'],
    course_subtopics: ['title', 'ord'],
    course_lectures: ['title', 'ord', 'video_url', 'content'],
    prep_subjects: ['exam_type', 'name'],
    prep_units: ['name', 'ord'],
    prep_materials: ['title', 'type', 'sort_order', 'url'],
    prep_questions: ['question', 'answer'],
};
const labels = { courses: 'course details', course_subtopics: 'subtopic', course_lectures: 'lesson', prep_subjects: 'preparation subject', prep_units: 'practice unit', prep_materials: 'material', prep_questions: 'practice question' };
const parent = (row, snake, camel) => row?.[snake] ?? row?.[camel];

function ContentForm({ editor, actor, course, data, onSaved, onCancel, busy, setBusy, live }) {
    const [draft, setDraft] = useState(() => courseContentDraft(editor.table, editor.row, editor.defaults));
    const [error, setError] = useState('');
    const save = async event => {
        event.preventDefault();
        if (busy) return;
        setBusy(true); setError('');
        try {
            const saved = await saveCourseContent({ actor, courseId: course.id, table: editor.table, row: editor.row, draft, collections: data }, data);
            if (live()) onSaved(saved);
        } catch (failure) { if (live()) setError(failure.message || 'Your changes could not be saved. Your draft is still here.'); }
        finally { if (live()) setBusy(false); }
    };
    return <form onSubmit={save} className={styles.form}>
        <h3>{editor.row ? 'Edit' : 'Add'} {labels[editor.table]}</h3>
        <div className={styles.context}>{course.title || course.name}{editor.context ? ` / ${editor.context}` : ''}</div>
        {error && <div role="alert" className={`${styles.message} ${styles.error}`}>{error} Your draft has been kept; correct it or try saving again.</div>}
        {fields[editor.table].map(key => {
            const field = CMS[editor.table].fields.find(item => item.key === key);
            const id = `course-edit-${key}`;
            const props = { id, value: draft[key] ?? '', required: field.required, disabled: busy, onChange: event => setDraft(current => ({ ...current, [key]: event.target.value })) };
            return <label className={styles.field} key={key} htmlFor={id}>{field.label}{field.required ? ' *' : ''}
                {field.type === 'textarea' ? <textarea {...props} data-long={['content', 'question', 'url'].includes(key)} rows={key === 'answer' ? 5 : 8}/> : field.type === 'select' ? <select {...props}>{field.options.filter(option => key !== 'exam_type' || Object.values(PREP_EXAM_TYPES).includes(option)).map(option => <option key={option} value={option}>{option}</option>)}</select> : <input {...props} type={field.type === 'number' ? 'number' : field.type === 'url' ? 'url' : 'text'} min={field.min} step={field.integer ? 1 : undefined}/>}
                {key === 'content' && <small className={styles.hint}>Write the complete lesson (Markdown supported), or paste its resource URL. Add a video separately above.</small>}
                {key === 'url' && <small className={styles.hint}>For Text, enter the complete teaching material. For PDF, Video or Link, enter the resource URL.</small>}
                {key === 'answer' && <small className={styles.hint}>Include the expected answer and any useful marking guidance. Learners see it when reviewing practice.</small>}
            </label>;
        })}
        <div className={styles.actions}><button type="button" className="btn btn-ghost" disabled={busy} onClick={() => { if (JSON.stringify(draft) === JSON.stringify(courseContentDraft(editor.table, editor.row, editor.defaults)) || window.confirm('Discard the unsaved changes in this form?')) onCancel(); }}>Cancel</button><button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : `Save ${labels[editor.table]}`}</button></div>
    </form>;
}

function ManagerWorkspace({ course, actor, onSaved }) {
    const data = useData();
    const canCourses = canManage(actor, 'can_manage_courses'), canPrep = canManage(actor, 'can_manage_prep');
    const [section, setSection] = useState(canCourses ? 'lessons' : 'practice');
    const topics = data.courseSubtopics.filter(row => parent(row, 'course_id', 'courseId') === course.id).sort((a, b) => Number(a.ord || 0) - Number(b.ord || 0));
    const subjects = courseContentSubjects(course.id, data.prepSubjects, data.coursePrepSubjects);
    const [topicId, setTopicId] = useState(topics[0]?.id || '');
    const [subjectId, setSubjectId] = useState(subjects[0]?.id || '');
    const [unitId, setUnitId] = useState('');
    const [connectId, setConnectId] = useState('');
    const [editor, setEditor] = useState(null), [busy, setBusy] = useState(false);
    const [status, setStatus] = useState(''), [error, setError] = useState('');
    const [unitContent, setUnitContent] = useState({ id: '', materials: [], questions: [], loading: false, error: '' });
    const [revision, setRevision] = useState(0);
    const mounted = useRef(true), editVersion = useRef(0);
    useEffect(() => { mounted.current = true; return () => { mounted.current = false; editVersion.current += 1; }; }, []);
    const live = () => mounted.current;
    const topic = topics.find(row => row.id === topicId);
    const subject = subjects.find(row => row.id === subjectId);
    const units = subject ? data.prepUnits.filter(row => parent(row, 'subject_id', 'subjectId') === subject.id).sort((a, b) => Number(a.ord || 0) - Number(b.ord || 0)) : [];
    const unit = units.find(row => row.id === unitId);
    const lessons = topic ? data.courseLectures.filter(row => parent(row, 'subtopic_id', 'subtopicId') === topic.id).sort((a, b) => Number(a.ord || 0) - Number(b.ord || 0)) : [];
    useEffect(() => {
        if (!unit?.id || section !== 'practice') return;
        const controller = new AbortController();
        setUnitContent({ id: unit.id, materials: [], questions: [], loading: true, error: '' });
        Promise.all([readCourseContentRows(supabase, 'prep_materials', 'unit_id', unit.id, controller.signal), readCourseContentRows(supabase, 'prep_questions', 'unit_id', unit.id, controller.signal)]).then(([materials, questions]) => {
            if (!controller.signal.aborted) setUnitContent({ id: unit.id, materials, questions, loading: false, error: '' });
        }).catch(failure => { if (!controller.signal.aborted) setUnitContent({ id: unit.id, materials: [], questions: [], loading: false, error: failure.message }); });
        return () => controller.abort();
    }, [unit?.id, section, revision]);
    const resetNotice = () => { setError(''); setStatus(''); };
    const begin = (table, row, defaults = {}, context = '') => {
        if (busy || editor) return;
        resetNotice(); setEditor({ table, row, defaults, context, key: ++editVersion.current });
    };
    const editLesson = async row => {
        if (busy || editor) return;
        setBusy(true); resetNotice(); const version = ++editVersion.current;
        try {
            const result = await supabase.from('course_lectures').select('*').eq('id', row.id).eq('subtopic_id', topic.id).single();
            if (result.error || !result.data) throw new Error('The complete lesson could not be loaded. Retry before editing its text.');
            if (live() && version === editVersion.current) setEditor({ table: 'course_lectures', row: result.data, defaults: {}, context: topic.title, key: version });
        } catch (failure) { if (live()) setError(failure.message); }
        finally { if (live()) setBusy(false); }
    };
    const saved = row => {
        const table = editor.table;
        setEditor(null); setStatus(`${labels[table][0].toUpperCase() + labels[table].slice(1)} saved. The course catalog has been refreshed.`);
        if (table === 'course_subtopics') setTopicId(row.id);
        if (table === 'prep_subjects') { setConnectId(row.id); setStatus('Preparation subject created. Connect it to this course below to add its practice units.'); }
        if (table === 'prep_units') setUnitId(row.id);
        if (['prep_questions', 'prep_materials'].includes(table)) setRevision(value => value + 1);
        onSaved?.(table, row);
    };
    const remove = async (table, row) => {
        if (busy || editor || !window.confirm(`Delete this ${labels[table]} permanently?`)) return;
        setBusy(true); resetNotice();
        try {
            await saveCourseContent({ actor, courseId: course.id, table, row, collections: data, remove: true }, data);
            if (live()) { setStatus(`${labels[table]} deleted.`); setRevision(value => value + 1); onSaved?.(table, row); }
        } catch (failure) { if (live()) setError(failure.message); }
        finally { if (live()) setBusy(false); }
    };
    const connect = async () => {
        if (busy || editor || !connectId || !canPrep) return;
        const selected = data.prepSubjects.find(row => row.id === connectId);
        if (!selected) { setError('Choose an available preparation subject.'); return; }
        setBusy(true); resetNotice();
        try {
            await apiRequest('/api/admin/course-decks', { action: 'link', courseId: course.id, subjectId: selected.id });
            await data.refreshAll();
            if (live()) { setSubjectId(selected.id); setUnitId(''); setConnectId(''); setStatus('Preparation subject connected. Choose or add a practice unit.'); }
        } catch (failure) { if (live()) setError(failure.message || 'The subject could not be connected. Retry your selection.'); }
        finally { if (live()) setBusy(false); }
    };
    const disabled = busy || Boolean(editor);
    const contentReady = unit && unitContent.id === unit.id && !unitContent.loading && !unitContent.error;
    const rowList = (table, rows) => <ul className={styles.list}>{rows.map((row, index) => <li key={row.id} className={styles.record}><div><strong>{table === 'prep_questions' ? `${index + 1}. ${row.question}` : row.title}</strong><small>{table === 'prep_materials' ? `${row.type || 'Material'} · order ${row.sort_order ?? 'automatic'}` : table === 'course_lectures' ? `Display order ${row.ord || 0}` : 'Answer and marking guidance saved separately'}</small></div><div className={styles.actions}><button className="btn btn-outline btn-sm" disabled={disabled} onClick={() => table === 'course_lectures' ? editLesson(row) : begin(table, row, {}, unit.name)}>Edit</button><button className={`btn btn-ghost btn-sm ${styles.danger}`} disabled={disabled} onClick={() => remove(table, row)}>Delete</button></div></li>)}</ul>;
    return <div className={styles.body}>
        <div className={styles.tabs} aria-label="Course administration sections">{canCourses && <button className="btn btn-outline btn-sm" aria-pressed={section === 'lessons'} disabled={disabled} onClick={() => setSection('lessons')}>Lessons & subtopics</button>}{canPrep && <button className="btn btn-outline btn-sm" aria-pressed={section === 'practice'} disabled={disabled} onClick={() => setSection('practice')}>Materials & practice questions</button>}{canCourses && <button className="btn btn-ghost btn-sm" disabled={disabled} onClick={() => begin('courses', course)}>Edit course details</button>}<Link className="btn btn-ghost btn-sm" href="/admin">Advanced content editor</Link></div>
        {status && <p className={styles.message} role="status">{status}</p>}{error && <p className={`${styles.message} ${styles.error}`} role="alert">{error}</p>}
        <div className={styles.grid}><div className={styles.panel}>
            {section === 'lessons' ? <>
                <div className={styles.heading}><h3>Course subtopics</h3><button className="btn btn-outline btn-sm" disabled={disabled} onClick={() => begin('course_subtopics', undefined, { course_id: course.id, ord: topics.length ? Math.max(...topics.map(row => Number(row.ord || 0))) + 1 : 0 })}>Add subtopic</button></div>
                <label className={styles.field}>Subtopic<select aria-label="Subtopic" value={topic?.id || ''} disabled={disabled} onChange={event => setTopicId(event.target.value)}><option value="">Choose a subtopic</option>{topics.map(row => <option key={row.id} value={row.id}>{row.title}</option>)}</select></label>
                {topic ? <><div className={styles.actions}><button className="btn btn-ghost btn-sm" disabled={disabled} onClick={() => begin('course_subtopics', topic)}>Edit subtopic & order</button><button className="btn btn-primary btn-sm" disabled={disabled} onClick={() => begin('course_lectures', undefined, { subtopic_id: topic.id, ord: lessons.length ? Math.max(...lessons.map(row => Number(row.ord || 0))) + 1 : 0 }, topic.title)}>Add lesson</button></div><p className={styles.hint}>{lessons.length} {lessons.length === 1 ? 'lesson' : 'lessons'} in this subtopic</p>{lessons.length ? rowList('course_lectures', lessons) : <p className={styles.empty}>Add the first lesson, teaching text, video or resource link in this subtopic.</p>}</> : <p className={styles.empty}>Choose a subtopic, or add one to start building the course.</p>}
            </> : <>
                <h3>Course preparation content</h3><p className={styles.hint}>Select an explicitly connected subject and unit. Questions and materials are saved to that exact unit.</p>
                <label className={styles.field}>Connected subject<select aria-label="Connected subject" value={subject?.id || ''} disabled={disabled} onChange={event => { setSubjectId(event.target.value); setUnitId(''); }}><option value="">Choose a subject</option>{subjects.map(row => <option key={row.id} value={row.id}>{row.examType || row.exam_type} · {row.name}</option>)}</select></label>
                {subject && <><label className={styles.field}>Practice unit<select aria-label="Practice unit" value={unit?.id || ''} disabled={disabled} onChange={event => setUnitId(event.target.value)}><option value="">Choose a practice unit</option>{units.map(row => <option key={row.id} value={row.id}>{row.name}</option>)}</select></label><div className={styles.actions}><button className="btn btn-outline btn-sm" disabled={disabled} onClick={() => begin('prep_units', undefined, { subject_id: subject.id, ord: units.length ? Math.max(...units.map(row => Number(row.ord || 0))) + 1 : 0 }, subject.name)}>Add practice unit</button>{unit && <button className="btn btn-ghost btn-sm" disabled={disabled} onClick={() => begin('prep_units', unit, {}, subject.name)}>Edit unit & order</button>}</div>{unit && courseSubjectHref(subject, 'practice', unit.id) && <Link href={courseSubjectHref(subject, 'practice', unit.id)} className="btn btn-ghost btn-sm">Preview learner practice ↗</Link>}</>}
                <details className={styles.connections}><summary>Connect or create a preparation subject</summary><div className={styles.connections}><p className={styles.hint}>A connection also gives enrolled learners access to the subject’s shared flashcards. Reuse a subject when the course should share its content.</p><label className={styles.field}>Subject to connect<select aria-label="Subject to connect" value={connectId} disabled={disabled} onChange={event => setConnectId(event.target.value)}><option value="">Choose an existing subject</option>{data.prepSubjects.filter(row => !subjects.some(item => item.id === row.id)).map(row => <option key={row.id} value={row.id}>{row.examType || row.exam_type} · {row.name}</option>)}</select></label><div className={styles.actions}><button className="btn btn-primary btn-sm" disabled={disabled || !connectId} onClick={connect}>Connect subject</button><button className="btn btn-outline btn-sm" disabled={disabled} onClick={() => begin('prep_subjects', undefined, { exam_type: 'A-level' })}>Create subject</button></div></div></details>
            </>}
        </div><div className={styles.panel}>
            {editor ? <ContentForm key={editor.key} editor={editor} actor={actor} course={course} data={data} onSaved={saved} onCancel={() => setEditor(null)} busy={busy} setBusy={setBusy} live={live}/> : section === 'lessons' ? <div className={styles.empty}><h3>Build this course here</h3><p>Add and reorder subtopics, then add full lessons within each one. Edit an existing lesson to update its complete teaching text or links.</p><p>Saved changes appear in the learner’s course outline after refresh.</p></div> : !unit ? <p className={styles.empty}>Choose a practice unit to manage its materials and question bank. If this course has no preparation subject yet, connect or create one first.</p> : unitContent.loading || unitContent.id !== unit.id ? <p role="status">Loading this unit’s materials and questions…</p> : unitContent.error ? <div role="alert"><p className={styles.error}>{unitContent.error}</p><button className="btn btn-outline" onClick={() => setRevision(value => value + 1)}>Retry unit content</button></div> : <>
                <div className={styles.heading}><h3>Materials ({unitContent.materials.length})</h3><button className="btn btn-outline btn-sm" disabled={disabled || !contentReady} onClick={() => begin('prep_materials', undefined, { unit_id: unit.id, type: 'Text' }, unit.name)}>Add material</button></div>{unitContent.materials.length ? rowList('prep_materials', unitContent.materials) : <p className={styles.empty}>Add teaching text, a PDF, a video or a resource link for this unit.</p>}
                <div className={styles.heading}><h3>Practice questions ({unitContent.questions.length})</h3><button className="btn btn-primary btn-sm" disabled={disabled || !contentReady} onClick={() => begin('prep_questions', undefined, { unit_id: unit.id }, unit.name)}>Add question</button></div>{unitContent.questions.length ? rowList('prep_questions', unitContent.questions) : <p className={styles.empty}>No questions yet. Add a question and its expected answer to create topic practice.</p>}
            </>}
        </div></div>
    </div>;
}

export default function CourseContentManager({ course, onSaved }) {
    const { user } = useAuth();
    const [open, setOpen] = useState(false);
    if (!canManage(user, 'can_manage_courses') && !canManage(user, 'can_manage_prep')) return null;
    return <section className={styles.manager} aria-label="Manage course content"><div className={styles.top}><div><h2>Course content manager</h2><p>Manage this course’s subtopics, lessons, materials and practice bank.</p></div><button type="button" className="btn btn-outline" aria-expanded={open} aria-controls="course-content-manager" onClick={() => { if (!open || window.confirm('Close course management? Any unsaved form changes will be discarded.')) setOpen(value => !value); }}>{open ? 'Close management' : 'Manage course content'}</button></div>{open && <div id="course-content-manager"><ManagerWorkspace key={user.id + ':' + course.id} actor={user} course={course} onSaved={onSaved}/></div>}</section>;
}
