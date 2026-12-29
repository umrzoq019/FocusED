import Link from 'next/link';
import { mockExams } from '../../../content/mock-exams.mjs';
import { SAT_MODULE_MANIFEST } from '../../../content/sat-module-manifest.mjs';
import { SAT_DOMAINS, SAT_SECTION_LABEL, satDomainCounts, satSectionParam, satStudyHref } from '../../lib/sat-study-links.mjs';
import { drillSetCount } from '../../lib/sat-drill.mjs';
import { publicPageMetadata } from '../../lib/public-site.mjs';
import { ClearResults, LastResult } from '../PracticeResult';
import SkillsMap from './SkillsMap';
import StudyPlan from './StudyPlan';
import MistakesCard from './MistakesCard';
import OfficialPractice from './OfficialPractice';
import { OFFICIAL_SAT_PRACTICE, practiceTestDate, practiceTestsNewestFirst } from '../../../content/sat-practice-tests.mjs';
import styles from './sat-centre.module.css';

export const metadata = publicPageMetadata({
    title: 'SAT practice centre',
    description: 'Choose a 27-question Reading and Writing module or a 22-question Math module, practice with the clock, review every answer and go straight to the lesson for the domain you missed.',
    path: '/mock-exams/sat',
});

const SECTIONS = [
    { kind: 'rw', id: 'reading-writing', questions: 27, minutes: 32, eyebrow: 'READ CAREFULLY. EDIT WITH PURPOSE.', heading: 'Reading and Writing modules',
        intro: 'Short passages with one question each. Highlight the text, cross out choices, flag a question to return to and use the question menu to move freely before you submit.' },
    { kind: 'math', id: 'math', questions: 22, minutes: 35, eyebrow: 'SET IT UP. SOLVE IT CLEANLY.', heading: 'Math modules',
        intro: 'Multiple-choice and numeric questions with continuous timing, a reference sheet and the Desmos testing calculator built into the practice screen.' },
];

// Module 1 is served from the published course bank; its domain mix comes from the client-safe manifest.
const bankDomains = kind => satDomainCounts(kind, SAT_MODULE_MANIFEST.filter(item => item.section === (kind === 'math' ? 'math' : 'reading-writing')).map(item => ({ domain: SAT_DOMAINS[kind].find(row => row.unit === item.unitKey)?.domain })));
const moduleNumber = exam => Number(/module (\d+)/i.exec(exam.title)?.[1]) || 0;

function modulesFor(section) {
    const bank = { id: 'sat-bank-' + satSectionParam(section.kind), number: 1, href: '/mock-exams/sat-modules?section=' + satSectionParam(section.kind), questions: section.questions, minutes: section.minutes, domains: bankDomains(section.kind), bank: true };
    const fixed = mockExams.filter(exam => exam.kind === section.kind).map(exam => ({ id: exam.slug, number: moduleNumber(exam), href: '/mock-exams/' + exam.slug, questions: exam.questions.length, minutes: exam.minutes, domains: satDomainCounts(section.kind, exam.questions) }));
    return [bank, ...fixed].sort((a, b) => a.number - b.number);
}

