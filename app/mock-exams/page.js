import GuestOnly from '../components/GuestOnly';
import Link from 'next/link';
import { mockExams } from '../../content/mock-exams.mjs';
import { ieltsWritingMocks } from '../../content/ielts-writing-mocks.mjs';
import { ieltsSpeakingMocks } from '../../content/ielts-speaking-mocks.mjs';
import { SAT_DOMAINS, satSectionParam } from '../lib/sat-study-links.mjs';
import { drillSetCount } from '../lib/sat-drill.mjs';
import { buildPracticeIndex } from '../lib/practice-search.mjs';
import { publicPageMetadata } from '../lib/public-site.mjs';
import { UZBEKISTAN_PRACTICE } from '../lib/uzbekistan-assessments.mjs';
import PracticeSearch from './PracticeSearch';
import { yadiMocks } from '../../content/yadi-mocks.mjs';
import { alevelMocks } from '../../content/alevel-pure-mocks.mjs';
import styles from './mock-exams.module.css';

export const metadata = publicPageMetadata({
  title: 'Mock exams and school diagnostics',
  description: 'Practice SAT, IELTS Academic and Uzbekistan school assessments. Use timers, work through practice questions and review your results.',
  path: '/mock-exams',
});

// Module 1 of each SAT section comes from the published course bank and is not in the static list.
const satReadingWriting = mockExams.filter(exam => exam.kind === 'rw').length + 1;
const satMath = mockExams.filter(exam => exam.kind === 'math').length + 1;
const fullReading = mockExams.filter(exam => exam.kind === 'reading' && exam.questions.length === 40 && exam.minutes === 60).length;
const shortReading = mockExams.filter(exam => exam.kind === 'reading' && !(exam.questions.length === 40 && exam.minutes === 60)).length;
const moduleNumber = exam => Number(/module (\d+)/i.exec(exam.title)?.[1]) || 0;
const practiceIndex = buildPracticeIndex({
  exams: mockExams,
  drills: Object.fromEntries(['math', 'rw'].map(kind => [kind, Object.fromEntries(SAT_DOMAINS[kind].map(row => [row.unit, drillSetCount(mockExams, kind, row.domain)]))])),
  moduleLinks: ['math', 'rw'].flatMap(kind => [{ kind, number: 1, href: '/mock-exams/sat-modules?section=' + satSectionParam(kind) }, ...mockExams.filter(exam => exam.kind === kind).map(exam => ({ kind, number: moduleNumber(exam), href: '/mock-exams/' + exam.slug }))]),
  writing: ieltsWritingMocks,
  speaking: ieltsSpeakingMocks,
});
const plural = (count, word) => count + ' ' + word + (count === 1 ? '' : 's');

