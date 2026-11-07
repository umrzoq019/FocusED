import Link from 'next/link';
import { publicPageMetadata, serializeStructuredData, SITE_ORIGIN } from '../lib/public-site.mjs';
import WatchPlayer from './WatchPlayer';
import { videos } from './video-library.mjs';
import styles from './watch.module.css';

export const metadata = publicPageMetadata({
    title: 'Watch the platform tour',
    description: 'See FocusED in action: exam creator, exam checker, online classroom, interactive lessons, IELTS and SAT practice, national preparation and course authoring. English narration and subtitles.',
    path: '/watch',
});

const videoSchema = {
    '@context': 'https://schema.org',
    '@graph': Object.entries(videos).map(([id, video]) => ({
        '@type': 'VideoObject',
        name: video.title,
        description: video.description,
        thumbnailUrl: SITE_ORIGIN + video.poster,
        contentUrl: SITE_ORIGIN + video.file,
        embedUrl: `${SITE_ORIGIN}/watch#${id}`,
        uploadDate: '2026-11-07T00:00:00Z',
        duration: id === 'tour' ? 'PT10M37.8S' : 'PT1M22.2S',
        inLanguage: 'en',
    })),
};

export default function WatchPage() {
    return <div className={styles.page} lang="en">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeStructuredData(videoSchema) }} />
        <div className={styles.container}>
            <header className={styles.header}>
                <Link href="/" className={styles.backLink}>← Back to FocusED</Link>
                <p className={styles.eyebrow}>See the workspace in action</p>
                <h1>One platform.<br /><span>See how it fits together.</span></h1>
                <p className={styles.introduction}>Create an exam, check the work and bring it into your classroom. Explore the lessons, exam practice and planning tools that support the next step.</p>
            </header>

            <WatchPlayer />

            <section className={styles.explore} aria-labelledby="explore-title">
                <div><p className={styles.eyebrow}>Try it for yourself</p><h2 id="explore-title">Start with what you need today.</h2></div>
                <div className={styles.routeCards}>
                    <Link href="/exam-creator"><strong>Create a paper <span aria-hidden="true">→</span></strong><span>Questions, marks, rubrics and printable papers.</span></Link>
                    <Link href="/exam-prep"><strong>Find your course <span aria-hidden="true">→</span></strong><span>Explore lessons and topic practice by qualification.</span></Link>
                    <Link href="/classes"><strong>Open your classroom <span aria-hidden="true">→</span></strong><span>Classes, assignments and a shared lesson board.</span></Link>
                </div>
                <p className={styles.scopeNote}>The walkthrough uses labelled demo data. AI feedback gives an estimate for review; it is not an official exam grade. IELTS Speaking mocks are coming soon, and national courses state their current starter coverage.</p>
            </section>
        </div>
    </div>;
}