export default function SatCentrePage() {
    const drillCounts = Object.fromEntries(['math', 'rw'].map(kind => [kind, Object.fromEntries(SAT_DOMAINS[kind].map(row => [row.unit, drillSetCount(mockExams, kind, row.domain)]))]));
    const sections = SECTIONS.map(section => ({ ...section, modules: modulesFor(section) }));
    return <div className={styles.page} lang="en">
        <nav className={styles.breadcrumbs} aria-label="SAT practice navigation"><Link href="/mock-exams">← All exam practice</Link><Link href="/exam-prep/sat">SAT lessons and topics →</Link></nav>
        <header className={styles.header}><p className={styles.eyebrow}>DIGITAL SAT · MODULE PRACTICE</p><h1>Practice one module at a time.<br /><span>Learn from every answer.</span></h1><p>Pick a section, sit a module with the clock or without it, then use your review to choose what to study next. Practice is free and needs no account.</p></header>
        <div className={styles.practiceActions}><Link className={styles.primary} href="/mock-exams/sat/adaptive">Start the full adaptive mock →</Link><Link className={styles.primary} href="/mock-exams/skills-check/sat">Start the 8-question SAT skills check →</Link><a className={styles.secondary} href="https://split-focused.vercel.app" target="_blank" rel="noopener noreferrer">Speed drills on Split ↗</a></div>
        <nav className={styles.skills} aria-label="Choose a SAT section">
            {sections.map(section => <a href={'#' + section.id} key={section.id}><span className={styles.skillIcon} aria-hidden="true">{section.kind === 'math' ? 'M' : 'RW'}</span><strong>{SAT_SECTION_LABEL[section.kind]}</strong><span>{section.questions} questions · {section.minutes} minutes</span><small>{section.modules.length} modules ↓</small></a>)}
        </nav>
        <section className={styles.section} id="practice-tests" aria-labelledby="tests-heading"><div className={styles.sectionHeading}><div><p className={styles.eyebrow}>FULL PRACTICE TESTS</p><h2 id="tests-heading">Practice tests, newest first</h2><p>Each full practice test pairs a Reading and Writing module with a Math module, and math-only practice sets are labeled separately. Sit them in one go for a full-length rehearsal. These are original FocusED questions, not questions from a real SAT sitting, because College Board does not release live papers for reuse.</p></div><a href="#official-practice">Official College Board tests ↓</a></div>
            <ol className={styles.testList}>{practiceTestsNewestFirst().map(test => <li key={test.number}><div><h3>{test.rw ? `FocusED SAT Practice Test ${test.number}` : `FocusED SAT Math Practice Set ${test.number}`}</h3><p>Added {practiceTestDate(test.added)}{test.note ? ' · ' + test.note : ''}</p></div><div className={styles.testLinks}>{test.rw && <Link className={styles.secondary} href={test.rw}>Reading and Writing</Link>}{test.math && <Link className={styles.secondary} href={test.math}>Math</Link>}</div></li>)}
                <li><div><h3>Official SAT practice tests</h3><p>College Board · free full-length adaptive tests in the Bluebook app</p></div><div className={styles.testLinks}><a className={styles.secondary} href={OFFICIAL_SAT_PRACTICE} target="_blank" rel="noopener noreferrer">Open Bluebook ↗</a></div></li></ol>
        </section>
        <div id="official-practice" className={styles.anchor}><OfficialPractice drills={drillCounts} /></div>
        <SkillsMap drills={drillCounts} />
        <StudyPlan drills={drillCounts} modules={sections.flatMap(section => section.modules.map(module => ({ id: module.id, kind: section.kind, label: SAT_SECTION_LABEL[section.kind] + ' module ' + module.number, href: module.href })))} />
        <MistakesCard />
        <section className={styles.section} aria-labelledby="how-heading"><div className={styles.sectionHeading}><div><p className={styles.eyebrow}>A SIMPLE ROUTINE</p><h2 id="how-heading">How to use a module</h2></div></div>
            <ol className={styles.steps}>
                <li><h3>Try it untimed first</h3><p>Learn the tools and the question style without a deadline. The questions are the same in both modes.</p></li>
                <li><h3>Sit it with the clock</h3><p>Timed mode has no pause. Your answers and flags survive a refresh in the same tab, and the deadline keeps running.</p></li>
                <li><h3>Review, then study</h3><p>Every answer has an explanation. Your results list the domains from the one you need most, each with a lesson link.</p></li>
            </ol></section>
        <section className={styles.section} aria-labelledby="split-heading">
            <div className={styles.sectionHeading}>
                <div>
                    <p className={styles.eyebrow}>FASTER RECALL · SPLIT BY FOCUSED</p>
                    <h2 id="split-heading">Build speed between modules</h2>
                    <p>When you know the method but want faster recall, switch to Split: a keyboard-first SAT Math drill with 1,300+ questions, timed sprints, instant accuracy, per-question splits and weakest-topic stats. Press 1–4 or type a numeric answer, hit Enter, then go again. Free to try without an account.</p>
                </div>
                <a href="https://split-focused.vercel.app" target="_blank" rel="noopener noreferrer">Open Split speed drills ↗</a>
            </div>
        </section>
        {sections.map(section => <section id={section.id} className={styles.section} aria-labelledby={section.id + '-heading'} key={section.id}>
            <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>{section.eyebrow}</p><h2 id={section.id + '-heading'}>{section.heading}</h2><p>{section.intro}</p></div></div>
            <div className={styles.cards}>{section.modules.map(module => <article className={styles.card} key={module.number}>
                <span className={styles.tag}>{SAT_SECTION_LABEL[section.kind].toUpperCase()} · MODULE {module.number}</span><LastResult id={module.id} />
                <h3><Link href={module.href}>Module {module.number}</Link></h3>
                <ul className={styles.domains} aria-label="Questions by domain">{module.domains.map(item => <li key={item.domain}><span>{item.domain}</span><span>{item.count}</span></li>)}</ul>
                <div className={styles.cardBottom}><span>{module.questions} questions · {module.minutes} minutes</span><Link className={styles.primary} href={module.href}>Open module {module.number} →</Link></div>
            </article>)}</div>
        </section>)}
        <section className={styles.section} aria-labelledby="study-heading"><div className={styles.sectionHeading}><div><p className={styles.eyebrow}>NOT SURE WHERE TO START?</p><h2 id="study-heading">Study a domain first</h2><p>Each domain has its own lesson path. Open one now, or finish a module and let your review point you to it.</p></div><Link href="/exam-prep/sat">All SAT lessons →</Link></div>
            <div className={styles.studyGrid}>{['rw', 'math'].map(kind => <div key={kind}><h3>{SAT_SECTION_LABEL[kind]}</h3><ul className={styles.studyList}>{SAT_DOMAINS[kind].map(item => <li key={item.domain}><Link href={satStudyHref(kind, item.domain)}>{item.domain}<span aria-hidden="true">→</span></Link></li>)}</ul></div>)}</div></section>
        <footer className={styles.scope}><ClearResults /><p>Individual modules show raw marks. The full adaptive mock gives a FocusED practice estimate. FocusED is independent of College Board.</p><a href="https://satsuite.collegeboard.org/practice/practice-tests/bluebook" target="_blank" rel="noopener noreferrer">Official full-length SAT practice in Bluebook ↗</a></footer>
    </div>;
}
