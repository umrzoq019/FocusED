import GuestOnly from '../components/GuestOnly';
import Link from 'next/link';
import { publicStudyGuides } from '../../content/public-study-guides.mjs';
import { publicPageMetadata } from '../lib/public-site.mjs';
import KnowledgeAtlas from './KnowledgeAtlas';
import styles from './learn.module.css';

export const metadata = publicPageMetadata({
  title: 'Knowledge atlas and free study guides',
  description: 'Learn each concept once and see every exam that tests it: SAT, IELTS, DTM, IGCSE, A Level, AP and IB. Original FocusED lessons with worked examples and instant feedback, no account needed.',
  path: '/learn',
});

export default function LearnPage() {
  return <div className={styles.page} lang="en">
    <header className={styles.hero}>
      <h1>Learn it once.<br /><span>Use it in every exam.</span></h1>
      <p className={styles.lead}>FocusED arranges knowledge by subject, not by exam board. Quadratics are quadratics whether SAT, DTM or A Level asks about them. Choose your exam and the atlas highlights what it tests.</p>
      <div className={styles.heroFacts}><GuestOnly><span>No account needed</span></GuestOnly><span>Short, self-paced lessons</span><span>Original practice</span></div>
      <a className={styles.primaryButton} href="#atlas">Open the atlas <span aria-hidden="true">↓</span></a>
    </header>
    <KnowledgeAtlas />
    <section className={styles.guideSection} id="choose-a-guide" aria-labelledby="guide-title">
      <div className={styles.sectionHeading}><div><h2 id="guide-title">Lessons you can start now</h2></div><p>Each one is a short explanation, a worked example and checks with feedback. Lessons are taught in English.</p></div>
      <div className={styles.guideGrid}>{publicStudyGuides.map((guide, index) => <article className={styles.guideCard} key={guide.slug}>
        <div className={styles.cardTop}><span className={styles.cardNumber} aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><span className={styles.tag}>{guide.subject}</span></div>
        <h3><Link href={'/learn/' + guide.slug}>{guide.shortTitle}</Link></h3>
        <p>{guide.summary}</p>
        <ul className={styles.cardOutcomes}>{guide.outcomes.slice(0, 2).map(outcome => <li key={outcome}>{outcome}</li>)}</ul>
        <div className={styles.cardBottom}><span>{guide.minutes} min · {guide.questions.length} checks</span><Link href={'/learn/' + guide.slug} className={styles.textLink} aria-label={'Start ' + guide.shortTitle}>Start lesson <span aria-hidden="true">↗</span></Link></div>
      </article>)}</div>
    </section>
    <section className={styles.method} aria-labelledby="method-title"><div><h2 id="method-title">Understand. Try. Reflect.</h2></div><ol><li><strong>Build the idea</strong><span>Start with a short explanation and a clear goal.</span></li><li><strong>Follow a worked example</strong><span>See each decision, including why common mistakes happen.</span></li><li><strong>Check your understanding</strong><span>Use a hint if you need one. Every answer comes with an explanation.</span></li></ol></section>
    <section className={styles.nextSection}><div><h2>Ready for the next topic?</h2><p>Explore ordered units, deeper practice and official resource links in the preparation library.</p></div><Link className={styles.primaryButton} href="/exam-prep">Explore exam preparation <span aria-hidden="true">→</span></Link></section>
    <p className={styles.provenance}>These are original FocusED sample lessons for individual curriculum topics. They are not official examination questions, full courses or score predictions.</p>
  </div>;
}