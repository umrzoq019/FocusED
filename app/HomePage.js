'use client';
import { useState, useRef } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useLanguage } from './contexts/LanguageContext';
import { useAuth } from './contexts/AuthContext';
import { ArrowRight } from './components/AppIcons';
import PublicFooter from './components/PublicFooter';
import AnswerSheet from './components/AnswerSheet';
import styles from './homepage.module.css';
import { homeDiscoveryCopy, sampleLessonSlugs } from './lib/home-discovery-copy.mjs';
import { practiceEntryCopy } from './lib/practice-entry-copy.mjs';
import { homePositioningCopy } from './lib/home-positioning-copy.mjs';
import { homeIdentityCopy } from './lib/home-identity-copy.mjs';

const qualificationIds = ['sat', 'ielts', 'a-level', 'ap', 'igcse'];
const practiceHref = { sat: '/mock-exams#sat', ielts: '/mock-exams/ielts' };
const watchLinkCopy = {
    en: 'Watch the platform tour (10:38, in English)',
    uz: 'Platforma videosini koʻrish (10:38, ingliz tilida)',
    ru: 'Обзор платформы (10:38, на английском)',
    ko: '플랫폼 둘러보기 (10:38, 영어)',
    zh: '观看平台导览（10:38，英语）',
};
function CheckerLoading() {
    const { ui } = useLanguage();
    return <p role="status" className={styles.checkerLoading}>{ui.home.checkerLoading}</p>;
}
// The checker and its document-processing dependencies load only after the user opens it.
const ExamChecker = dynamic(() => import('./components/ExamChecker'), { ssr: false, loading: CheckerLoading });

/** Folder tabs for the five qualification tracks, with the standard arrow-key tab pattern. */
function ExamTabs({ copy, practice }) {
    const [active, setActive] = useState('sat');
    const tabs = useRef({});
    const move = (event, index) => {
        const step = { ArrowRight: 1, ArrowLeft: -1, Home: -index, End: qualificationIds.length - 1 - index }[event.key];
        if (step === undefined) return;
        event.preventDefault();
        const next = qualificationIds[(index + step + qualificationIds.length) % qualificationIds.length];
        setActive(next);
        tabs.current[next]?.focus();
    };
    const track = copy.tracks[active];
    return <div className={styles.folder}>
        <div role="tablist" aria-label={copy.chooseTrack} className={styles.tabs}>
            {qualificationIds.map((id, index) => <button key={id} type="button" role="tab" id={'exam-tab-' + id} ref={node => { tabs.current[id] = node; }}
                aria-selected={active === id} aria-controls="exam-panel" tabIndex={active === id ? 0 : -1}
                onClick={() => setActive(id)} onKeyDown={event => move(event, index)}>{copy.tracks[id].short}</button>)}
        </div>
        <div role="tabpanel" id="exam-panel" aria-labelledby={'exam-tab-' + active} className={styles.panel}>
            <div className={styles.panelMain}>
                <h3>{track.label}</h3>
                <p>{track.description}</p>
                <div className={styles.panelActions}>
                    <Link href={'/exam-prep/' + active} className={styles.primaryButton}>{copy.openTrack}<ArrowRight size={17} /></Link>
                    {practiceHref[active] && <Link href={practiceHref[active]} className={styles.textLink}>{practice}</Link>}
                </div>
            </div>
            <div className={styles.panelSide}>
                <h4>{copy.trackTopics}</h4>
                <ul>{track.topics.map(topic => <li key={topic}>{topic}</li>)}</ul>
            </div>
        </div>
    </div>;
}

/** An example report built from sample answers, shown so visitors know what an attempt produces. */
function SampleReport({ sample }) {
    const scored = sample.topics.reduce((sum, [, got]) => sum + got, 0);
    const total = sample.topics.reduce((sum, [, , out]) => sum + out, 0);
    const weakest = sample.topics.reduce((low, row) => (row[2] - row[1] > low[2] - low[1] ? row : low));
    return <figure className={styles.report}>
        <div className={styles.reportHead}>
            <span>{sample.exam}</span>
            <span className={styles.reportScore}><small>{sample.score}</small>{scored} / {total}</span>
        </div>
        <ul className={styles.reportRows}>
            {sample.topics.map(([topic, got, out]) => <li key={topic} data-weakest={topic === weakest[0] || undefined}>
                <span className={styles.reportTopic}>{topic}{topic === weakest[0] && <em>{sample.weakest}</em>}</span>
                <span className={styles.reportBar} aria-hidden="true"><span style={{ width: (got / out * 100) + '%' }} /></span>
                <span className={styles.reportValue}>{got} / {out}</span>
            </li>)}
        </ul>
        <p className={styles.reportNext}>{sample.next}</p>
        <figcaption>{sample.caption}</figcaption>
    </figure>;
}

