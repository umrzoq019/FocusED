import Link from 'next/link';
import { mockExams } from '../../content/mock-exams.mjs';
import { publicPageMetadata } from '../lib/public-site.mjs';
import styles from './mock-exams.module.css';

export const metadata = publicPageMetadata({
  title: 'SAT and IELTS mock practice',
  description: 'Practise SAT Reading and Writing and Math modules and IELTS Academic Reading, full-audio Listening, Writing and Speaking papers. Use exam-style tools, continuous timers, answer review and provisional Writing feedback.',
  path: '/mock-exams',
});

const fullMocks = mockExams.filter(exam => exam.kind === 'reading' && exam.questions.length === 40 && exam.minutes === 60);
const satMath = mockExams.filter(exam => exam.kind === 'math');
const satReadingWriting = mockExams.filter(exam => exam.kind === 'rw');
const shortReading = mockExams.filter(exam => exam.kind === 'reading' && !fullMocks.includes(exam));
function Cards({ exams, lead }) { return <div className={styles.cards}>{lead}{exams.map(exam => <article className={styles.card} key={exam.slug}>
    <p className={styles.eyebrow}>{exam.qualification}</p><h3><Link href={'/mock-exams/' + exam.slug}>{exam.title}</Link></h3>
    <p>{exam.description}</p><p className={styles.scope}>{exam.scope}</p>
    <div className={styles.cardBottom}><span>{exam.questions.length} questions · {exam.minutes} minutes</span><Link className={styles.primary} href={'/mock-exams/' + exam.slug}>Open practice <span aria-hidden="true">→</span></Link></div>
</article>)}</div>; }

export default function MockExamsPage() {
  return <div className={styles.page} lang="en">
    <header className={styles.hero}>
      <p className={styles.eyebrow}>THE FOCUSED PRACTICE ROOM</p>
      <h1>SAT and IELTS practice.<br />One clear place to start.</h1>
      <p className={styles.lead}>Build a skill, rehearse a SAT module or sit a full IELTS skill paper. Work with the clock, highlight the evidence and use the review to decide what to study next. Practice is available without an account.</p>
      <div className={styles.facts}><span>Timed or untimed</span><span>SAT · IELTS Reading, Listening, Writing, Speaking</span><span>Explanations and self-review</span></div>
      <p><Link className={styles.primary} href="/mock-exams/ielts">Open the IELTS Academic centre →</Link></p>
      <nav className={styles.jumpNav} aria-label="Choose practice format"><a href="#full-reading">Full Reading mocks ↓</a><a href="#sat">SAT modules ↓</a><a href="#ielts-listening">IELTS listening ↓</a><a href="#ielts-speaking">IELTS speaking ↓</a><a href="#topic-practice">Course topics ↓</a></nav>
    </header>
    <section id="full-reading" aria-labelledby="mock-choice-heading"><h2 id="mock-choice-heading">Full IELTS Reading mocks</h2><Cards exams={fullMocks}/></section>
    <section id="sat" aria-labelledby="sat-choice-heading"><h2 id="sat-choice-heading">SAT module practice</h2><h3 className={styles.groupTitle}>Reading and Writing · {satReadingWriting.length + 1} modules</h3><Cards exams={satReadingWriting} lead={<>
      <article className={styles.card}><p className={styles.eyebrow}>DIGITAL SAT · PUBLISHED COURSE BANK</p><h3><Link href="/mock-exams/sat-modules?section=reading-writing">Reading and Writing · Practice module 1</Link></h3><p>One question at a time, a passage highlighter, review flags and a question menu. After review, go straight to the question’s study topic.</p><p className={styles.scope}>One fixed original module. No adaptive routing or scaled-score prediction.</p><div className={styles.cardBottom}><span>27 questions · 32 minutes</span><Link className={styles.primary} href="/mock-exams/sat-modules?section=reading-writing">Open Reading and Writing →</Link></div></article>
    </>}/>
    <h3 className={styles.groupTitle}>Math · {satMath.length + 1} modules</h3><Cards exams={satMath} lead={<>
      <article className={styles.card}><p className={styles.eyebrow}>DIGITAL SAT · PUBLISHED COURSE BANK</p><h3><Link href="/mock-exams/sat-modules?section=math">Math · Practice module 1</Link></h3><p>Multiple-choice and numeric questions, continuous timing and the official Desmos testing calculator inside your practice screen.</p><p className={styles.scope}>One fixed original module. Your course administrators maintain the published questions.</p><div className={styles.cardBottom}><span>22 questions · 35 minutes</span><Link className={styles.primary} href="/mock-exams/sat-modules?section=math">Open Math →</Link></div></article>
    </>}/></section>
    <section aria-labelledby="short-reading-heading"><h2 id="short-reading-heading">Short IELTS Reading practice</h2><Cards exams={shortReading}/></section>
    <section id="ielts-listening" className={styles.about}><h2>Full IELTS Listening, with complete audio</h2><p>Four parts and 40 questions with a continuous original recording, preparation pauses and two minutes to check your answers. Practise once-only playback, or use study mode to replay and inspect transcript evidence. The recording uses two synthetic British voices.</p><Link className={styles.primary} href="/mock-exams/listening-full">Open full Listening →</Link><p><Link href="/mock-exams/ielts-listening">Build a skill with the three shorter listening drills →</Link></p></section>
    <section className={styles.about}><h2>IELTS Academic Writing</h2><p>Choose an original Task 1 visual and Task 2 essay pair. Use the writing panes, word counts, continuous timer and self-check rubric. Signed-in learners can request provisional feedback against the four IELTS criteria using existing credits and assessment allowances.</p><Link className={styles.primary} href="/mock-exams/writing">Choose a Writing paper →</Link></section>
    <section id="ielts-speaking" className={styles.about}><h2>IELTS Academic Speaking</h2><p>Six original tests that follow the real three-part shape: an interview, a long turn with one minute to plan and two minutes to speak, and a discussion. Optionally record yourself and listen back, then check your answers against fluency, vocabulary, grammar and pronunciation. Nothing is uploaded and no account is needed.</p><Link className={styles.primary} href="/mock-exams/speaking">Choose a Speaking test →</Link></section>
    <section id="topic-practice" className={styles.about}><h2>Practise a course topic</h2><p>Open a unit in your course and choose timed topic practice. It uses the current questions added by your course administrators, with written self-review after submission.</p><Link href="/exam-prep">Choose a course topic →</Link></section>
    <section className={styles.about}><h2>A useful rehearsal, with clear limits</h2><p>These are original FocusED materials. SAT modules are fixed sections and show raw marks. Full IELTS papers rehearse individual skills; Reading and Listening show correct-answer counts. Writing feedback is a provisional learning estimate and can differ from an examiner’s mark. Speaking is self-assessed because there is no examiner.</p><p>Each practice screen explains its timing and saving behavior. Browser zoom and keyboard navigation remain available.</p><Link href="/exam-prep">Explore the subject library →</Link></section>
  </div>;
}
