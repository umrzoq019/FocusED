import Link from 'next/link';
import { mockExams } from '../../content/mock-exams.mjs';
import { publicPageMetadata } from '../lib/public-site.mjs';
import styles from './mock-exams.module.css';

export const metadata = publicPageMetadata({
  title: 'SAT and IELTS mock practice',
  description: 'Try original FocusED questions in SAT math modules and IELTS Academic reading practice. Timed or untimed, with review flags and worked explanations. Each set states its scope.',
  path: '/mock-exams',
});

const fullMocks = mockExams.filter(exam => exam.kind === 'reading' && exam.questions.length === 40 && exam.minutes === 60);
const modules = mockExams.filter(exam => !fullMocks.includes(exam));
function Cards({ exams }) { return <div className={styles.cards}>{exams.map(exam => <article className={styles.card} key={exam.slug}>
    <p className={styles.eyebrow}>{exam.qualification}</p><h3><Link href={'/mock-exams/' + exam.slug}>{exam.title}</Link></h3>
    <p>{exam.description}</p><p className={styles.scope}>{exam.scope}</p>
    <div className={styles.cardBottom}><span>{exam.questions.length} questions · {exam.minutes} minutes</span><Link className={styles.primary} href={'/mock-exams/' + exam.slug}>Open practice <span aria-hidden="true">→</span></Link></div>
</article>)}</div>; }

export default function MockExamsPage() {
  return <div className={styles.page} lang="en">
    <header className={styles.hero}>
      <p className={styles.eyebrow}>THE FOCUSED PRACTICE ROOM</p>
      <h1>Find your rhythm.<br />Then check your reasoning.</h1>
      <p className={styles.lead}>A quiet space to practise with a clock, revisit a question and learn from every answer. Choose a module or a reading set without an account. Each practice card states its coverage.</p>
      <div className={styles.facts}><span>{mockExams.reduce((total, exam) => total + exam.questions.length, 0)} original questions</span><span>Timed or untimed</span><span>Explanations after submission</span></div>
    </header>
    <section aria-labelledby="mock-choice-heading"><h2 id="mock-choice-heading">Full mocks</h2><Cards exams={fullMocks}/></section>
    <section aria-labelledby="module-choice-heading"><h2 id="module-choice-heading">Modules and short practice</h2><Cards exams={modules}/></section>
    <section className={styles.about}><h2>Practise a course topic</h2><p>Open a unit in your course and choose timed topic practice. It uses the current questions added by your course administrators, with written self-review after submission.</p><Link href="/exam-prep">Choose a course topic →</Link></section>
    <section className={styles.about}><h2>A useful rehearsal, with clear limits</h2><p>These are original FocusED materials. A SAT math module is a fixed section, rather than a complete adaptive SAT. IELTS short sets contain a single passage; a full Academic Reading paper has three passages and 40 questions in 60 minutes. Check each card’s scope before starting. Results show correct answers, without estimating a SAT score or IELTS band.</p><p>Attempts stay in this page session. Refreshing or leaving the page clears your work. You can choose untimed practice and use browser zoom at any time.</p><Link href="/exam-prep">Explore the subject library →</Link></section>
  </div>;
}
