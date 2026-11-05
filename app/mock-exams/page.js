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
const satModules = mockExams.filter(exam => exam.kind === 'math');
const shortReading = mockExams.filter(exam => exam.kind === 'reading' && !fullMocks.includes(exam));
function Cards({ exams }) { return <div className={styles.cards}>{exams.map(exam => <article className={styles.card} key={exam.slug}>
    <p className={styles.eyebrow}>{exam.qualification}</p><h3><Link href={'/mock-exams/' + exam.slug}>{exam.title}</Link></h3>
    <p>{exam.description}</p><p className={styles.scope}>{exam.scope}</p>
    <div className={styles.cardBottom}><span>{exam.questions.length} questions · {exam.minutes} minutes</span><Link className={styles.primary} href={'/mock-exams/' + exam.slug}>Open practice <span aria-hidden="true">→</span></Link></div>
</article>)}</div>; }

export default function MockExamsPage() {
  return <div className={styles.page} lang="en">
    <header className={styles.hero}>
      <p className={styles.eyebrow}>THE FOCUSED PRACTICE ROOM</p>
      <h1>SAT and IELTS practice.<br />One clear place to start.</h1>
      <p className={styles.lead}>Build a skill, rehearse a module or sit a full Reading paper. Choose the format you need, work with a clock, then use the explanations to decide what to study next. No account needed to practise.</p>
      <div className={styles.facts}><span>Timed or untimed</span><span>Reading, Math and listening</span><span>Explanations after submission</span></div>
      <nav className={styles.jumpNav} aria-label="Choose practice format"><a href="#full-reading">Full Reading mocks ↓</a><a href="#sat">SAT modules ↓</a><a href="#ielts-listening">IELTS listening ↓</a><a href="#topic-practice">Course topics ↓</a></nav>
    </header>
    <section id="full-reading" aria-labelledby="mock-choice-heading"><h2 id="mock-choice-heading">Full IELTS Reading mocks</h2><Cards exams={fullMocks}/></section>
    <section id="sat" aria-labelledby="sat-choice-heading"><h2 id="sat-choice-heading">SAT module practice</h2><div className={styles.cards}>
      <article className={styles.card}><p className={styles.eyebrow}>DIGITAL SAT · PUBLISHED COURSE BANK</p><h3><Link href="/mock-exams/sat-modules?section=reading-writing">Reading and Writing · Practice module 1</Link></h3><p>One question at a time, a passage highlighter, review flags and a question menu. After review, go straight to the question’s study topic.</p><p className={styles.scope}>One fixed original module. No adaptive routing or scaled-score prediction.</p><div className={styles.cardBottom}><span>27 questions · 32 minutes</span><Link className={styles.primary} href="/mock-exams/sat-modules?section=reading-writing">Open Reading and Writing →</Link></div></article>
      <article className={styles.card}><p className={styles.eyebrow}>DIGITAL SAT · PUBLISHED COURSE BANK</p><h3><Link href="/mock-exams/sat-modules?section=math">Math · Practice module 1</Link></h3><p>Multiple-choice and numeric questions, continuous timing and links to the official external Desmos testing calculator.</p><p className={styles.scope}>One fixed original module. Your course administrators maintain the published questions.</p><div className={styles.cardBottom}><span>22 questions · 35 minutes</span><Link className={styles.primary} href="/mock-exams/sat-modules?section=math">Open Math →</Link></div></article>
    </div><Cards exams={satModules}/></section>
    <section aria-labelledby="short-reading-heading"><h2 id="short-reading-heading">Short IELTS Reading practice</h2><Cards exams={shortReading}/></section>
    <section id="ielts-listening" className={styles.about}><h2>IELTS Listening room</h2><p>Three original recordings with 18 map, completion and multiple-choice questions. Use study playback to learn, or try once-only playback for a focused drill. These short synthetic-voice recordings are skill practice rather than a complete Listening mock.</p><Link className={styles.primary} href="/mock-exams/ielts-listening">Open listening practice →</Link></section>
    <section id="topic-practice" className={styles.about}><h2>Practise a course topic</h2><p>Open a unit in your course and choose timed topic practice. It uses the current questions added by your course administrators, with written self-review after submission.</p><Link href="/exam-prep">Choose a course topic →</Link></section>
    <section className={styles.about}><h2>A useful rehearsal, with clear limits</h2><p>These are original FocusED materials. SAT modules are fixed sections, rather than a complete adaptive SAT. A full Academic Reading paper has three passages and 40 questions in 60 minutes; it is one part of IELTS. Check each card’s scope before starting. Results show correct answers, without estimating a SAT score or IELTS band.</p><p>Each practice screen explains how its attempt is saved. You can choose untimed practice and use browser zoom at any time.</p><Link href="/exam-prep">Explore the subject library →</Link></section>
  </div>;
}
