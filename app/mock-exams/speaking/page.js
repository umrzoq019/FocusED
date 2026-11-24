import Link from 'next/link';
import { ieltsSpeakingMocks } from '../../../content/ielts-speaking-mocks.mjs';
import { publicPageMetadata } from '../../lib/public-site.mjs';
import styles from './speaking.module.css';

export const metadata = publicPageMetadata({ title: 'IELTS Academic Speaking practice', description: 'Rehearse all three parts of the IELTS Speaking test with original questions and cue cards, a one-minute preparation timer, a two-minute long turn, optional private recording and a four-criteria self-check.', path: '/mock-exams/speaking' });

export default function SpeakingTestsPage() {
    return <div className={styles.page} lang="en">
        <Link className={styles.back} href="/mock-exams/ielts">← IELTS practice centre</Link>
        <header className={styles.intro}><p className={styles.eyebrow}>IELTS ACADEMIC · SPEAKING</p><h1>Say it out loud.<br />Then listen to yourself.</h1><p className={styles.lead}>Each test follows the real three-part shape: an interview, a two-minute long turn after one minute of planning, and a discussion. Optionally record yourself, then check your answers against four criteria. Nothing is uploaded and no account is needed.</p></header>
        <div className={styles.cards}>{ieltsSpeakingMocks.map((test, index) => <article className={styles.testCard} key={test.id}>
            <p className={styles.eyebrow}>SPEAKING · TEST {index + 1}</p>
            <h2><Link href={'/mock-exams/speaking/' + test.id}>{test.title.replace(/^Speaking\s*·\s*/, '')}</Link></h2>
            <p>{test.description}</p>
            <dl><div><dt>Part 2: </dt><dd>{test.part2.prompt.replace(/^Describe /, 'Describe ')}</dd></div></dl>
            <div className={styles.testBottom}><Link className={styles.primary} href={'/mock-exams/speaking/' + test.id}>Start test {index + 1} →</Link></div>
        </article>)}</div>
        <p className={styles.scope}>Original FocusED practice. There is no examiner, so you do not receive a band score. Use the self-check and your recording to decide what to work on.</p>
    </div>;
}