export default function MockExamsPage() {
  return <div className={styles.page} lang="en">
    <header className={styles.hero}>
      <p className={styles.eyebrow}>THE FOCUSED PRACTICE ROOM</p>
      <h1>Mock exams and diagnostics</h1>
      <p className={styles.lead}>Practice SAT, IELTS, YaDI, A Level Mathematics or Uzbekistan school assessments. Work with the clock or without it, then use your results to decide what to study next.<GuestOnly> No account needed.</GuestOnly></p>
      <div className={styles.actions}><Link className={styles.button} href="/question-bank">Topical question bank · every exam and subject</Link><Link className={styles.button} href={UZBEKISTAN_PRACTICE}>Uzbekistan school assessments · Grades 4, 7, 9 and 11</Link></div>
    </header>
    <PracticeSearch index={practiceIndex} />
    <div className={styles.chooser}>
      <section id="sat" className={styles.chooseCard} aria-labelledby="sat-choice-heading">
        <p className={styles.eyebrow}>DIGITAL SAT</p>
        <h2 id="sat-choice-heading">SAT practice centre</h2>
        <p>Fixed modules with a question menu, a text highlighter, answer elimination and the Desmos calculator for Math. After each module your results point to the lesson for the domain you need most.</p>
        <ul className={styles.parts}>
          <li><Link href="/mock-exams/sat#reading-writing">Reading and Writing</Link><span>{plural(satReadingWriting, 'module')} · 27 questions · 32 min</span></li>
          <li><Link href="/mock-exams/sat#math">Math</Link><span>{plural(satMath, 'module')} · 22 questions · 35 min</span></li>
          <li><Link href="/mock-exams/contest">Weekly contest</Link><span>Earn XP from practice tests · leagues and class contests</span></li>
          <li><a href="https://split-focused.vercel.app" target="_blank" rel="noopener noreferrer">Split speed drills ↗</a><span>Keyboard-first timed SAT Math sprints with instant splits</span></li>
        </ul>
        <Link className={styles.primary} href="/mock-exams/sat">Open the SAT centre <span aria-hidden="true">→</span></Link>
      </section>
      <section id="ielts" className={styles.chooseCard} aria-labelledby="ielts-choice-heading">
        <p className={styles.eyebrow}>IELTS ACADEMIC</p>
        <h2 id="ielts-choice-heading">IELTS Academic centre</h2>
        <p>One practice place for all four skills, with full papers and shorter drills. Reading and Listening show correct-answer counts, Writing can be checked against the four criteria, and Speaking is self-assessed.</p>
        <ul className={styles.parts}>
          <li id="full-reading"><Link href="/mock-exams/ielts#reading">Reading</Link><span>{plural(fullReading, 'full paper')} · {plural(shortReading, 'short set')}</span></li>
          <li id="ielts-listening"><Link href="/mock-exams/ielts#listening">Listening</Link><span>Full paper with audio · 3 short drills</span></li>
          <li><Link href="/mock-exams/ielts#writing">Writing</Link><span>{plural(ieltsWritingMocks.length, 'paper')} · optional feedback</span></li>
          <li id="ielts-speaking"><Link href="/mock-exams/ielts#speaking">Speaking</Link><span>{plural(ieltsSpeakingMocks.length, 'test')} · private recording</span></li>
        </ul>
        <Link className={styles.primary} href="/mock-exams/ielts">Open the IELTS centre <span aria-hidden="true">→</span></Link>
      </section>
      <section id="yadi" className={styles.chooseCard} aria-labelledby="yadi-choice-heading" lang="uz">
        <p className={styles.eyebrow}>YaDI · DTM</p>
        <h2 id="yadi-choice-heading">Yagona Davlat Imtihoni</h2>
        <p>Majburiy fanlar bloki, mutaxassislik fanlari va 189 ballik to‘liq test. Natija YaDI vaznlari (1,1 · 3,1 · 2,1) bo‘yicha ballda va har bir fan kesimida chiqadi, har bir savol izohi bilan.</p>
        <ul className={styles.parts}>
          {yadiMocks.map(exam => <li key={exam.slug}><Link href={'/mock-exams/' + exam.slug}>{exam.title.replace('YaDI · ', '')}</Link><span>{exam.questions.length} ta savol · {exam.minutes} daqiqa · {Math.round(exam.questions.reduce((sum, question) => sum + question.points, 0) * 10) / 10} ball</span></li>)}
          <li><Link href="/resources/calculators#yadi">Ball hisoblagich</Link><span>189 ballik tizim</span></li>
        </ul>
        <Link className={styles.primary} href={'/mock-exams/' + (yadiMocks.find(exam => exam.minutes >= 180) || yadiMocks[0]).slug}>To‘liq testni boshlash <span aria-hidden="true">→</span></Link>
      </section>
      <section id="a-level" className={styles.chooseCard} aria-labelledby="a-level-choice-heading">
        <p className={styles.eyebrow}>A LEVEL MATHEMATICS</p>
        <h2 id="a-level-choice-heading">A Level practice sets</h2>
        <p>Short-answer sets across a whole paper’s topics, each with a worked solution. Your results show which topic to revise first. Equivalent forms such as 3/4 and 0.75 are both accepted.</p>
        <ul className={styles.parts}>
          {alevelMocks.map(exam => <li key={exam.slug}><Link href={'/mock-exams/' + exam.slug}>{exam.title.replace('A Level Mathematics · ', '')}</Link><span>{exam.questions.length} questions · {exam.minutes} min · {new Set(exam.questions.map(question => question.domain)).size} topics</span></li>)}
          <li><Link href="/resources/calculators#a-level">Grade calculator</Link><span>UCAS points and your own grade boundaries</span></li>
        </ul>
        <Link className={styles.primary} href={'/mock-exams/' + alevelMocks[0].slug}>Start Pure 1 practice <span aria-hidden="true">→</span></Link>
      </section>
    </div>
    <section id="centres" className={styles.centres} aria-labelledby="centres-heading">
      <div><p className={styles.eyebrow}>FOR TEACHERS AND LEARNING CENTRES</p><h2 id="centres-heading">Running your own mock test?</h2>
        <p>Paste the answer key and your students' answers to get marks, weak topics and a one-page report for every student, with a ready Telegram message for parents in English, Uzbek or Russian. It runs in your browser and nothing is uploaded.</p></div>
      <Link className={styles.primary} href="/mock-exams/report">Open the report generator <span aria-hidden="true">→</span></Link>
    </section>
    <section id="topic-practice" className={styles.about}><h2>Practice a course topic</h2><p>Find any topic in the <Link href="/question-bank">topical question bank</Link>, or open a unit in your course and choose timed topic practice. Timed sets end with a performance analysis.</p><ul><li><Link href="/question-bank">Topical question bank: all exams and subjects</Link></li><li><Link href="/mock-exams/physics-9702">Cambridge Physics 9702 topical practice</Link></li><li><Link href="/mock-exams/cs-9618">Cambridge Computer Science 9618 topical practice</Link></li><li><Link href="/exam-prep/a-level">Cambridge AS &amp; A Level subjects</Link></li><li><Link href="/exam-prep/ap">Advanced Placement</Link></li><li><Link href="/learn/ib-aa-quadratic-graphs">IB Mathematics: quadratic graphs</Link></li><li><Link href="/exam-prep">All preparation subjects</Link></li></ul></section>
    <section className={styles.about} aria-labelledby="paper-tools-heading"><h2 id="paper-tools-heading">Create or check a practice paper</h2><ul><li><Link href="/exam-creator">Exam Creator</Link> · Build a paper and a separate mark scheme.</li><li><Link href="/exam-creator?view=checker">Exam Checker</Link> · Review work against a mark scheme.</li></ul></section>
    <section className={styles.about}><h2>A useful rehearsal, with clear limits</h2><p>These are original FocusED materials. SAT modules are fixed sections and show raw marks. Full IELTS papers rehearse individual skills; Reading and Listening show correct-answer counts. Writing feedback is a provisional learning estimate and can differ from an examiner’s mark. Speaking is self-assessed because there is no examiner.</p><p>Each practice screen explains its timing and saving behavior. Browser zoom and keyboard navigation remain available.</p><Link href="/exam-prep">Explore the subject library →</Link></section>
  </div>;
}
