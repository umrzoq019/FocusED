import Link from 'next/link';
import { IELTS_READING_STUDY_HREF, SAT_SECTION_LABEL, satStudyPlan } from '../lib/sat-study-links.mjs';
import styles from './study-next.module.css';

/** "What to study next" for a finished attempt. Pure view over mockResults(); stores nothing. */
export default function StudyNext({ exam, results }) {
    if (exam.kind === 'reading') {
        return <section className={styles.studyNext} aria-labelledby="study-next-heading">
            <h3 id="study-next-heading">What to study next</h3>
            <p>Use the explanations to find the sentence that proves each answer, then rebuild the skill behind the questions you missed.</p>
            <ul>
                <li><Link href={IELTS_READING_STUDY_HREF}>IELTS Reading lessons <span aria-hidden="true">→</span></Link></li>
                <li><Link href="/learn/reading-evidence">Free guide: reading for evidence <span aria-hidden="true">→</span></Link></li>
                <li><Link href="/mock-exams/ielts#reading">Try another Reading paper <span aria-hidden="true">→</span></Link></li>
            </ul>
        </section>;
    }
    if (exam.kind !== 'math' && exam.kind !== 'rw') return null;
    const plan = satStudyPlan(exam.kind, results.byDomain);
    if (!plan.length) return null;
    const complete = plan.every(row => row.correct === row.scored);
    return <section className={styles.studyNext} aria-labelledby="study-next-heading">
        <h3 id="study-next-heading">What to study next</h3>
        <p>{complete ? 'Every ' + SAT_SECTION_LABEL[exam.kind] + ' domain was fully correct on this module. Sit another module, or keep a domain fresh with its lessons.' : 'Domains are listed from the one that needs the most work. Each link opens that domain’s lessons.'}</p>
        <ol>{plan.map((row, index) => <li key={row.domain}>
            <Link href={row.href}>{row.domain} <span aria-hidden="true">→</span></Link>
            <span>{row.correct} of {row.scored} correct{!complete && index === 0 && row.correct < row.scored ? ' · start here' : ''}</span>
        </li>)}</ol>
        <p><Link href="/mock-exams/sat">Choose another SAT module →</Link></p>
    </section>;
}
