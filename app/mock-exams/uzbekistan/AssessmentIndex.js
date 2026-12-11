'use client';

import Link from 'next/link';
import { assessmentHref, assessmentTracks, UZBEKISTAN_ANNOUNCEMENT } from '../../lib/uzbekistan-assessments.mjs';
import AssessmentHeader, { useAssessmentLanguage } from './AssessmentHeader';
import styles from './assessment.module.css';

export default function AssessmentIndex({ summaries }) {
    const { locale, copy } = useAssessmentLanguage();
    return <div className={styles.page} lang={locale}>
        <AssessmentHeader title={copy.title} description={copy.intro}>
            <Link href="/mock-exams">← {copy.all}</Link>
        </AssessmentHeader>
        <div className={styles.grid}>
            {summaries.map(({ grade, minutes, count }) => <article key={grade} className={styles.card}>
                <p className={styles.meta}>{copy.details(count, minutes)}</p>
                <h2>{assessmentTracks[grade].title[locale]}</h2>
                <p>{assessmentTracks[grade].description[locale]}</p>
                <Link href={assessmentHref(grade)} className="btn btn-outline" aria-label={copy.open + ' — ' + assessmentTracks[grade].title[locale]}>{copy.open} <span aria-hidden="true">→</span></Link>
            </article>)}
        </div>
        <aside className={styles.about}>
            <h2>{copy.source}</h2>
            <p>{copy.policy}</p>
            <p>{copy.scope}</p>
            <a href={UZBEKISTAN_ANNOUNCEMENT}>{copy.official} ↗</a>
        </aside>
    </div>;
}
