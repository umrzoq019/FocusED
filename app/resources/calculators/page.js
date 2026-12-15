import Link from 'next/link';
import ScoreCalculators from './ScoreCalculators';
import styles from './calculators.module.css';

export const metadata = {
    title: 'IELTS, SAT, A Level and YaDI score calculators',
    description: 'Work out your IELTS overall band, SAT total, A Level grade and UCAS points, or YaDI (DTM) points out of 189. Free, no account needed.',
    alternates: { canonical: '/resources/calculators' },
    openGraph: { title: 'Score calculators | FocusED', description: 'IELTS overall band, SAT total, A Level grade and UCAS points, YaDI points out of 189.', url: '/resources/calculators' },
};

const data = { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'FocusED score calculators', url: 'https://focused-edu.vercel.app/resources/calculators', applicationCategory: 'EducationalApplication', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0' } };

export default function CalculatorsPage() {
    return <div className={styles.page} lang="en">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
        <header className={styles.intro}>
            <p className={styles.crumb}><Link href="/resources">Free resources</Link></p>
            <h1>Score calculators</h1>
            <p>Check what a set of marks is worth before you plan your next practice. Each calculator says where its rules come from.</p>
        </header>
        <ScoreCalculators />
    </div>;
}
