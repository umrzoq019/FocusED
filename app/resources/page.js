import Link from 'next/link';
import { ProductIcon } from '../components/AppIcons';
import styles from './resources.module.css';

export const metadata = {
    title: 'Free study resources, national materials and exam practice',
    description: 'Study an original IELTS Writing Task 2 guide or try an answered A level binary worksheet. Read, practice and print free FocusED resources without an account.',
    alternates: { canonical: '/resources' },
    openGraph: { title: 'Free IELTS and Computer Science resources | FocusED', description: 'Original IELTS writing guidance and answered A level Computer Science practice. No account needed.', url: '/resources', type: 'website', images: [{ url: '/resources/opengraph-image', width: 1200, height: 630, alt: 'Free FocusED IELTS writing guide and A level Computer Science worksheet' }] },
    twitter: { card: 'summary_large_image', images: ['/resources/opengraph-image'] },
};

const resources = [
    { href: '/national-library', category: 'O‘zbekiston · Darsliklar va sertifikatlar', icon: 'book', title: 'Uzbek textbooks and national exam materials.', description: 'Find dated school textbooks, BMB/DTM resources and national-certificate guidance, with source links and clear edition evidence.', details: 'Filter by subject, exam and publication year · Uzbek interface', action: 'Open the national library' },
    { href: '/mock-exams', category: 'SAT · IELTS', icon: 'document', title: 'Practice in an exam workspace.', description: 'Use timed or untimed original sets, mark questions to revisit, and review explanations after submitting.', details: 'SAT math module · IELTS short reading practices · raw results', action: 'Choose mock practice' },
    { href: '/resources/calculators', category: 'IELTS · SAT · A Level · YaDI', icon: 'target', title: 'Score calculators.', description: 'Work out an IELTS overall band, a SAT total, an A Level grade and UCAS points, or YaDI points out of 189.' },
    { href: '/resources/ielts-writing-task-2', category: 'IELTS · Writing', icon: 'document', title: 'Writing Task 2: plan, write and review.', description: 'An original essay question, a worked plan and an annotated response. Use the revision checklist on your own writing.', details: '40-minute workflow · 300-word example · revision checklist', action: 'Open the writing guide' },
    { href: '/resources/a-level-computer-science-binary', category: 'AS / A level · Computer Science', icon: 'book', title: 'Binary and two’s complement: a practice worksheet.', description: 'Learn signed binary with two worked examples, then answer twelve questions and check your working against the mark scheme.', details: '12 questions · 24 marks · answers and working', action: 'Open the binary worksheet' },
];
const data = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'FocusED free study resources', url: 'https://focused-edu.vercel.app/resources', isAccessibleForFree: true, inLanguage: 'en', mainEntity: { '@type': 'ItemList', itemListElement: resources.map((resource, index) => ({ '@type': 'ListItem', position: index + 1, name: resource.title, url: 'https://focused-edu.vercel.app' + resource.href })) } };

export default function ResourcesPage() {
    return <div className={styles.page} lang="en">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
        <header className={styles.intro}><p className={styles.eyebrow}>Free study resources</p><h1>Understand the topic.<br/>Practice for the exam.</h1><p>Explore Uzbek national materials, try original SAT and IELTS practice, or work through an answered study guide. Start without an account.</p><span className={styles.access}>Original teaching and clearly identified external sources</span></header>
        <section className={styles.grid} aria-label="Choose a free study resource">{resources.map(resource => <article className={styles.card} key={resource.href}><div className={styles.category}><span className={styles.icon}><ProductIcon name={resource.icon} size={22}/></span>{resource.category}</div><h2><Link href={resource.href} prefetch={false}>{resource.title}</Link></h2><p>{resource.description}</p><p className={styles.details}>{resource.details}</p><Link href={resource.href} prefetch={false} className={styles.resourceLink}>{resource.action}<span aria-hidden="true">→</span></Link></article>)}</section>
        <section className={styles.use}><h2>A short study session, with a clear purpose.</h2><ol><li><strong>Understand.</strong><span>Read the explanation and follow the reasoning in the example.</span></li><li><strong>Try it.</strong><span>Work independently before opening the answers or model response.</span></li><li><strong>Review.</strong><span>Explain your mistake, improve your answer and decide what to practice next.</span></li></ol></section>
        <aside className={styles.teachers}><div><p className={styles.eyebrow}>For students and teachers</p><h2>Useful on your own. Easy to share with a class.</h2><p>Share a resource link or print a copy for study. These are original FocusED teaching materials, with official syllabus or assessment references identified on each page. They are not official past papers or a promise of an examination score.</p><p lang="uz">Bepul materiallarni akkauntsiz o‘qing, mashqlarni bajaring va javoblaringizni tekshiring. Savol yoki takliflaringizni bizga yozishingiz mumkin.</p></div><Link href="/contact" className="btn btn-outline">Suggest an improvement</Link></aside>
        <section className={styles.next}><div><h2>Continue with your qualification.</h2><p>Browse the course sequence, study a lesson and practice its questions. Free accounts include two course enrollments.</p></div><div className={styles.actions}><Link href="/exam-prep/ielts" prefetch={false} className="btn btn-primary">IELTS preparation</Link><Link href="/exam-prep/a-level" prefetch={false} className="btn btn-outline">AS / A level preparation</Link></div></section>
    </div>;
}
