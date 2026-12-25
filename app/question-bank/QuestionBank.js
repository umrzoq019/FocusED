'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { supabase } from '../lib/supabase';
import { PREP_EXAM_TYPES, prepHref } from '../lib/prep-navigation.mjs';
import { subjectAccess } from '../lib/subject-access.mjs';
import { filterByPaper, paperLabel, subjectPapers, unitPapers } from '../lib/exam-papers.mjs';
import DualLibraryToggle from '../components/DualLibraryToggle';
import styles from './question-bank.module.css';

const ORDER = ['a-level', 'igcse', 'ap', 'ib', 'sat', 'ielts', 'dtm', 'presidential', 'duolingo'];
const BOARD = { 'a-level': 'Cambridge International AS & A Level', igcse: 'IGCSE', ap: 'College Board Advanced Placement', ib: 'International Baccalaureate', sat: 'Digital SAT', ielts: 'IELTS', dtm: 'DTM / BMB', presidential: 'Presidential schools', duolingo: 'Duolingo English Test' };
const SORTS = { syllabus: 'Syllabus order', most: 'Most questions', name: 'Topic name' };
const PAPERS = ['1', '2', '3', '4', '5', '6'];
// "AS Paper 1 · 1.3 Coordinate geometry" sorts as "Coordinate geometry".
const topicName = name => name.replace(/^(AS |A Level )?Paper \d · /, '').replace(/^[\d.–\s]+/, '');
const byOrder = (a, b) => (a.ord || 0) - (b.ord || 0) || a.name.localeCompare(b.name, undefined, { numeric: true });

/** Every topic with questions, across all exams, without opening a course first. */
export default function QuestionBank() {
    const { user } = useAuth();
    const { prepSubjects = [], prepUnits = [], userCourses = [], coursePrepSubjects = [], dataReady } = useData();
    const [counts, setCounts] = useState(null), [query, setQuery] = useState(''), [exam, setExam] = useState('all');
    const [paper, setPaper] = useState(''), [sort, setSort] = useState('syllabus');
    useEffect(() => {
        let live = true;
        supabase.rpc('prep_question_counts').then(({ data, error }) => { if (live) setCounts(error ? {} : Object.fromEntries((data || []).map(row => [row.unit_id, row.questions]))); });
        return () => { live = false; };
    }, []);
    const groups = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return ORDER.filter(slug => exam === 'all' || exam === slug).map(slug => {
            const subjects = prepSubjects.filter(subject => subject.examType === PREP_EXAM_TYPES[slug]).map(subject => {
                const allUnits = prepUnits.filter(unit => unit.subjectId === subject.id).sort(byOrder);
                const papers = subjectPapers(allUnits);
                const units = filterByPaper(allUnits, paper);
                const links = coursePrepSubjects.filter(link => link.subjectId === subject.id);
                const enrolled = Boolean(user && links.some(link => userCourses.some(row => row.courseId === link.courseId)));
                // Access follows the unit's place in the full syllabus, whatever the paper filter.
                const rows = units.map(unit => { const index = allUnits.indexOf(unit); return { unit, index, papers: unitPapers(unit), questions: counts?.[unit.id] || 0, full: subjectAccess({ user, enrolled, hasCourse: !user || links.length > 0, unitIndex: index }).full }; })
                    .filter(row => row.questions > 0 && (!needle || row.unit.name.toLowerCase().includes(needle) || subject.name.toLowerCase().includes(needle)));
                if (sort === 'most') rows.sort((a, b) => b.questions - a.questions || a.index - b.index);
                else if (sort === 'name') rows.sort((a, b) => topicName(a.unit.name).localeCompare(topicName(b.unit.name)));
                return { subject, rows, papers, enrolled, total: rows.reduce((sum, row) => sum + row.questions, 0) };
            }).filter(item => item.rows.length).sort((a, b) => a.subject.name.localeCompare(b.subject.name));
            return { slug, subjects };
        }).filter(group => group.subjects.length);
    }, [prepSubjects, prepUnits, coursePrepSubjects, userCourses, user, counts, query, exam, paper, sort]);
    const loading = !dataReady || counts === null;
    const total = groups.reduce((sum, group) => sum + group.subjects.reduce((n, item) => n + item.total, 0), 0);
    return <div className={styles.page}>
        <header className={styles.header}>
            <h1>Topical question bank</h1>
            <p>Every topic that has practice questions, by exam and subject. Open a topic to practise question by question with answers, or sit it as a timed set and get a performance analysis.</p>
        </header>
        <DualLibraryToggle active="topic" />
        <div className={styles.filters}>
            <label>Search topics<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="For example: kinematics, quadratics, osmosis" /></label>
            <label>Exam<select value={exam} onChange={event => setExam(event.target.value)}><option value="all">All exams</option>{ORDER.map(slug => <option key={slug} value={slug}>{BOARD[slug]}</option>)}</select></label>
            <label>Paper<select value={paper} onChange={event => setPaper(event.target.value)}><option value="">All papers</option>{PAPERS.map(value => <option key={value} value={value}>Paper {value}</option>)}</select></label>
            <label>Sort topics<select value={sort} onChange={event => setSort(event.target.value)}>{Object.entries(SORTS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        </div>
        {paper && <p className={styles.count}>Paper filters cover Cambridge AS &amp; A Level subjects, where each topic is tagged with the papers it is examined in.</p>}
        {loading ? <p role="status">Loading topics…</p> : !groups.length ? <p>{paper ? `No topics are tagged for Paper ${paper} with this search.` : 'No topics match your search.'}</p> : <>
            <p className={styles.count}>{total.toLocaleString('en-GB')} questions in {groups.reduce((n, group) => n + group.subjects.reduce((m, item) => m + item.rows.length, 0), 0)} topics</p>
            {groups.map(group => <section key={group.slug} className={styles.group} aria-labelledby={'qb-' + group.slug}>
                <h2 id={'qb-' + group.slug}>{BOARD[group.slug]}</h2>
                {group.subjects.map(({ subject, rows, papers, enrolled, total: subjectTotal }) => <details key={subject.id} className={styles.subject} open={Boolean(query.trim() || paper)}>
                    <summary><span className={styles.subjectName}>{subject.name}</span><span className={styles.meta}>{rows.length} topics · {subjectTotal} questions{enrolled ? ' · in My courses' : ''}</span></summary>
                    {papers.length > 0 && <p className={styles.paperKey}>{(paper ? [paper] : papers).map(value => paperLabel(subject.id, value)).join('; ')}</p>}
                    <ol className={styles.units}>{rows.map(({ unit, index, papers: unitPaperList, questions, full }) => <li key={unit.id}>
                        <span className={styles.unitName}>{/^\d/.test(unit.name) ? unit.name : `${index + 1}. ${unit.name}`}{!paper && unitPaperList.length > 0 && !/Paper \d/.test(unit.name) && <small className={styles.papers} aria-label={unitPaperList.map(value => 'Paper ' + value).join(', ')}>{unitPaperList.map(value => 'P' + value).join(' ')}</small>}{!full && <small className={styles.preview}>Preview</small>}</span>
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