export default function HomePage({ quickQuestionIndex = null }) {
    const { ui, language } = useLanguage();
    const { isAuthenticated } = useAuth();
    const discovery = homeDiscoveryCopy[language] || homeDiscoveryCopy.en;
    const practiceCopy = practiceEntryCopy[language] || practiceEntryCopy.en;
    const positioning = homePositioningCopy[language] || homePositioningCopy.en;
    const identity = homeIdentityCopy[language] || homeIdentityCopy.en;
    const copy = ui.home;
    const [showChecker, setShowChecker] = useState(false);
    const workspaceLink = isAuthenticated ? '/dashboard' : '/register';
    const startLabel = isAuthenticated ? copy.continue : copy.start;
    return <div className={styles.page}>
        <section className={styles.hero} aria-labelledby="home-title">
            <div className={[styles.container, styles.heroGrid].join(' ')}>
                <div className={styles.heroCopy}>
                    <h1 id="home-title">{identity.title}</h1>
                    <p className={styles.heroDescription}>{positioning.subheadline}</p>
                    <div className={styles.actions}>
                        <Link href={workspaceLink} className={styles.primaryButton}>{startLabel}<ArrowRight size={17} /></Link>
                        <Link href={'/learn/' + sampleLessonSlugs[0]} className={styles.secondaryButton}>{discovery.learn}</Link>
                    </div>
                    <nav className={styles.examChips} aria-label={identity.examsLabel}>
                        {qualificationIds.map(id => <Link key={id} href={'/exam-prep/' + id}>{copy.tracks[id].short}</Link>)}
                        <Link href="/mock-exams/uzbekistan">{identity.dtm}</Link>
                    </nav>
                    <form action="/exam-prep" method="get" role="search" className={styles.heroSearch}>
                        <label htmlFor="home-topic-search">{discovery.search}</label>
                        <div><input id="home-topic-search" name="q" type="search" maxLength={160} placeholder={discovery.placeholder} /><button type="submit" aria-label={discovery.find}><ArrowRight size={20} /></button></div>
                    </form>
                </div>
                <div className={styles.heroSheet}><AnswerSheet initialIndex={quickQuestionIndex} /></div>
            </div>
        </section>

        <section className={styles.section} aria-labelledby="report-title">
            <div className={[styles.container, styles.reportGrid].join(' ')}>
                <div className={styles.reportCopy}>
                    <h2 id="report-title">{identity.reportTitle}</h2>
                    <p className={styles.lead}>{identity.reportIntro}</p>
                    <ul className={styles.checkList}>{identity.reportPoints.map(point => <li key={point}>{point}</li>)}</ul>
                    <Link href="/mock-exams" className={styles.primaryButton}>{identity.reportAction}<ArrowRight size={17} /></Link>
                </div>
                <SampleReport sample={identity.sample} />
            </div>
        </section>

        <section className={[styles.section, styles.paperBand].join(' ')} aria-labelledby="qualifications-title">
            <div className={styles.container}>
                <div className={styles.sectionHeading}>
                    <h2 id="qualifications-title">{copy.qualificationsTitle}</h2>
                    <p className={styles.lead}>{copy.qualificationsDescription}</p>
                </div>
                <ExamTabs copy={copy} practice={practiceCopy.practice} />
            </div>
        </section>

        <section className={styles.section} aria-labelledby="sample-title">
            <div className={styles.container}>
                <div className={styles.sectionHeading}>
                    <h2 id="sample-title">{discovery.title}</h2>
                    <p className={styles.lead}>{discovery.description}</p>
                </div>
                <div className={styles.cards}>{sampleLessonSlugs.map((slug, index) => <Link className={styles.indexCard} href={'/learn/' + slug} key={slug}>
                    <span className={styles.cardSubject}>{discovery.subjects[index]}</span>
                    <h3>{discovery.titles[index]}</h3>
                    <p>{discovery.summaries[index]}</p>
                    <span className={styles.cardAction}>{discovery.open}<ArrowRight size={16} /></span>
                </Link>)}</div>
                <p className={styles.moreLink}><Link href="/learn" className={styles.textLink}>{discovery.all}<ArrowRight size={16} /></Link></p>
            </div>
        </section>

        <section className={[styles.section, styles.paperBand].join(' ')} aria-labelledby="why-title">
            <div className={styles.container}>
                <div className={styles.sectionHeading}>
                    <h2 id="why-title">{positioning.why.title}</h2>
                    <p className={styles.lead}>{positioning.why.intro}</p>
                </div>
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

        <section className={styles.section} aria-labelledby="roles-title">
            <div className={styles.container}>
                <h2 id="roles-title" className={styles.soloHeading}>{identity.rolesTitle}</h2>
                <div className={styles.roles}>{identity.roles.map(role => <div key={role.who} className={styles.role}>
                    <h3>{role.who}</h3>
                    <p>{role.what}</p>
                    <Link href={role.href} className={styles.textLink}>{role.action}<ArrowRight size={16} /></Link>
                </div>)}</div>
                <div className={styles.checkerPanel}>
                    <div>
                        <h3 id="checker-title">{copy.checkerTitle}</h3>
                        <p>{copy.checkerDescription}</p>
                    </div>
                    <button type="button" className={styles.secondaryButton} onClick={() => setShowChecker(open => !open)} aria-expanded={showChecker} aria-controls="home-paper-checker">{showChecker ? copy.checkerClose : copy.checkerOpen}</button>
                </div>
                <div id="home-paper-checker" hidden={!showChecker} className={styles.checkerContent}>{showChecker && <ExamChecker />}</div>
            </div>
        </section>

        <section className={[styles.section, styles.uniBand].join(' ')} aria-labelledby="university-title">
            <div className={[styles.container, styles.uniGrid].join(' ')}>
                <div>
                    <h2 id="university-title" className={styles.uniTitle}><span className={styles.uniCount}>{identity.uniCount}</span> {identity.uniTitle}</h2>
                    <p className={styles.lead}>{identity.uniIntro}</p>
                    <Link href="/university" className={styles.primaryButton}>{copy.uniAction}<ArrowRight size={17} /></Link>
                </div>
                <ol className={styles.uniSteps}>{copy.uniSteps.map(step => <li key={step.title}><h3>{step.title}</h3><p>{step.description}</p></li>)}</ol>
            </div>
        </section>

        <section className={styles.section} aria-labelledby="community-title">
            <div className={[styles.container, styles.communityGrid].join(' ')}>
                <div className={styles.telegram}>
                    <h2 id="community-title">{identity.telegramTitle}</h2>
                    <p>{identity.telegramText}</p>
                    <a href="https://t.me/focused019" className={styles.primaryButton} rel="noopener noreferrer" target="_blank">{identity.telegramAction}<ArrowRight size={17} /></a>
                </div>
                <div className={styles.communityCopy}>
                    <h3>{copy.communityTitle}</h3>
                    <p>{copy.communityDescription}</p>
                    <ul className={styles.linkList}>
                        <li><Link href="/community">{copy.communityAction}<ArrowRight size={16} /></Link></li>
                        <li><Link href="/notices">{copy.noticesAction}<ArrowRight size={16} /></Link></li>
                        <li><Link href="/contact">{copy.contactAction}<ArrowRight size={16} /></Link></li>
                    </ul>
                </div>
            </div>
        </section>

        <section className={styles.finalBand} aria-labelledby="final-title">
            <div className={[styles.container, styles.finalInner].join(' ')}>
                <h2 id="final-title">{identity.finalTitle}</h2>
                <div className={styles.finalActions}>
                    <Link href={workspaceLink} className={styles.finalButton}>{startLabel}<ArrowRight size={17} /></Link>
                    <Link href="/watch" className={styles.finalLink}>{watchLinkCopy[language] || watchLinkCopy.en}</Link>
                </div>
            </div>
        </section>
        <PublicFooter />
    </div>;
}
