import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPublicStudyGuide, publicStudyGuides } from '../../../content/public-study-guides.mjs';
import { publicPageMetadata } from '../../lib/public-site.mjs';
import LessonText from '../LessonText';
import PracticeChecks from '../PracticeChecks';
import styles from '../learn.module.css';

export const dynamicParams = false;
export function generateStaticParams() { return publicStudyGuides.map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const guide = getPublicStudyGuide(slug);
  if (!guide) notFound();
  const metadata = publicPageMetadata({
    title: guide.shortTitle + ': free guide and practice',
    description: guide.summary,
    path: '/learn/' + guide.slug,
  });
  metadata.openGraph.type = 'article';
  metadata.openGraph.modifiedTime = guide.updatedAt;
  return metadata;
}

export default async function StudyGuidePage({ params }) {
  const { slug } = await params;
  const guide = getPublicStudyGuide(slug);
  if (!guide) notFound();
  return <div className={styles.lessonPage} lang="en">
    <nav className={styles.breadcrumbs} aria-label="Breadcrumb"><Link href="/learn">Study guides</Link><span aria-hidden="true">/</span><span aria-current="page">{guide.shortTitle}</span></nav>
    <header className={styles.lessonHeader}><p className={styles.eyebrow}>{guide.subject} · ORIGINAL FOCUSED LESSON</p><h1>{guide.title}</h1><p className={styles.lead}>{guide.summary}</p><div className={styles.heroFacts}><span>{guide.minutes} min suggested</span><span>{guide.questions.length} practice checks</span><span>English</span></div></header>
    <div className={styles.lessonLayout}>
      <aside className={styles.lessonAside}><nav aria-label="In this lesson"><p className={styles.eyebrow}>IN THIS LESSON</p><a href="#your-starting-point">Your starting point</a>{guide.sections.map(section => <a href={'#' + section.id} key={section.id}>{section.title}</a>)}<a href="#worked-examples">Worked examples</a><a href="#practice-checks">Check your understanding</a><a href="#next-step">Your next step</a></nav><Link href="/learn" className={styles.textLink}>← All study guides</Link></aside>
      <article className={styles.lessonContent}>
        <section id="your-starting-point" className={styles.startingPoint}><p className={styles.eyebrow}>YOUR STARTING POINT</p><p><strong>Helpful before you begin:</strong> {guide.prerequisites}</p><h2>By the end, you can…</h2><ul>{guide.outcomes.map(outcome => <li key={outcome}>{outcome}</li>)}</ul></section>
        <p className={styles.introduction}>{guide.introduction}</p>
        {guide.sections.map(section => <section className={styles.teachingSection} id={section.id} key={section.id}><h2>{section.title}</h2>{section.paragraphs.map((paragraph, index) => <p key={index}><LessonText text={paragraph} /></p>)}{section.formula && <LessonText text={'\\[' + section.formula + '\\]'} />}<div className={styles.takeaway}><strong>Keep this idea</strong><p>{section.takeaway}</p></div></section>)}
        <section className={styles.teachingSection} id="worked-examples"><p className={styles.eyebrow}>SEE THE REASONING</p><h2>Worked examples</h2>{guide.examples.map((example, index) => <article className={styles.example} key={example.title}><p className={styles.eyebrow}>EXAMPLE {index + 1}</p><h3>{example.title}</h3>{example.passage && <blockquote className={styles.passage}>{example.passage}</blockquote>}<p className={styles.examplePrompt}>{example.prompt}</p><ol>{example.steps.map(step => <li key={step}><LessonText text={step} /></li>)}</ol><p className={styles.answer}><strong>{example.answer}</strong></p><p className={styles.reflection}>{example.reflection}</p></article>)}</section>
        <aside className={styles.misconception} aria-label="A common misconception"><p className={styles.eyebrow}>A COMMON MISCONCEPTION</p><h3>{guide.misconception.claim}</h3><p>{guide.misconception.correction}</p></aside>
        <section id="practice-checks" className={styles.teachingSection}><p className={styles.eyebrow}>YOUR TURN</p><h2>Check your understanding</h2><p>Try each question before checking. A hint is here when you need one, and every choice has an explanation.</p><PracticeChecks key={guide.slug} questions={guide.questions} context={guide.practiceContext} /></section>
        <section className={styles.lessonNext} id="next-step"><p className={styles.eyebrow}>KEEP GOING</p><h2>Take this skill into the next lesson.</h2><p>Explain one worked example in your own words, then try the linked topic in the preparation library.</p><Link href={guide.next.href} className={styles.primaryButton}>{guide.next.label} <span aria-hidden="true">→</span></Link><Link className={styles.textLink} href="/learn">Choose another study guide</Link></section>
        <p className={styles.provenance}>Original FocusED sample lesson · Updated {guide.updatedAt}. This guide deepens an existing course topic; it does not represent a complete syllabus or an official examination paper.</p>
      </article>
    </div>
  </div>;
}
