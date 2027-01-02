'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useLanguage } from './contexts/LanguageContext';
import { useAuth } from './contexts/AuthContext';
import { IconCreator, IconPrep, IconUni, IconClasses, ArrowRight, IconCourses, IconMessages, IconFeedback } from './components/AppIcons';
import PublicFooter from './components/PublicFooter';
import QuickQuestion from './components/QuickQuestion';
import MicroDiagnostic from './components/MicroDiagnostic';
import SplitSprint from './components/SplitSprint';
import { splitCopy } from './lib/split-sprint-copy.mjs';
import styles from './homepage.module.css';
import { homeDiscoveryCopy, sampleLessonSlugs } from './lib/home-discovery-copy.mjs';
import { practiceEntryCopy } from './lib/practice-entry-copy.mjs';
import { homePositioningCopy } from './lib/home-positioning-copy.mjs';

const qualificationIds = ['a-level', 'sat', 'ielts', 'ap', 'igcse'];
const toolLinks = ['/exam-prep', '/classes', '/exam-creator'];
const toolIcons = [IconCourses, IconClasses, IconCreator];
const watchLinkCopy = {
    en: 'Watch the platform tour · 10:38 · English',
    uz: 'Platforma videosini ko‘rish · 10:38 · Ingliz tilida',
    ru: 'Обзор платформы · 10:38 · На английском',
    ko: '플랫폼 둘러보기 · 10:38 · 영어',
    zh: '观看平台导览 · 10:38 · 英语',
};
const heroCtaCopy = {
    en: {
        'a-level': 'Try Physics 9702 practice',
        sat: 'Try Digital SAT practice',
        ielts: 'Try IELTS practice',
        ap: 'Explore AP preparation',
        igcse: 'Explore IGCSE preparation',
        pastPapers: 'Past-paper style search',
        physicsTopical: 'Physics 9702 topical practice',
        pastPaperFinder: 'Past-paper style finder',
    },
    uz: {
        'a-level': 'Physics 9702 mashqini sinash',
        sat: 'Digital SAT mashqini sinash',
        ielts: 'IELTS mashqini sinash',
        ap: 'AP tayyorgarligini ko‘rish',
        igcse: 'IGCSE tayyorgarligini ko‘rish',
        pastPapers: 'Imtihon uslubida qidiruv',
        physicsTopical: 'Physics 9702 mavzuli mashqlari',
        pastPaperFinder: 'Imtihon uslubidagi qidiruv',
    },
    ru: {
        'a-level': 'Попробовать Physics 9702',
        sat: 'Попробовать Digital SAT',
        ielts: 'Попробовать IELTS',
        ap: 'Открыть подготовку AP',
        igcse: 'Открыть подготовку IGCSE',
        pastPapers: 'Поиск в стиле прошлых работ',
        physicsTopical: 'Physics 9702 по темам',
        pastPaperFinder: 'Поиск по темам экзамена',
    },
    ko: {
        'a-level': 'Physics 9702 연습하기',
        sat: 'Digital SAT 연습하기',
        ielts: 'IELTS 연습하기',
        ap: 'AP 준비 둘러보기',
        igcse: 'IGCSE 준비 둘러보기',
        pastPapers: '기출 스타일 검색',
        physicsTopical: 'Physics 9702 주제별 연습',
        pastPaperFinder: '기출 스타일 검색기',
    },
    zh: {
        'a-level': '试练 Physics 9702',
        sat: '试练 Digital SAT',
        ielts: '试练 IELTS',
        ap: '探索 AP 备考',
        igcse: '探索 IGCSE 备考',
        pastPapers: '真题风格检索',
        physicsTopical: 'Physics 9702 分主题练习',
        pastPaperFinder: '真题风格检索器',
    },
};
const heroPrimaryHref = {
    'a-level': '/mock-exams/physics-9702',
    sat: '/mock-exams/sat',
    ielts: '/mock-exams/ielts',
    ap: '/exam-prep/ap',
    igcse: '/exam-prep/igcse',
};
function CheckerLoading() {
    const { ui } = useLanguage();
    return <p role="status" className={styles.checkerLoading}>{ui.home.checkerLoading}</p>;
}
// The checker and its document-processing dependencies load only after the user opens it.
const ExamChecker = dynamic(() => import('./components/ExamChecker'), { ssr: false, loading: CheckerLoading });

