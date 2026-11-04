import Link from 'next/link';
import { publicStudyGuides } from '../../content/public-study-guides.mjs';
import { publicPageMetadata } from '../lib/public-site.mjs';
import styles from './learn.module.css';

export const metadata = publicPageMetadata({
  title: 'Free study guides and practice',
  description: 'Start learning with original FocusED guides for SAT algebra, IELTS reading evidence and AP calculus. Worked examples and instant practice feedback, without an account.',
  path: '/learn',
});

export default function LearnPage() {
  return <div className={styles.page} lang="en">
    <header className={styles.hero}>
      <p className={styles.eyebrow}>THE FOCUSED STUDY GUIDES</p>
      <h1>A small lesson.<br /><span>A useful next step.</span></h1>
      <p className={styles.lead}>Pick one skill, see how it works, then try it yourself. Clear explanations and helpful feedback, at your pace.</p>
      <div className={styles.heroFacts}><span>No account needed</span><span>15–18 minutes each</span><span>Original practice</span></div>
      <a className={styles.primaryButton} href="#choose-a-guide">Choose a guide <span aria-hidden="true">↓</span></a>
    </header>
    <section className={styles.guideSection} id="choose-a-guide" aria-labelledby="guide-title">
      <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>START WHERE YOU ARE</p><h2 id="guide-title">What would you like to understand?</h2></div><p>Three focused lessons from topics in our existing preparation library. Teaching language: English.</p></div>
      <div className={styles.guideGrid}>{publicStudyGuides.map((guide, index) => <article className={styles.guideCard} key={guide.slug}>
        <div className={styles.cardTop}><span className={styles.cardNumber} aria-hidden="true">0{index + 1}</span><span className={styles.tag}>{guide.subject}</span></div>
        <h3><Link href={'/learn/' + guide.slug}>{guide.shortTitle}</Link></h3>
        <p>{guide.summary}</p>
        <ul className={styles.cardOutcomes}>{guide.outcomes.slice(0, 2).map(outcome => <li key={outcome}>{outcome}</li>)}</ul>
        <div className={styles.cardBottom}><span>{guide.minutes} min · {guide.questions.length} checks</span><Link href={'/learn/' + guide.slug} className={styles.textLink} aria-label={'Start ' + guide.shortTitle}>Start lesson <span aria-hidden="true">↗</span></Link></div>
      </article>)}</div>
    </section>
    <section className={styles.method} aria-labelledby="method-title"><div><p className={styles.eyebrow}>A COMFORTABLE WAY TO LEARN</p><h2 id="method-title">Understand. Try. Reflect.</h2></div><ol><li><strong>Build the idea</strong><span>Start with a short explanation and a clear goal.</span></li><li><strong>Follow a worked example</strong><span>See each decision, including why common mistakes happen.</span></li><li><strong>Check your understanding</strong><span>Use a hint if you need one. Every answer comes with an explanation.</span></li></ol></section>
    <section className={styles.nextSection}><div><h2>Ready for the next topic?</h2><p>Explore ordered units, deeper practice and official resource links in the preparation library.</p></div><Link className={styles.primaryButton} href="/exam-prep">Explore exam preparation <span aria-hidden="true">→</span></Link></section>
    <p className={styles.provenance}>These are original FocusED sample lessons within existing course topics. They are not official examination questions, full courses or score predictions.</p>
  </div>;
}
