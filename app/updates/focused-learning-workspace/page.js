import Link from 'next/link';
import PublicFooter from '../../components/PublicFooter';
import { ProductIcon } from '../../components/AppIcons';
import styles from '../updates.module.css';

const title = 'Meet FocusED: a clearer way to study and plan your next step';
const description = 'A practical tour of the FocusED study reader, original A-level, IELTS and AP Calculus practice, assessments, university planning and community.';
const articleURL = 'https://focused-edu.vercel.app/updates/focused-learning-workspace';
export const metadata = {
    title: `${title} | FocusED`,
    description,
    alternates: { canonical: articleURL },
    openGraph: { title, description, type: 'article', url: articleURL, publishedTime: '2026-10-15', authors: ['FocusED'], images: [{ url: '/updates/opengraph-image', width: 1200, height: 630, alt: 'FocusED: a clearer way to study, practise and plan your next step' }] },
    twitter: { card: 'summary_large_image', title, description, images: ['/updates/opengraph-image'] },
};

const sections = [
    ['study', 'A clearer study session'], ['practice', 'Deeper existing topics'], ['official-papers', 'Original practice and official papers'],
    ['assessment', 'Classrooms and assessment'], ['university', 'University preparation'], ['community', 'Community and support'], ['start', 'Start your next session'],
];
const articleData = {
    '@context': 'https://schema.org', '@type': 'Article', headline: title, description, datePublished: '2026-10-15',
    author: { '@type': 'Organization', name: 'FocusED', url: 'https://focused-edu.vercel.app/' },
    publisher: { '@type': 'Organization', name: 'FocusED', url: 'https://focused-edu.vercel.app/' },
    mainEntityOfPage: articleURL, inLanguage: 'en',
};