function QualificationArt() {
    return <svg viewBox="0 0 320 150" fill="none" aria-hidden="true" focusable="false" className={styles.qualificationArt}>
        <path d="M30 110C60 110 60 44 105 44s45 65 83 65 46-46 102-46" stroke="currentColor" strokeOpacity=".2" strokeWidth="2" strokeDasharray="5 6" />
        <circle cx="30" cy="110" r="6" fill="currentColor" fillOpacity=".2" />
        <circle cx="290" cy="63" r="6" fill="currentColor" fillOpacity=".2" />
        <rect x="112" y="20" width="100" height="108" rx="17" fill="currentColor" fillOpacity=".08" />
        <path d="M131 42h14c7 0 13 2 18 6 5-4 11-6 18-6h14v60h-14c-7 0-13 2-18 6-5-4-11-6-18-6h-14V42Z" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
        <path d="M163 49v58M140 55h13m-13 10h13m-13 10h13m21-20h11m-11 10h11m-11 10h11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="219" cy="26" r="19" fill="#385bcb" /><path d="m211 26 5 5 10-11" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>;
}

export default function HomePage({ quickQuestionIndex = null }) {
    const { ui, language } = useLanguage();
    const { isAuthenticated } = useAuth();
    const discovery = homeDiscoveryCopy[language] || homeDiscoveryCopy.en;
    const practiceCopy = practiceEntryCopy[language] || practiceEntryCopy.en;
    const positioning = homePositioningCopy[language] || homePositioningCopy.en;
    const copy = ui.home;
    const [activeQualification, setActiveQualification] = useState('a-level');
    const [showChecker, setShowChecker] = useState(false);
    const [interactive, setInteractive] = useState(false);
    useEffect(() => setInteractive(true), []);
    const activeTrack = copy.tracks[activeQualification];
    const heroCta = heroCtaCopy[language] || heroCtaCopy.en;
    const workspaceLink = isAuthenticated ? '/dashboard' : '/register';
    const primaryHref = isAuthenticated ? '/dashboard' : (heroPrimaryHref[activeQualification] || workspaceLink);
    const primaryLabel = isAuthenticated ? copy.continue : (heroCta[activeQualification] || copy.start);
    return <div className={styles.page}>
        <section className={styles.hero} aria-labelledby="home-title">
            <div className={styles.container}>
                <div className={styles.heroGrid}>
                    <div className={styles.heroCopy}>
                        <p className={styles.eyebrow}><span className={styles.eyebrowDot} />{copy.eyebrow}</p>
                        <h1 id="home-title">{copy.title}<br /><span>{copy.titleAccent}</span></h1>
                        <p className={styles.heroDescription}>{positioning.subheadline}</p>
                        <p><a href="#split" className={styles.textLink}>{(splitCopy[language] || splitCopy.en).hero}<ArrowRight size={16} /></a></p>
                        <div className={styles.actions}>
                            <Link href={primaryHref} className={styles.primaryButton}>{primaryLabel}<ArrowRight size={17} /></Link>
                            <Link href="/exam-prep/past-papers?level=a-level&code=9702" className={styles.secondaryButton}>{heroCta.pastPapers}</Link>
                        </div>
                        <p className={styles.quietNote}><Link href="/mock-exams" className={styles.textLink}>{practiceCopy.practice}<ArrowRight size={16} /></Link></p>
                        <p className={styles.quietNote}>{copy.quietNote}</p>
                        <p className={styles.quietNote}><Link href="/watch" className={styles.textLink}>{watchLinkCopy[language] || watchLinkCopy.en}<ArrowRight size={16} /></Link></p>
                        <form action="/exam-prep" method="get" role="search" className={styles.heroSearch}>
                            <label htmlFor="home-topic-search">{discovery.search}</label>
                            <div><input id="home-topic-search" name="q" type="search" maxLength={160} placeholder={discovery.placeholder} /><button type="submit" aria-label={discovery.find}><ArrowRight size={20} /></button></div>
                        </form>
                        <div className={styles.heroQualifications} aria-label={copy.qualificationsLabel}>{qualificationIds.map(id => <Link key={id} href={'/exam-prep/' + id}>{copy.tracks[id].short}</Link>)}</div>
                    </div>
                    <div className={styles.trackPicker}>
                        <div className={styles.pickerHeading}><span className={styles.smallIcon}><IconPrep size={19} /></span><div><h2>{copy.chooseTrack}</h2><p>{copy.trackHint}</p></div></div>
                        <div className={styles.trackButtons} role="group" aria-label={copy.chooseTrack}>{qualificationIds.map(id => <button type="button" key={id} disabled={!interactive} onClick={() => setActiveQualification(id)} aria-pressed={activeQualification === id} aria-controls="qualification-preview">{copy.tracks[id].short}</button>)}</div>
                        <div className={styles.trackPreview} id="qualification-preview" aria-live="polite" aria-atomic="true">
                            <div className={styles.trackVisual}><QualificationArt /></div>
                            <h3>{activeTrack.label}</h3>
                            <p className={styles.trackDescription}>{activeTrack.description}</p>
                            <p className={styles.focusLabel}>{copy.trackTopics}</p>
                            <ul className={styles.topicList}>{activeTrack.topics.map(topic => <li key={topic}><span aria-hidden="true">✓</span>{topic}</li>)}</ul>
                            <Link href={'/exam-prep/' + activeQualification} className={styles.trackLink}>{copy.openTrack}<ArrowRight size={16} /></Link>
                            {activeQualification === 'a-level' && <Link href="/mock-exams/physics-9702" className={styles.practiceLink}>{heroCta.physicsTopical}<ArrowRight size={16}/></Link>}
                            {activeQualification === 'a-level' && <Link href="/exam-prep/past-papers?level=a-level&code=9702" className={styles.practiceLink}>{heroCta.pastPaperFinder}<ArrowRight size={16}/></Link>}
                            {['sat','ielts'].includes(activeQualification) && <Link href={activeQualification === 'sat' ? '/mock-exams#sat' : '/mock-exams/ielts'} className={styles.practiceLink}>{practiceCopy.practice}<ArrowRight size={16}/></Link>}
                        </div>
                    </div>
                </div>
                <ol className={styles.learningPath}>{copy.path.map((step, index) => <li key={index}><span className={styles.stepNumber}>{String(index + 1).padStart(2, '0')}</span><div><h2>{step.title}</h2><p>{step.description}</p></div></li>)}</ol>
            </div>
        </section>

        <SplitSprint language={language} />

        <QuickQuestion initialIndex={quickQuestionIndex} />

        <MicroDiagnostic />

        <section className={[styles.section, styles.sampleSection].join(' ')} aria-labelledby="sample-title">
            <div className={styles.container}>
                <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>{discovery.label}</p><h2 id="sample-title">{discovery.title}</h2><p>{discovery.description}</p></div><Link href="/learn" className={styles.textLink}>{discovery.all}<ArrowRight size={16} /></Link></div>
                <div className={styles.sampleGrid}>{sampleLessonSlugs.map((slug, index) => <Link className={styles.sampleCard} href={'/learn/' + slug} key={slug}>
                    <div className={styles.sampleTop}><span>{discovery.subjects[index]}</span><span aria-hidden="true">0{index + 1}</span></div>
                    <h3>{discovery.titles[index]}</h3><p>{discovery.summaries[index]}</p><small>{discovery.format}</small>
                    <span className={styles.cardAction}>{discovery.open}<ArrowRight size={17} /></span>
                </Link>)}</div>
            </div>
        </section>

        <section className={styles.section} aria-labelledby="qualifications-title">
            <div className={styles.container}>
                <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>{copy.qualificationsLabel}</p><h2 id="qualifications-title">{copy.qualificationsTitle}</h2><p>{copy.qualificationsDescription}</p></div><Link href="/exam-prep" className={styles.textLink}>{copy.allQualifications}<ArrowRight size={16} /></Link></div>
                <div className={styles.qualificationGrid}>{qualificationIds.map((id, index) => <Link className={styles.qualificationCard} key={id} href={'/exam-prep/' + id}><span className={styles.qualificationIndex}>{String(index + 1).padStart(2, '0')}</span><h3>{copy.tracks[id].label}</h3><p>{copy.tracks[id].description}</p><span className={styles.cardAction}>{copy.viewSyllabus}<ArrowRight size={15} /></span></Link>)}</div>
            </div>
        </section>

        <section className={[styles.section, styles.toolsSection].join(' ')} aria-labelledby="tools-title">
            <div className={styles.container}>
                <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>{copy.toolsLabel}</p><h2 id="tools-title">{copy.toolsTitle}</h2><p>{copy.toolsDescription}</p></div></div>
                <div className={styles.toolGrid}>{copy.tools.map((tool, index) => {
                    const Icon = toolIcons[index];
                    return <article key={index} className={styles.toolCard}><span className={styles.toolIcon}><Icon size={25} /></span><h3>{tool.title}</h3><p>{tool.description}</p><Link href={toolLinks[index]} className={styles.textLink}>{tool.action}<ArrowRight size={16} /></Link></article>;
                })}</div>
            </div>
        </section>

        <section className={styles.section} aria-labelledby="why-title">
            <div className={styles.container}>
                <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>{positioning.why.label}</p><h2 id="why-title">{positioning.why.title}</h2><p>{positioning.why.intro}</p></div></div>
                <table className={styles.whyTable}>
                    <caption className={styles.visuallyHidden}>{positioning.why.title}</caption>
                    <thead><tr>{positioning.why.columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
                    <tbody>{positioning.why.rows.map(row => <tr key={row.job}>
                        <th scope="row">{row.job}</th>
                        <td data-label={positioning.why.columns[1]}>{row.today}</td>
                        <td data-label={positioning.why.columns[2]}><span>{row.focused}</span><Link href={row.href} className={styles.textLink}>{row.action}<ArrowRight size={16} /></Link></td>
                    </tr>)}</tbody>
                </table>
            </div>
        </section>

        <section className={styles.section} aria-labelledby="university-title">
            <div className={styles.container}>
                <div className={styles.universityPanel}>
                    <div className={styles.universityCopy}><span className={styles.uniIcon}><IconUni size={28} /></span><p className={styles.eyebrow}>{copy.uniLabel}</p><h2 id="university-title">{copy.uniTitle}</h2><p>{copy.uniDescription}</p><Link href="/university" className={styles.primaryButton}>{copy.uniAction}<ArrowRight size={17} /></Link></div>
                    <ol className={styles.uniSteps}>{copy.uniSteps.map((step, index) => <li key={index}><span className={styles.uniStepDot}>{index + 1}</span><div><h3>{step.title}</h3><p>{step.description}</p></div></li>)}</ol>
                </div>
            </div>
        </section>

        <section className={[styles.section, styles.communitySection].join(' ')} aria-labelledby="community-title">
            <div className={styles.container}>
                <div className={styles.communityGrid}><div className={styles.communityCopy}><span className={styles.smallIcon}><IconMessages size={22} /></span><p className={styles.eyebrow}>{copy.communityLabel}</p><h2 id="community-title">{copy.communityTitle}</h2><p>{copy.communityDescription}</p></div><div className={styles.communityLinks}><Link href="/community"><span>{copy.communityAction}</span><ArrowRight size={19} /></Link><Link href="/notices"><span>{copy.noticesAction}</span><ArrowRight size={19} /></Link><Link href="/contact"><span>{copy.contactAction}</span><ArrowRight size={19} /></Link></div></div>
            </div>
        </section>

        <section className={styles.section} aria-labelledby="checker-title">
            <div className={styles.container}>
                <div className={styles.checkerPanel}><span className={styles.toolIcon}><IconFeedback size={28} /></span><div><p className={styles.eyebrow}>{copy.checkerLabel}</p><h2 id="checker-title">{copy.checkerTitle}</h2><p>{copy.checkerDescription}</p></div><button type="button" className={styles.secondaryButton} onClick={() => setShowChecker(open => !open)} aria-expanded={showChecker} aria-controls="home-paper-checker">{showChecker ? copy.checkerClose : copy.checkerOpen}<ArrowRight size={16} /></button></div>
                <div id="home-paper-checker" hidden={!showChecker} className={styles.checkerContent}>{showChecker && <ExamChecker />}</div>
            </div>
        </section>

        <section className={styles.finalSection}><div className={styles.container}><div className={styles.finalCallout}><div><h2>{copy.ctaTitle}</h2><p>{copy.ctaDescription}</p></div><Link href={workspaceLink} className={styles.primaryButton}>{isAuthenticated ? copy.continue : copy.start}<ArrowRight size={17} /></Link></div></div></section>
        <PublicFooter />
    </div>;
}
