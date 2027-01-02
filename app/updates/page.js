import Link from 'next/link';
import PublicFooter from '../components/PublicFooter';
import { ProductIcon } from '../components/AppIcons';
import styles from './updates.module.css';

export const metadata = {
    title: 'Platform updates',
    description: 'See what is new in FocusED: clearer study lessons, original topic practice, connected assessments, university planning and community.',
    alternates: { canonical: '/updates' },
    openGraph: { title: 'A clearer way to study | FocusED', description: 'Explore the latest FocusED learning workspace.', url: '/updates', type: 'website', images: [{ url: '/updates/opengraph-image', width: 1200, height: 630, alt: 'FocusED: a clearer way to study, practice and plan your next step' }] },
    twitter: { card: 'summary_large_image', title: 'A clearer way to study | FocusED', description: 'Explore the latest FocusED learning workspace.', images: ['/updates/opengraph-image'] },
};

const changes = [
    ['book', 'A reader built around studying', 'Move between an explanation, worked examples and recall practice. Follow a course lesson into its preparation topic.'],
    ['calculator', 'More practice where it matters', 'The latest expansion develops existing A-level Mathematics, IELTS and AP Calculus AB/BC units with original answered questions and workshops.'],
    ['document', 'Assessment that stays editable', 'Build and edit papers, set marks and rubrics, and print student and markscheme versions separately.'],
];

