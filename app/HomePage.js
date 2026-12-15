'use client';
import { useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useLanguage } from './contexts/LanguageContext';
import PublicFooter from './components/PublicFooter';
import AnswerSheet from './components/AnswerSheet';
import styles from './homepage.module.css';
import { homeDiscoveryCopy, sampleLessonSlugs } from './lib/home-discovery-copy.mjs';
import { homeIdentityCopy } from './lib/home-identity-copy.mjs';
import { homeFrontCopy } from './lib/home-front-copy.mjs';

const qualificationIds = ['sat', 'ielts', 'a-level', 'ap', 'igcse'];
const LETTERS = 'ABCDEF';

function CheckerLoading() {
    const { ui } = useLanguage();
    return <p role="status" className={styles.checkerLoading}>{ui.home.checkerLoading}</p>;
}
// The checker and its document-processing dependencies load only after the user opens it.
const ExamChecker = dynamic(() => import('./components/ExamChecker'), { ssr: false, loading: CheckerLoading });

/* Drawn around the letter of the option a visitor points at, the way you circle an answer on paper. */
function PenCircle() {
    return <svg className={styles.pen} viewBox="0 0 64 56" aria-hidden="true" focusable="false">
        <path d="M33 6C17 5 6 15 6 28c0 14 12 23 27 22 15-1 26-11 25-24C57 13 45 5 30 7 22 8 15 12 11 17" pathLength="1" />
    </svg>;
}

export default function HomePage({ quickQuestionIndex = null }) {
    const { ui, language } = useLanguage();
    const copy = ui.home;
    const discovery = homeDiscoveryCopy[language] || homeDiscoveryCopy.en;
    const identity = homeIdentityCopy[language] || homeIdentityCopy.en;
    const front = homeFrontCopy[language] || homeFrontCopy.en;
    const [showChecker, setShowChecker] = useState(false);
    const options = [
        ...qualificationIds.map(id => ({ id, href: '/exam-prep/' + id, name: copy.tracks[id].short, detail: copy.tracks[id].topics.join(', ') })),
        { id: 'dtm', href: '/mock-exams/uzbekistan', name: 'DTM', detail: front.dtmDetail },
    ];
    const [teachers, parents] = [identity.roles.find(role => role.href === '/classes'), identity.roles.find(role => role.href === '/parent')];
    const tools = [
        { name: front.uniName, text: `${identity.uniCount} ${identity.uniTitle}`, action: copy.uniAction, href: '/university' },
        teachers && { name: teachers.who, text: teachers.what, action: teachers.action, href: teachers.href },
        parents && { name: parents.who, text: parents.what, action: parents.action, href: parents.href },
        { name: front.telegramName, text: identity.telegramText, action: identity.telegramAction, href: 'https://t.me/focused019', external: true },
    ].filter(Boolean);

    return <div className={styles.page}>
        <section className={styles.paper} aria-labelledby="home-title">
            <div className={styles.container}>
                <h1 id="home-title" className={styles.question}><span className={styles.qNumber} aria-hidden="true">1</span>{front.question}</h1>
                <p className={styles.instruction}>{front.instruction}</p>
                <ol className={styles.options}>
                    {options.map((option, index) => <li key={option.id}>
                        <Link href={option.href} className={styles.option}>
                            <span className={styles.letter} aria-hidden="true">{LETTERS[index]}<PenCircle /></span>
                            <span className={styles.optionText}><strong>{option.name}</strong><small>{option.detail}</small></span>
                        </Link>
                    </li>)}
                </ol>
                <div className={styles.paperFoot}>
                    <Link href={'/learn/' + sampleLessonSlugs[0]} className={styles.textLink}>{front.notSure}</Link>
                    <form action="/exam-prep" method="get" role="search" className={styles.search}>
                        <label htmlFor="home-topic-search" className={styles.visuallyHidden}>{discovery.search}</label>
                        <input id="home-topic-search" name="q" type="search" maxLength={160} placeholder={discovery.placeholder} />
                        <button type="submit">{discovery.find}</button>
                    </form>
                </div>
            </div>
        </section>

        <section className={styles.section} aria-label={front.todayTitle}>
            <div className={[styles.container, styles.twoUp].join(' ')}>
                <AnswerSheet initialIndex={quickQuestionIndex} />
                <div>
                    <h2 className={styles.smallHeading}>{front.tryTitle}</h2>
                    <p className={styles.note}>{front.tryNote}</p>
                    <ul className={styles.lessons}>{sampleLessonSlugs.map((slug, index) => <li key={slug}>
                        <Link href={'/learn/' + slug}>
                            <span className={styles.lessonSubject}>{discovery.subjects[index]}</span>
                            <strong>{discovery.titles[index]}</strong>
                            <span className={styles.lessonSummary}>{discovery.summaries[index]}</span>
                        </Link>
                    </li>)}</ul>
                    <p><Link href="/learn" className={styles.textLink}>{discovery.all}</Link></p>
                </div>
            </div>
        </section>

        <section className={[styles.section, styles.more].join(' ')} aria-labelledby="more-title">
            <div className={styles.container}>
                <h2 id="more-title" className={styles.smallHeading}>{front.moreTitle}</h2>
                <dl className={styles.tools}>
                    {tools.map(tool => <div key={tool.href}>
                        <dt>{tool.name}</dt>
                        <dd><p>{tool.text}</p>{tool.external
                            ? <a href={tool.href} className={styles.textLink} rel="noopener noreferrer" target="_blank">{tool.action}</a>
                            : <Link href={tool.href} className={styles.textLink}>{tool.action}</Link>}</dd>
                    </div>)}
                    <div>
                        <dt id="checker-title">{front.checkerName}</dt>
                        <dd><p>{copy.checkerDescription}</p>
                            <button type="button" className={styles.textButton} onClick={() => setShowChecker(open => !open)} aria-expanded={showChecker} aria-controls="home-paper-checker">{showChecker ? copy.checkerClose : copy.checkerOpen}</button>
                        </dd>
                    </div>
                </dl>
                <div id="home-paper-checker" hidden={!showChecker} className={styles.checkerContent}>{showChecker && <ExamChecker />}</div>
            </div>
        </section>
        <PublicFooter />
    </div>;
}
