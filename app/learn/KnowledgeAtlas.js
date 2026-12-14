'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ATLAS_CONCEPTS, ATLAS_EXAMS, ATLAS_SUBJECTS, conceptHref } from '../../content/knowledge-atlas.mjs';
import styles from './atlas.module.css';

const examIds = new Set(ATLAS_EXAMS.map(exam => exam.id));
const labelOf = Object.fromEntries(ATLAS_EXAMS.map(exam => [exam.id, exam.label]));

/** The knowledge atlas: subjects and strands of concepts, with an exam lens that highlights what that exam tests. */
export default function KnowledgeAtlas() {
    const [lens, setLens] = useState('');
    useEffect(() => {
        const value = new URLSearchParams(window.location.search).get('exam');
        if (examIds.has(value)) setLens(value);
    }, []);
    function choose(id) {
        const next = lens === id ? '' : id;
        setLens(next);
        const params = new URLSearchParams(window.location.search);
        if (next) params.set('exam', next); else params.delete('exam');
        const search = params.toString();
        window.history.replaceState(null, '', window.location.pathname + (search ? '?' + search : '') + '#atlas');
    }
    const tested = lens ? ATLAS_CONCEPTS.filter(concept => concept.exams.includes(lens)).length : 0;
    return <section className={styles.atlas} id="atlas" aria-labelledby="atlas-title" data-lens={lens || undefined}>
        <div className={styles.head}>
            <div>
                <h2 id="atlas-title">The knowledge atlas</h2>
                <p>Every concept appears once, under its subject. Choose an exam and the concepts it tests are highlighted. Whatever you learn counts toward every exam that uses it.</p>
            </div>
            <div className={styles.lens} role="group" aria-label="Highlight what an exam tests">
                {ATLAS_EXAMS.map(exam => <button key={exam.id} type="button" aria-pressed={lens === exam.id} onClick={() => choose(exam.id)}>{exam.label}</button>)}
            </div>
        </div>
        <p className={styles.status} role="status" aria-live="polite">{lens ? `${labelOf[lens]} tests ${tested} of the ${ATLAS_CONCEPTS.length} concepts on this map.` : `${ATLAS_CONCEPTS.length} concepts across ${ATLAS_SUBJECTS.length} subjects.`}</p>
        <div className={styles.subjects}>
            {ATLAS_SUBJECTS.map(subject => ({ subject, count: subject.strands.reduce((sum, strand) => sum + strand.concepts.filter(concept => !lens || concept.exams.includes(lens)).length, 0) }))
                .sort((a, b) => (lens ? Number(b.count > 0) - Number(a.count > 0) : 0))
                .map(({ subject, count }) => {
                return <article key={subject.id} className={styles.subject} aria-labelledby={'atlas-' + subject.id}>
                    <header><h3 id={'atlas-' + subject.id}>{subject.name}</h3>{lens && <span>{count ? count + ' in ' + labelOf[lens] : 'Not in ' + labelOf[lens]}</span>}</header>
                    {subject.strands.map(strand => <div key={strand.name} className={styles.strand}>
                        <h4>{strand.name}</h4>
                        <ul>{strand.concepts.map(concept => {
                            const on = !lens || concept.exams.includes(lens);
                            return <li key={concept.id} className={styles.concept} data-on={lens ? String(on) : undefined}>
                                <Link href={conceptHref(concept, on && lens ? lens : undefined)}>
                                    <strong>{concept.name}</strong>
                                    <span className={styles.can}>{concept.can}</span>
                                    <span className={styles.meta}>
                                        <span className={styles.exams}>{concept.exams.map(id => labelOf[id]).join(', ')}</span>
                                        {concept.guide && <span className={styles.lesson}>Lesson</span>}
                                    </span>
                                </Link>
                            </li>;
                        })}</ul>
                    </div>)}
                </article>;
            })}
        </div>
    </section>;
}
