import GuestOnly from '../../../components/GuestOnly';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { practiceStarterHref, practiceStarters } from '../../../../content/practice-starters.mjs';
import { publicPageMetadata } from '../../../lib/public-site.mjs';
import PracticeChecks from '../../../learn/PracticeChecks';
import styles from '../../../learn/learn.module.css';

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(practiceStarters).map(track => ({ track }));
}

export async function generateMetadata({ params }) {
  const { track } = await params;
  if (!Object.hasOwn(practiceStarters, track)) return {};
  const { title, description } = practiceStarters[track];
  return publicPageMetadata({ title, description, path: practiceStarterHref(track) });
}

export default async function PracticeStarterPage({ params }) {
  const { track } = await params;
  if (!Object.hasOwn(practiceStarters, track)) notFound();
  const { title, description, source, passage, next, skills, questions } = practiceStarters[track];
  return <div className={styles.lessonPage} lang="en">
    <nav className={styles.breadcrumbs} aria-label="Practice navigation">
      <Link href="/mock-exams">All exam practice</Link>
      <Link href={next.href}>{track === 'sat' ? 'SAT modules' : 'IELTS Reading papers'}</Link>
    </nav>
    <header className={styles.lessonHeader}>
      <h1>{title}</h1>
      <p className={styles.lead}>{description}</p>
      <div className={styles.heroFacts}><span>{questions.length} questions</span><span>Untimed</span><GuestOnly><span>No account needed</span></GuestOnly></div>
      <p className={styles.provenance}>Original FocusED practice. Results show how you did on this short set.</p>
    </header>
    {passage && <details open className={styles.practicePassage}>
      <summary>{passage.title}</summary>
      {passage.paragraphs.map(([label, paragraph]) => <p key={label}><strong>{label}.</strong> {paragraph}</p>)}
    </details>}
    <PracticeChecks key={track} questions={questions} studyPlan={{ skills, next }} />
    <p className={styles.provenance}><a href={source}>Official exam format and scope</a></p>
  </div>;
}
