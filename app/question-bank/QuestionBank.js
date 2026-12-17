'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { supabase } from '../lib/supabase';
import { PREP_EXAM_TYPES, prepHref } from '../lib/prep-navigation.mjs';
import { subjectAccess } from '../lib/subject-access.mjs';
import styles from './question-bank.module.css';

const ORDER = ['a-level', 'igcse', 'ap', 'ib', 'sat', 'ielts', 'dtm', 'presidential', 'duolingo'];
const BOARD = { 'a-level': 'Cambridge International AS & A Level', igcse: 'IGCSE', ap: 'College Board Advanced Placement', ib: 'International Baccalaureate', sat: 'Digital SAT', ielts: 'IELTS', dtm: 'DTM / BMB', presidential: 'Presidential schools', duolingo: 'Duolingo English Test' };
const byOrder = (a, b) => (a.ord || 0) - (b.ord || 0) || a.name.localeCompare(b.name, undefined, { numeric: true });

/** Every topic with questions, across all exams, without opening a course first. */
export default function QuestionBank() {
    const { user } = useAuth();
    const { prepSubjects = [], prepUnits = [], userCourses = [], coursePrepSubjects = [], dataReady } = useData();
    const [counts, setCounts] = useState(null), [query, setQuery] = useState(''), [exam, setExam] = useState('all');
    useEffect(() => {
        let live = true;
        supabase.rpc('prep_question_counts').then(({ data, error }) => { if (live) setCounts(error ? {} : Object.fromEntries((data || []).map(row => [row.unit_id, row.questions]))); });
        return () => { live = false; };
    }, []);
    const groups = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return ORDER.filter(slug => exam === 'all' || exam === slug).map(slug => {
            const subjects = prepSubjects.filter(subject => subject.examType === PREP_EXAM_TYPES[slug]).map(subject => {
                const units = prepUnits.filter(unit => unit.subjectId === subject.id).sort(byOrder);
                const links = coursePrepSubjects.filter(link => link.subjectId === subject.id);
                const enrolled = Boolean(user && links.some(link => userCourses.some(row => row.courseId === link.courseId)));
                const rows = units.map((unit, index) => ({ unit, index, questions: counts?.[unit.id] || 0, full: subjectAccess({ user, enrolled, hasCourse: !user || links.length > 0, unitIndex: index }).full }))
                    .filter(row => row.questions > 0 && (!needle || row.unit.name.toLowerCase().includes(needle) || subject.name.toLowerCase().includes(needle)));
                return { subject, rows, enrolled, total: rows.reduce((sum, row) => sum + row.questions, 0) };
            }).filter(item => item.rows.length).sort((a, b) => a.subject.name.localeCompare(b.subject.name));
            return { slug, subjects };
        }).filter(group => group.subjects.length);
    }, [prepSubjects, prepUnits, coursePrepSubjects, userCourses, user, counts, query, exam]);
    const loading = !dataReady || counts === null;
    const total = groups.reduce((sum, group) => sum + group.subjects.reduce((n, item) => n + item.total, 0), 0);
    return <div className={styles.page}>
        <header className={styles.header}>
            <h1>Topical question bank</h1>
            <p>Every topic that has practice questions, by exam and subject. Open a topic to practise question by question with answers, or sit it as a timed set and get a performance analysis.</p>
        </header>
        <div className={styles.filters}>
            <label>Search topics<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="For example: kinematics, quadratics, osmosis" /></label>
            <label>Exam<select value={exam} onChange={event => setExam(event.target.value)}><option value="all">All exams</option>{ORDER.map(slug => <option key={slug} value={slug}>{BOARD[slug]}</option>)}</select></label>
        </div>
        {loading ? <p role="status">Loading topics…</p> : !groups.length ? <p>No topics match your search.</p> : <>
            <p className={styles.count}>{total.toLocaleString('en-GB')} questions in {groups.reduce((n, group) => n + group.subjects.reduce((m, item) => m + item.rows.length, 0), 0)} topics</p>
            {groups.map(group => <section key={group.slug} className={styles.group} aria-labelledby={'qb-' + group.slug}>
                <h2 id={'qb-' + group.slug}>{BOARD[group.slug]}</h2>
                {group.subjects.map(({ subject, rows, enrolled, total: subjectTotal }) => <details key={subject.id} className={styles.subject} open={Boolean(query.trim())}>
                    <summary><span className={styles.subjectName}>{subject.name}</span><span className={styles.meta}>{rows.length} topics · {subjectTotal} questions{enrolled ? ' · in My courses' : ''}</span></summary>
                    <ol className={styles.units}>{rows.map(({ unit, index, questions, full }) => <li key={unit.id}>
                        <span className={styles.unitName}>{/^\d/.test(unit.name) ? unit.name : `${index + 1}. ${unit.name}`}{!full && <small className={styles.preview}>Preview</small>}</span>
                        <span className={styles.unitCount}>{full ? questions : `3 of ${questions}`} questions</span>
                        <span className={styles.actions}>
                            <Link href={prepHref(group.slug, subject.id, unit.id, 'practice')}>Practise</Link>
                            {full && <Link href={'/mock-exams/topic?unit=' + encodeURIComponent(unit.id)}>Timed set</Link>}
                        </span>
                    </li>)}</ol>
                </details>)}
            </section>)}
        </>}
        <p className={styles.note}>The first topic of every subject is open to everyone. Free accounts open every topic in the subjects they add to My courses; Premium opens all of them.</p>
    </div>;
}
