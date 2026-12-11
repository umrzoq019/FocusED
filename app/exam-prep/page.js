'use client';
import { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { ProductIcon } from '../components/AppIcons';
import { officialPaperCatalog } from '../../content/official-paper-catalog.mjs';
import { papersForScope } from '../lib/official-papers.mjs';
import { PREP_EXAM_TYPES } from '../lib/prep-navigation.mjs';
import { UZBEKISTAN_PRACTICE } from '../lib/uzbekistan-assessments.mjs';
import { buildDiscoveryIndex, discover, discoverySearch, readDiscovery, DISCOVERY_DEFAULTS } from './discovery.mjs';
import { discoveryCopy } from './discovery-copy.mjs';
import styles from './library.module.css';
import { libraryCopy, libraryCount } from './library-copy.mjs';
function PaperCheckerLoading(){const {language}=useLanguage();return <p>{(libraryCopy[language]||libraryCopy.en).loadingChecker}</p>;}
function LibraryLoading(){const {language}=useLanguage();return <p className={styles.page} role="status">{(libraryCopy[language]||libraryCopy.en).loadingLibrary}</p>;}
const ExamChecker = dynamic(() => import('../components/ExamChecker'), { loading: PaperCheckerLoading });
const topicPaperCount = (examType, subjectId, unitId) => papersForScope(officialPaperCatalog, { examType, subjectId, unitId }).length;
const paperCounts = Object.fromEntries(Object.values(PREP_EXAM_TYPES).map(type => [type, papersForScope(officialPaperCatalog, { examType: type }).length]));

export function PrepLibrary() {
    const { user } = useAuth();
    const { prepSubjects, prepUnits, prepMaterials, loading, dataReady = !loading, dataErrors = [] } = useData();
    const { language } = useLanguage();
    const searchParams = useSearchParams();
    const state = readDiscovery(searchParams.toString());
    const copy = libraryCopy[language] || libraryCopy.en;
    const entries = { en: ['Uzbek national materials', 'SAT & IELTS mock practice'], uz: ['Milliy ta’lim materiallari', 'SAT va IELTS sinov mashqlari'], ru: ['Материалы Узбекистана', 'Пробные SAT и IELTS'], ko: ['우즈베키스탄 학습 자료', 'SAT 및 IELTS 모의 연습'], zh: ['乌兹别克斯坦学习资料', 'SAT 和 IELTS 模拟练习'] }[language] || ['Uzbek national materials', 'SAT & IELTS mock practice'];
    const labels = discoveryCopy[language] || discoveryCopy.en;
    const [showChecker, setShowChecker] = useState(false);
    const [expandedSearch, setExpandedSearch] = useState('');
    const index = useMemo(() => buildDiscoveryIndex({ subjects: prepSubjects, units: prepUnits, materials: prepMaterials, labels: copy.labels, englishLabels: libraryCopy.en.labels, paperCounts, topicPaperCount }), [prepSubjects, prepUnits, prepMaterials, copy.labels]);
    const { routes, topics } = useMemo(() => {
        const results = discover(index, state, language);
        return { ...results, routes: results.routes.filter(route => route.slug !== 'duolingo' || route.subjects.length > 0) };
    }, [index, state.query, state.availability, state.sort, language]);
    const active = Boolean(state.query.trim() || state.availability !== 'all' || state.sort !== 'recommended');
    const searchKey = JSON.stringify([state.query, state.availability, state.sort]);
    const expanded = expandedSearch === searchKey;
    const countsLoading = loading || !dataReady;
    const incomplete = dataErrors.some(row => ['prep_subjects', 'prep_units', 'prep_materials'].includes(row.table));
    function update(patch) {
        const search = discoverySearch(window.location.search, { ...state, ...patch });
        window.history.replaceState(null, '', '/exam-prep' + (search ? '?' + search : '') + window.location.hash);
    }
    const card = route => <Link href={'/exam-prep/' + route.slug} key={route.type} className={styles.card}>
        <span className={styles.icon}><ProductIcon name={route.type==='IELTS'?'headphones':['AP','A-level'].includes(route.type)?'calculator':'book'} size={25}/></span>
        <span className={styles.eyebrow}>{route.type}</span><h3>{route.name}</h3>
        <p>{route.subjects.length ? route.subjects.slice(0,4).map(subject=>subject.name).join(' · ') : countsLoading ? copy.loadingLibrary : copy.noSubjects}</p>
        <div className={styles.counts}>{countsLoading ? <span role="status">{copy.loadingLibrary}</span> : incomplete ? <span>{labels.error}</span> : <><span>{libraryCount(language === 'en' && route.subjects.length === 1 ? '{count} subject' : copy.subjects, route.subjects.length)}</span><span>{libraryCount(language === 'en' && route.units.length === 1 ? '{count} topic' : copy.topics, route.units.length)}</span><span>{libraryCount(language === 'en' && route.resourceCount === 1 ? '{count} study resource' : copy.resources, route.resourceCount)}</span></>}{route.paperCount>0&&<span>{libraryCount(language === 'en' && route.paperCount === 1 ? '{count} official paper / sample' : copy.papers, route.paperCount)}</span>}</div>
        <strong>{countsLoading || incomplete || route.units.length ? copy.explore : labels.planned}<ProductIcon name="arrowRight" size={17}/></strong>
    </Link>;
    return <div className={styles.page}>
        <header className={styles.header}><div><p className={styles.eyebrow}>{copy.eyebrow}</p><h1>{copy.title}</h1><p>{copy.introduction}</p></div><Link href='/courses' className='btn btn-secondary'>{copy.browseCourses}</Link></header>
        {!user && <p className={styles.notice}>{copy.guestStart}<Link href='/register'>{copy.createAccount}</Link>{copy.guestEnd}</p>}
        <nav className={styles.actions} style={{ marginTop: 18 }} aria-label={copy.title}><Link className="btn btn-secondary" href="/national-library">{entries[0]}</Link><Link className="btn btn-outline" href={UZBEKISTAN_PRACTICE}>{({en: 'School assessments in Uzbekistan', uz: 'Maktab diagnostikasi va YaDI', ru: 'Школьная диагностика и госэкзамены'})[language] || 'School assessments in Uzbekistan'}</Link><Link className="btn btn-outline" href="/mock-exams">{entries[1]}</Link><Link className="btn btn-outline" href="/exam-prep/past-papers">{({en: "Cambridge topical questions", uz: "Cambridge mavzuli savollari", ru: "Задания Cambridge по темам"})[language] || "Cambridge topical questions"}</Link></nav>
        <div className={styles.discovery}>
            <label className={styles.toolbar}>{labels.search}<input className={styles.search} type='search' value={state.query} maxLength={160} onChange={event => update({query:event.target.value})} placeholder={labels.placeholder} /></label>
            <div className={styles.filters}>
                <label>{labels.filter}<select value={state.availability} onChange={event=>update({availability:event.target.value})}><option value="all">{labels.all}</option><option value="topics">{labels.topicsAvailable}</option><option value="resources">{labels.resourcesAvailable}</option><option value="papers">{labels.papersAvailable}</option></select></label>
                <label>{labels.sort}<select value={state.sort} onChange={event=>update({sort:event.target.value})}><option value="recommended">{labels.routeOrder}</option><option value="name">{labels.name}</option><option value="topics">{labels.topics}</option></select></label>
            </div>
            <div className={styles.resultSummary}><p role="status" aria-live="polite">{libraryCount(labels.results,routes.length)}{state.query.trim() && <> · {libraryCount(labels.topicCount,topics.length)}</>}</p>{active && <button type="button" onClick={()=>update(DISCOVERY_DEFAULTS)}>{labels.clear}</button>}</div>
        </div>
        {incomplete && <div className={styles.notice} role="status"><p>{labels.error}</p><button type="button" className="btn btn-outline" onClick={()=>window.location.reload()}>{labels.retry}</button></div>}
        {countsLoading && !prepSubjects.length ? <p role='status'>{copy.loadingLibrary}</p> : <>
            {topics.length > 0 && <section className={styles.section} aria-labelledby="matching-topics"><h2 id="matching-topics">{labels.topicResults}</h2><div className={styles.topicGrid}>{(expanded ? topics : topics.slice(0,8)).map(topic=><Link key={topic.id} href={topic.href} className={styles.topicCard}><span>{topic.type} · {topic.subjectName}</span><h3>{topic.name}</h3><span>{libraryCount(labels.materialCount,topic.resourceCount)}<ProductIcon name="arrowRight" size={17}/></span></Link>)}</div>{topics.length>8 && <button type="button" className={styles.showMore} aria-expanded={expanded} onClick={()=>setExpandedSearch(expanded?'':searchKey)}>{expanded?labels.fewer:labels.more} ({topics.length})</button>}</section>}
            {routes.length > 0 && <section className={styles.section}><h2>{copy.choose}</h2><div className={styles.grid}>{routes.map(card)}</div></section>}
            {!routes.length && <div className={styles.empty}><ProductIcon name="book" size={30}/><p>{labels.noResults}</p><button type="button" className="btn btn-secondary" onClick={()=>update(DISCOVERY_DEFAULTS)}>{labels.clear}</button></div>}
        </>}
        <ol className={styles.steps}>{copy.steps.map(([title,body],step)=><li key={title}><span>{step+1}</span><div><h2>{title}</h2><p>{body}</p></div></li>)}</ol>
        <section className={styles.checker}><div><span className={styles.icon}><ProductIcon name="check" size={24}/></span><h2>{copy.checkerTitle}</h2><p>{copy.checkerDescription}</p></div><div className={styles.actions}><button type="button" className="btn btn-primary" aria-expanded={showChecker} aria-controls="preparation-checker" onClick={() => setShowChecker(value=>!value)}>{showChecker ? copy.closeChecker : copy.openChecker}</button><Link href="/exam-creator" className="btn btn-outline">{copy.createPaper}</Link></div>{showChecker && <div id="preparation-checker" className={styles.checkerBody}><ExamChecker /></div>}</section>
    </div>;
}

export default function ExamPrepPage() {
    return <Suspense fallback={<LibraryLoading/>}><PrepLibrary/></Suspense>;
}
