'use client';
import { useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { ProductIcon } from '../components/AppIcons';
import { officialPaperCatalog } from '../../content/official-paper-catalog.mjs';
import { papersForScope } from '../lib/official-papers.mjs';
import styles from './library.module.css';
import { libraryCopy, libraryCount } from './library-copy.mjs';
function PaperCheckerLoading(){const {language}=useLanguage();return <p>{(libraryCopy[language]||libraryCopy.en).loadingChecker}</p>;}
const ExamChecker = dynamic(() => import('../components/ExamChecker'), { loading: PaperCheckerLoading });
const routes = { 'A-level': 'a-level', IELTS: 'ielts', AP: 'ap', SAT: 'sat', IGCSE: 'igcse', IB: 'ib', Duolingo: 'duolingo', DTM: 'dtm', Presidential: 'presidential' };
const COUNT_UNAVAILABLE = { en:'Topic and resource counts are unavailable. Open to browse.', uz:'Mavzu va materiallar soni yuklanmadi. Ko‘rish uchun oching.', ru:'Число тем и материалов недоступно. Откройте раздел.', ko:'주제 및 자료 수를 불러올 수 없습니다. 열어서 확인하세요.', zh:'暂时无法获取主题和资料数量，请打开查看。' };

export default function ExamPrepPage() {
    const { user } = useAuth();
    const { prepSubjects, prepUnits, prepMaterials, loading, dataReady = !loading, dataErrors = [] } = useData();
    const { language } = useLanguage();
    const copy = libraryCopy[language] || libraryCopy.en, labels = copy.labels;
    const [search, setSearch] = useState('');
    const [showChecker, setShowChecker] = useState(false);
    const countsLoading = loading || !dataReady;
    const countsFailed = dataErrors.some(row => ['prep_subjects','prep_units','prep_materials'].includes(row.table));
    const types = Object.keys(routes);
    const filtered = types.filter(type => [type, labels[type], libraryCopy.en.labels[type], ...prepSubjects.filter(subject => subject.examType === type).map(subject => subject.name)].join(' ').toLowerCase().includes(search.toLowerCase()));
    const card = type => {
        const subjects = prepSubjects.filter(subject => subject.examType === type);
        const subjectIds = new Set(subjects.map(subject => subject.id));
        const unitIds = new Set(prepUnits.filter(unit => subjectIds.has(unit.subjectId)).map(unit => unit.id));
        const resources = prepMaterials.filter(material => unitIds.has(material.unitId)).length;
        const papers = papersForScope(officialPaperCatalog,{examType:type}).length;
        return <Link href={'/exam-prep/' + routes[type]} key={type} className={styles.card}><span className={styles.icon}><ProductIcon name={type==='IELTS'?'headphones':['AP','A-level'].includes(type)?'calculator':'book'} size={25}/></span><span className={styles.eyebrow}>{type}</span><h3>{labels[type]}</h3><p>{subjects.length ? subjects.slice(0,4).map(subject=>subject.name).join(' · ') : countsLoading ? copy.loadingLibrary : copy.noSubjects}</p><div className={styles.counts}>{countsLoading ? <span role="status">{copy.loadingLibrary}</span> : countsFailed ? <span>{COUNT_UNAVAILABLE[language] || COUNT_UNAVAILABLE.en}</span> : <><span>{libraryCount(copy.subjects,subjects.length)}</span><span>{libraryCount(copy.topics,unitIds.size)}</span><span>{libraryCount(copy.resources,resources)}</span></>}{papers>0&&<span>{libraryCount(copy.papers,papers)}</span>}</div><strong>{copy.explore}<ProductIcon name="arrowRight" size={17}/></strong></Link>;
    };
    return <div className={styles.page}>
        <header className={styles.header}><div><p className={styles.eyebrow}>{copy.eyebrow}</p><h1>{copy.title}</h1><p>{copy.introduction}</p></div><Link href='/courses' className='btn btn-secondary'>{copy.browseCourses}</Link></header>
        {!user && <p className={styles.notice}>{copy.guestStart}<Link href='/register'>{copy.createAccount}</Link>{copy.guestEnd}</p>}
        <label className={styles.toolbar}>{copy.find}<input className={styles.search} type='search' value={search} onChange={event => setSearch(event.target.value)} placeholder={copy.searchPlaceholder} /></label>
        <ol className={styles.steps}>{copy.steps.map(([title,body],index)=><li key={title}><span>{index+1}</span><div><h2>{title}</h2><p>{body}</p></div></li>)}</ol>
        {loading && !prepSubjects.length ? <p role='status'>{copy.loadingLibrary}</p> : <>
            {filtered.some(type=>['A-level','IELTS','AP'].includes(type))&&<section className={styles.section}><h2>{copy.choose}</h2><div className={styles.grid}>{filtered.filter(type=>['A-level','IELTS','AP'].includes(type)).map(card)}</div></section>}
            {filtered.some(type=>['SAT','IGCSE','IB'].includes(type))&&<section className={styles.section}><h2>{copy.moreQualifications}</h2><div className={styles.grid}>{filtered.filter(type=>['SAT','IGCSE','IB'].includes(type)).map(card)}</div></section>}
            {filtered.some(type=>['Duolingo','DTM','Presidential'].includes(type))&&<details className={styles.more} open={search.trim()?true:undefined}><summary>{copy.otherRoutes}</summary><div className={styles.grid}>{filtered.filter(type=>['Duolingo','DTM','Presidential'].includes(type)).map(card)}</div></details>}
        </>}
        {!loading && !filtered.length && <p>{copy.noMatching}</p>}
        <section className={styles.checker}><div><span className={styles.icon}><ProductIcon name="check" size={24}/></span><h2>{copy.checkerTitle}</h2><p>{copy.checkerDescription}</p></div><div className={styles.actions}><button type="button" className="btn btn-primary" aria-expanded={showChecker} aria-controls="preparation-checker" onClick={() => setShowChecker(value=>!value)}>{showChecker ? copy.closeChecker : copy.openChecker}</button><Link href="/exam-creator" className="btn btn-outline">{copy.createPaper}</Link></div>{showChecker && <div id="preparation-checker" className={styles.checkerBody}><ExamChecker /></div>}</section>
    </div>;
}
