import Link from 'next/link';
import { ieltsSpeakingMocks } from '../../../content/ielts-speaking-mocks.mjs';
import { publicPageMetadata } from '../../lib/public-site.mjs';
import styles from './speaking.module.css';

export const metadata = publicPageMetadata({ title: 'IELTS Academic Speaking practice', description: 'Practise one IELTS Speaking part or a full mock with original questions, cue cards, timers, private playback and a four-criteria self-check.', path: '/mock-exams/speaking' });

export default function SpeakingTestsPage() {
    return <div className={styles.page} lang="en">
        <Link className={styles.back} href="/mock-exams/ielts">← IELTS practice centre</Link>
        <header className={styles.intro}>
            <h1>IELTS Speaking practice</h1>
            <p className={styles.lead}>Rehearse one part when you are short on time, or work through a full mock. Listen back if you choose to record, then pick one thing to improve.</p>
        </header>
        <section className={styles.featured} aria-labelledby="featured-speaking">
            <div>
                <h2 id="featured-speaking">Start with {ieltsSpeakingMocks[0].part3.theme.toLowerCase()}</h2>
                <p>{ieltsSpeakingMocks[0].part2.prompt}</p>
                <Link className={styles.primary} href={'/mock-exams/speaking/' + ieltsSpeakingMocks[0].id}>Choose a practice mode →</Link>
            </div>
            <ul className={styles.sessionFacts}>
                <li><strong>Practise one part</strong><span>Interview, cue card or discussion</span></li>
                <li><strong>Rehearse the full mock</strong><span>All three parts in order</span></li>
                <li><strong>Keep your audio private</strong><span>Optional recording stays in this tab</span></li>
            </ul>
        </section>
        <h2 className={styles.libraryTitle}>More practice tests</h2>
        <div className={styles.cards}>{ieltsSpeakingMocks.slice(1).map((test, index) => <article className={styles.testCard} key={test.id}>
            <p className={styles.eyebrow}>SPEAKING · TEST {index + 2}</p>
            <h2><Link href={'/mock-exams/speaking/' + test.id}>{test.title.replace(/^Speaking\s*·\s*/, '')}</Link></h2>
            <p>{test.description}</p>
            <dl><div><dt>Part 2: </dt><dd>{test.part2.prompt}</dd></div></dl>
            <div className={styles.testBottom}><Link className={styles.primary} href={'/mock-exams/speaking/' + test.id}>Open test {index + 2} →</Link></div>
        </article>)}</div>
        <p className={styles.scope}>Original FocusED practice. There is no examiner, so you do not receive a band score. Use the self-check and your recording to decide what to work on.</p>
    </div>;
}