export default function LearningWorkspaceArticle() {
    return <div className={styles.page} lang="en">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleData).replace(/</g, '\\u003c') }} />
        <div className={styles.container}>
            <nav className={styles.breadcrumbs} aria-label="Breadcrumb"><Link href="/">FocusED</Link><span aria-hidden="true">/</span><Link href="/updates">Platform updates</Link><span aria-hidden="true">/</span><span aria-current="page">Learning workspace</span></nav>
            <article>
                <header className={styles.articleHeader}>
                    <div className={styles.meta}><span>Learning &amp; platform</span><time dateTime="2026-10-15">15 October 2026</time><span>By FocusED</span></div>
                    <h1>{title}</h1>
                    <p className={styles.standfirst}>Understand an idea. See how it works. Try it yourself. FocusED connects those steps with the classrooms, assessment and university planning around your education.</p>
                    <div className={styles.articleActions}><Link href="/exam-prep" className={styles.primaryButton}>Explore exam preparation<ProductIcon name="arrowRight" size={18} /></Link><Link href="/register" className={styles.secondaryButton}>Create your account</Link></div>
                </header>
                <div className={styles.articleLayout}>
                    <div className={styles.articleBody}>
                        <section aria-labelledby="video-title">
                            <h2 id="video-title">Watch FocusED in 42 seconds</h2>
                            <video controls playsInline preload="none" poster="/media/focused-launch-poster.jpg" style={{ width: '100%', height: 'auto', borderRadius: 16 }} aria-label="FocusED product walkthrough with original instrumental music">
                                <source src="/media/focused-launch-landscape.mp4" type="video/mp4" />
                                <track kind="captions" src="/media/focused-launch.vtt" srcLang="en" label="English" default />
                                <a href="/media/focused-launch-landscape.mp4">Download the FocusED walkthrough</a>
                            </video>
                            <p><a href="/media/focused-launch-vertical.mp4" download>Download the vertical version for mobile</a> · <a href="/media/focused-launch-landscape.mp4" download>Download the widescreen version</a></p>
                            <details><summary>Video description</summary><p>With original instrumental music and on-screen text, the walkthrough shows an AP Calculus explanation, worked reasoning, a self-check answer, links to official papers, the exam workspace and a loaded university roadmap. The final card displays FocusED and https://focused-edu.vercel.app/. The screens use a disposable demonstration account.</p></details>
                        </section>
                        <section id="study" aria-labelledby="study-title">
                            <h2 id="study-title">A clearer study session</h2>
                            <p>Preparing for an exam takes more than collecting questions. You need an explanation you can follow, a worked solution that shows the reasoning, and a chance to check your own understanding. The FocusED reader gives each part of that work a clear place.</p>
                            <ol>
                                <li><strong>Read:</strong> study the explanation and identify the idea or method you need to understand.</li>
                                <li><strong>Examples &amp; models:</strong> follow a worked solution or model response and ask why each step is there.</li>
                                <li><strong>Recall &amp; practise:</strong> try an answer, compare your reasoning and decide what needs another attempt.</li>
                            </ol>
                            <p>Mathematical notation is typeset. Course navigation connects lessons to their existing preparation topics. A selected subject, unit and view can be revisited through its link, and switching to the official-paper view keeps your practice draft in place.</p>
                            <div className={styles.studyExample}>
                                <p>Try an original calculus prompt</p>
                                <p>Find the limit of <code>(√(9 + x) − 3) / x</code> as <code>x → 0</code>. Explain why the original expression does not need a value at zero for the limit to exist.</p>
                                <p>Multiply by the conjugate. For nonzero <code>x</code>, the expression becomes <code>1 / (√(9 + x) + 3)</code>, so the limit is <code>1/6</code>. The limit describes nearby values; it does not require the original expression to be defined at zero.</p>
                            </div>
                        </section>
                        <section id="practice" aria-labelledby="practice-title">
                            <h2 id="practice-title">Deeper practice in the existing topics</h2>
                            <p>The 15 October content expansion adds <strong>156 original answered practice items and 52 workshops</strong> within 52 existing focus units: AS and A2 Mathematics, AP Calculus AB and BC, and IELTS. The same workshops are also available as course lessons. Exercises reused inside a workshop are not additional unique questions.</p>
                            <p>For mathematics, use the explanation to understand the method, inspect the worked reasoning and then attempt the tasks for that unit. For IELTS, work with reading tasks, writing models, speaking preparation and clearly labelled text drills. A transcript exercise is text practice; it is not an audio mock exam. A writing model shows choices to examine rather than a script that promises a band.</p>
                            <p>The broader catalog also includes SAT and IGCSE preparation. Depth varies across qualifications and routes, so inspect the actual unit list and resources for the course you are studying.</p>
                            <div className={styles.routeCards}>
                                {[['/exam-prep/a-level', 'AS / A level', 'Mathematics explanations and original topic practice'], ['/exam-prep/ielts', 'IELTS', 'Reading, writing models and speaking preparation'], ['/exam-prep/ap', 'AP Calculus', 'AB and BC topics, worked reasoning and practice']].map(([href, name, detail]) => <Link className={styles.routeCard} href={href} key={href}><strong>{name}</strong><span>{detail}</span><ProductIcon name="arrowRight" size={18} /></Link>)}
                            </div>
                        </section>
                        <section id="official-papers" aria-labelledby="official-title">
                            <h2 id="official-title">Know where a question comes from</h2>
                            <p><strong>Original FocusED practice</strong> and <strong>official resources</strong> have separate labels. Use original topic practice to work on an idea and compare your method with an explanation. Use official-resource links when you want the publisher&apos;s own paper, instructions and marking material where provided.</p>
                            <p>The release catalog links to 10 publisher-hosted past-paper resources and 8 specimen or sample resources from Cambridge, AP and IELTS sources. Those resources stay on the publishers&apos; websites. A link to a whole paper is not presented as a verified list of questions for one selected topic. Check the qualification, year and paper against your examination route.</p>
                        </section>
                        <section id="assessment" aria-labelledby="assessment-title">
                            <h2 id="assessment-title">Keep classroom work and assessment together</h2>
                            <p>Teachers can create papers with multiple-choice, short-answer and structured questions, edit the marks and rubrics, save a separate copy, and export or print student papers and answer keys separately. Classroom assessments connect that preparation to student submissions and teacher-controlled result release.</p>
                            <p>Exact objective answers can be checked without using AI credits. AI-assisted subjective grading remains provisional and needs teacher review. A failed AI request does not become a guessed score. Teachers can inspect and revise the paper and its marking guidance before using it.</p>
                            <p>Classrooms also organize membership, messages, assignments and scheduled sessions with external meeting links. The selected meeting provider runs the call; FocusED organizes the learning around it.</p>
                            <p><Link href="/exam-creator">Open the exam workspace</Link> or <Link href="/classes">go to your classes</Link>. Sign in to use your saved classroom and assessment records.</p>
                        </section>
                        <section id="university" aria-labelledby="university-title">
                            <h2 id="university-title">Turn university preparation into a plan</h2>
                            <p>Exam preparation is one part of an application. The university workspace brings sourced university information, saved choices, an admissions roadmap and personal application records into one place.</p>
                            <ol>
                                <li><strong>Explore:</strong> compare universities and inspect the source behind published information.</li>
                                <li><strong>Prepare:</strong> save choices, follow the roadmap and keep track of the next application task.</li>
                                <li><strong>Organize:</strong> maintain your personal records, documents and application work in your account.</li>
                            </ol>
                            <p>Check current requirements and statistics with the institution before making an application decision. A saved choice or compatibility aid is a starting point for research, not an admission prediction. <Link href="/university">Open your university workspace</Link> after signing in.</p>
                        </section>
                        <section id="community" aria-labelledby="community-title">
                            <h2 id="community-title">Stay connected and get help</h2>
                            <p><Link href="/community">Community groups</Link> provide a place for study discussion, while <Link href="/notices">notices</Link> keep public updates easy to find. Group creation and some public contributions use administrator approval. Personal profiles can carry a bio and social links, and direct messaging keeps conversations connected to the platform.</p>
                            <p>If a lesson skips a step or a feature gets in your way, use <Link href="/contact">Contact</Link> to send a specific report. The form saves support requests for administrators; a direct email link is also available. Appearance and navigation support English, Uzbek, Russian, Korean and Chinese. Course material may remain in English.</p>
                        </section>
                        <section id="start" aria-labelledby="start-title">
                            <h2 id="start-title">Start with one topic</h2>
                            <p>Choose your qualification and open a relevant unit. Read the explanation, study one worked example and try an original practice item. Compare the method, then mark what you want to revisit. When you are ready for a paper, open the official resources and check that they match your route.</p>
                            <p>Explore <a href="https://focused-edu.vercel.app/">FocusED at focused-edu.vercel.app</a>. To add the same connected workspace to your device, see <Link href="/install">the installation options</Link>. Current access and AI usage rules are shown inside the platform.</p>
                        </section>
                    </div>
                    <nav className={styles.contents} aria-label="In this update"><h2>In this update</h2><ol>{sections.map(([id, text]) => <li key={id}><a href={'#' + id}>{text}</a></li>)}</ol><p className={styles.contentsNote}>This article describes the release on 15 October 2026. Resource availability and access settings can change. Article text is in English.</p></nav>
                </div>
            </article>
            <section className={styles.bottomCallout} aria-labelledby="next-title"><div><h2 id="next-title">Your next step can be a small one.</h2><p>Open one unit and leave knowing what to work on next.</p></div><Link href="/exam-prep" className={styles.primaryButton}>Choose a topic<ProductIcon name="arrowRight" size={18} /></Link></section>
        </div>
        <PublicFooter />
    </div>;
}
