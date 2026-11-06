import Link from 'next/link';
import { ieltsWritingMocks } from '../../../content/ielts-writing-mocks.mjs';
import { publicPageMetadata } from '../../lib/public-site.mjs';
import styles from './writing.module.css';

export const metadata = publicPageMetadata({ title: 'IELTS Academic Writing practice', description: 'Practise complete Academic Writing papers with original charts, tables and essay prompts, a 60-minute timer, saved drafts and provisional criterion-based feedback.', path: '/mock-exams/writing' });
export default function WritingPapersPage() {
    return <div className={styles.page} lang="en"><Link className={styles.back} href="/mock-exams/ielts">← IELTS practice centre</Link><header className={styles.intro}><p className={styles.eyebrow}>IELTS ACADEMIC · WRITING</p><h1>Describe the data.<br/>Develop your argument.</h1><p>Choose an original two-task paper. Use the full 60-minute timer or work without a clock, then review your response against the public IELTS criteria.</p></header><div className={styles.cards}>{ieltsWritingMocks.map(paper => <article className={styles.card} key={paper.id}><span className={styles.eyebrow}>TASK 1 + TASK 2 · 60 MINUTES</span><h2>{paper.title}</h2><p>{paper.description}</p><Link className={styles.primary} href={'/mock-exams/writing/' + paper.id}>Open paper →</Link></article>)}</div><aside className={styles.notice}><strong>Practice first. Feedback to revise.</strong><p>Writing and the self-check rubric are free to use without AI. Optional estimated feedback requires sign-in and uses 2 AI credits plus one available checker allowance after a validated response. AI estimates are provisional learning guidance and may differ from an examiner’s assessment.</p></aside></div>;
}