export default function UpdatesPage() {
    return <div className={styles.page} lang="en">
        <div className={styles.container}>
            <header className={styles.indexHeader}>
                <p className={styles.eyebrow}>From the FocusED team</p>
                <h1>A better place to make progress.</h1>
                <p>Practical improvements to studying, teaching and planning your next step. Here is what has changed, and how to use it.</p>
            </header>
            <article className={styles.videoUpdate} aria-labelledby="video-update-title">
                <div className={styles.meta}><time dateTime="2026-11-07">7 November 2026</time><span>Platform films</span></div>
                <h2 id="video-update-title"><Link href="/watch">See FocusED in action.</Link></h2>
                <p>Watch the launch film or explore the full platform, chapter by chapter: exam creation and checking, online classrooms, course lessons, SAT and IELTS practice, university planning and course authoring.</p>
                <div className={styles.articleActions}>
                    <Link href="/watch" className={styles.primaryButton}>Full platform tour · 10:38<ProductIcon name="arrowRight" size={18} /></Link>
                    <Link href="/watch#launch" className={styles.secondaryButton}>Launch film · 1:22</Link>
                </div>
                <p className={styles.videoNote}>English narration and subtitles. Choose a chapter or watch at your own pace.</p>
            </article>
            <article className={styles.changeCard} style={{marginBottom:28,padding:24,border:'1px solid var(--border-light)',borderRadius:14}} aria-labelledby="jan02-update-title">
                <div className={styles.meta}><time dateTime="2027-01-02">2 January 2027</time><span>Homepage sprint &middot; Localization &amp; SEO</span></div>
                <h2 id="jan02-update-title">Try a 5-question Split sprint right on the homepage &mdash; and share your time</h2>
                <ul style={{margin:'12px 0 16px',paddingLeft:20,lineHeight:1.7}}>
                    <li><strong>Playable SAT Math sprint on the homepage:</strong> answer five warm-up questions against a live stopwatch with per-question split times and instant keyboard controls (1&ndash;4), now available in all five interface languages (English, Uzbek, Russian, Korean and Chinese).</li>
                    <li><strong>One-tap result sharing:</strong> copy or share your sprint score and time with a direct link to challenge friends back to the clock.</li>
                    <li><strong>Track-matching hero actions:</strong> choosing A Level, SAT, IELTS, AP or IGCSE on the homepage now updates the primary button label and destination to match that exact qualification in all five languages.</li>
                    <li><strong>Search &amp; discovery cleanup:</strong> removed the blocked <code>/premium</code> route from the sitemap, added <code>/exam-prep/presidential</code> and <code>/exam-prep/duolingo</code>, refreshed <code>lastModified</code> metadata, and added Organization/SearchAction structured data on the homepage.</li>
                </ul>
                <div className={styles.articleActions}>
                    <Link className={styles.primaryButton} href="/#split">Try the 5-question sprint<ProductIcon name="arrowRight" size={18} /></Link>
                    <a className={styles.secondaryButton} href="https://split-focused.vercel.app" target="_blank" rel="noopener noreferrer">Open full Split</a>
                </div>
            </article>
            <article className={styles.changeCard} style={{marginBottom:28,padding:24,border:'1px solid var(--border-light)',borderRadius:14}} aria-labelledby="dec31-update-title">
                <div className={styles.meta}><time dateTime="2026-12-31">31 December 2026</time><span>Split &middot; Shared themes</span></div>
                <h2 id="dec31-update-title">Weak points now lead straight to practice &mdash; and both apps share their themes</h2>
                <ul style={{margin:'12px 0 16px',paddingLeft:20,lineHeight:1.7}}>
                    <li><strong>Practice weak points on FocusED:</strong> after a Split run, every subtopic with a miss links to a short FocusED SAT Math drill on that domain. The links sit next to the subtopic bars, in the &ldquo;practice weak points on FocusED&rdquo; panel and beside every missed question in the review cards.</li>
                    <li><strong>Share a run on WhatsApp:</strong> Split&apos;s results screen adds a WhatsApp share button next to share score and X.</li>
                    <li><strong>Themes both ways:</strong> FocusED&apos;s Light, Dark, Midnight blue, Purple and Ink themes are now selectable in Split, and Split&apos;s Serika Dark, VSCode, Carbon, Nord and Paper themes are now selectable in FocusED. System still follows your device.</li>
                </ul>
                <div className={styles.articleActions}>
                    <a className={styles.primaryButton} href="https://split-focused.vercel.app" target="_blank" rel="noopener noreferrer">Try a Split run<ProductIcon name="arrowRight" size={18} /></a>
                    <Link className={styles.secondaryButton} href="/mock-exams/sat">Open the SAT centre</Link>
                </div>
            </article>
            <article className={styles.changeCard} style={{marginBottom:28,padding:24,border:'1px solid var(--border-light)',borderRadius:14}} aria-labelledby="split-update-title">
                <div className={styles.meta}><time dateTime="2026-12-29">29 December 2026</time><span>SAT Math &middot; New companion</span></div>
                <h2 id="split-update-title"><a href="https://split-focused.vercel.app" target="_blank" rel="noopener noreferrer">Split: keyboard-first SAT Math speed drills by FocusED</a></h2>
                <p>Knowing the method is only half the job on test day &mdash; you also need to recognise it quickly. Split is our free companion to the FocusED SAT centre: short, timed drills that build speed once the concepts make sense.</p>
                <ul style={{margin:'12px 0 16px',paddingLeft:20,lineHeight:1.7}}>
                    <li>1,355 SAT Math questions, including all 220 original FocusED SAT Math module questions, filterable by domain, subtopic, difficulty and multiple-choice or numeric format.</li>
                    <li>Press 1&ndash;4 (or A&ndash;D) for multiple choice or type a numeric answer, then Enter to submit and move on. Time, question-count, zen and retry-missed modes fit a quick session.</li>
                    <li>After a run, review accuracy, pace, per-question splits and your weakest subtopics, then start a targeted drill with one click.</li>
                    <li>Free to try without an account. Sign in with FocusED to save runs, XP and tokens to the same profile; guest runs stay on your device.</li>
                </ul>
                <div className={styles.articleActions}>
                    <a className={styles.primaryButton} href="https://split-focused.vercel.app" target="_blank" rel="noopener noreferrer">Open Split<ProductIcon name="arrowRight" size={18} /></a>
                    <Link className={styles.secondaryButton} href="/mock-exams/sat">Practice SAT modules</Link>
                </div>
            </article>
            <article className={styles.changeCard} style={{marginBottom:28,padding:24,border:'1px solid var(--border-light)',borderRadius:14}} aria-labelledby="december-update-title">
                <div className={styles.meta}><time dateTime="2026-12-15">15 December 2026</time><span>Practice &amp; classrooms</span></div>
                <h2 id="december-update-title">Practice that follows your goal, and clearer class progress</h2>
                <ul style={{margin:'12px 0 16px',paddingLeft:20,lineHeight:1.7}}>
                    <li>The daily question now comes from the exam you are preparing for: SAT Math or Reading and Writing, IELTS reading, YaDI in Uzbek, or maths for IGCSE, A Level, AP and IB.</li>
                    <li>After a practice test with mistakes, <strong>Drill my weak topics</strong> opens the FocusED AI coach on the topics you missed.</li>
                    <li>Weekly league: 1 XP for each question right on the first try. Answers given with AI help earn no XP. Joining is your choice.</li>
                    <li>Teachers see each class&apos;s latest average, who handed in, who practiced this week and who needs attention, and can copy an invite link.</li>
                    <li>New students set a goal in two short steps before their first plan.</li>
                </ul>
                <Link href="/dashboard">Open your dashboard</Link>
            </article>
            <article className={styles.changeCard} style={{marginBottom:28,padding:24,border:'1px solid var(--border-light)',borderRadius:14}}><div className={styles.meta}><time dateTime="2026-10-20">20 October 2026</time><span>Study &amp; Telegram</span></div><h2><Link href="/updates/computer-science-and-telegram">Computer Science, clearer study tools, and FocusED in Telegram</Link></h2><p>Follow the expanded Computer Science route, use course-by-course flashcards, open the paper checker directly and take your learning workspace into Telegram.</p><Link href="/updates/computer-science-and-telegram">Read the update →</Link></article>
            <article className={styles.featured} aria-labelledby="release-title">
                <div className={styles.featuredCopy}>
                    <div className={styles.meta}><span>Learning &amp; platform</span><time dateTime="2026-10-15">15 October 2026</time></div>
                    <h2 id="release-title"><Link href="/updates/focused-learning-workspace">Meet FocusED: a clearer way to study and plan your next step</Link></h2>
                    <p>Go from understanding an idea to trying it yourself. Explore the new study reader, deeper existing preparation topics and the tools that connect study with classrooms and university preparation.</p>
                    <Link href="/updates/focused-learning-workspace" className={styles.primaryButton}>Read the update<ProductIcon name="arrowRight" size={18} /></Link>
                </div>
                <div className={styles.studyPath} aria-label="A study session: read, examine an example, then practice">
                    <p className={styles.eyebrow}>One topic. A clear next step.</p>
                    {[['01', 'Read', 'Understand the idea'], ['02', 'Examples & models', 'See the reasoning'], ['03', 'Recall & practice', 'Try it, then review']].map(([number, title, detail]) => <div className={styles.pathStep} key={number}><span>{number}</span><div><strong>{title}</strong><p>{detail}</p></div><ProductIcon name={number === '03' ? 'checkCircle' : 'arrowRight'} size={20} /></div>)}
                    <span className={styles.pathFooter}>A-level Mathematics · IELTS · AP Calculus AB/BC</span>
                </div>
            </article>
            <section className={styles.changeGrid} aria-label="Highlights in this update">
                {changes.map(([icon, title, text]) => <div className={styles.changeCard} key={title}><span className={styles.icon}><ProductIcon name={icon} size={24} /></span><h2>{title}</h2><p>{text}</p></div>)}
            </section>
            <section className={styles.bottomCallout} aria-labelledby="explore-title"><div><h2 id="explore-title">Start with one useful study session.</h2><p>Choose your qualification, open a topic and work through an example.</p></div><Link href="/exam-prep" className={styles.primaryButton}>Explore preparation<ProductIcon name="arrowRight" size={18} /></Link></section>
        </div>
        <PublicFooter />
    </div>;
}
