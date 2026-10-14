'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useLanguage } from '../contexts/LanguageContext';
import UniversityCatalog from '../components/university-catalog';
import AdmissionsRoadmap from '../components/university-roadmap';
import ApplicantWorkspace from '../components/university-applicant';
import useApplicantWorkspace from '../components/university-use-workspace';
import { UNIVERSITY_COPY } from '../lib/university-copy.mjs';
import styles from './university.module.css';
const UniversityJourney = dynamic(() => import('../components/UniversityJourney'), { loading: () => <p role="status">Loading your saved journey…</p> });
export default function UniversityPage() {
 const { user, loading: authLoading } = useAuth();
 const { universities, loading: dataLoading, dataErrors, refreshAll } = useData();
 const { language } = useLanguage();
 const copy = UNIVERSITY_COPY[language] || UNIVERSITY_COPY.en;
 const [tab, setTab] = useState('discover');
 const applicant = useApplicantWorkspace(user);
 const router = useRouter();
 useEffect(() => { const params = new URLSearchParams(window.location.search); if (params.has('join') || window.location.hash.startsWith('#post-')) router.replace(`/university/community${window.location.search}${window.location.hash}`); }, [router]);
 useEffect(() => {
  const requested = new URLSearchParams(window.location.search).get('tab');
  setTab(['discover', 'roadmap', 'workspace', 'journey'].includes(requested) ? requested : 'discover');
 }, [user?.id]);
 const refresh = () => { if (!applicant.dirty.length || window.confirm('Reloading discards unsaved workspace changes. Continue?')) applicant.reload(); };
 return <main className={styles.page}>
  <header className={styles.hero}><div><span className={styles.eyebrow}>{copy.eyebrow}</span><h1>{copy.title}</h1><p>{copy.description}</p><div className={styles.heroFeatures}><span>{copy.sources}</span><span>{copy.steps}</span><span>{copy.private}</span></div></div><div className={styles.heroArt} aria-hidden="true"><div className={styles.pathPoint}>01<span>Explore</span></div><div className={styles.pathLine}/><div className={styles.pathPoint}>02<span>Prepare</span></div><div className={styles.pathLine}/><div className={styles.pathPoint}>03<span>Apply</span></div></div></header>
  {authLoading ? <div className={styles.empty} role="status">{copy.loading}</div> : !user ? <div className={styles.signInCard}><h2>{copy.signIn}</h2><p>{copy.signInDetail}</p><Link className="btn btn-primary" href="/login">{copy.action}</Link></div> : <>
   <nav className={styles.tabs} aria-label={copy.title}>{[['discover',copy.discover],['roadmap',copy.roadmap],['workspace',copy.workspace],['journey',copy.journey]].map(([key,label]) => <button key={key} className={tab === key ? styles.activeTab : ''} aria-current={tab === key ? 'page' : undefined} onClick={() => setTab(key)}>{label}</button>)}</nav>
   {language !== 'en' && <p className={styles.languageNote}>{copy.guideLanguage}</p>}
   {applicant.loading && <p role="status" className={styles.status}>{copy.loading}</p>}
   {applicant.error && <div className={styles.alert} role="alert">{applicant.error}<button className="btn btn-secondary btn-sm" disabled={applicant.busy || applicant.loading} onClick={refresh}>{copy.retry}</button></div>}
   {applicant.notice && <div className={styles.notice} role="status">{applicant.notice}</div>}
   <div className={styles.content}>{tab === 'discover' ? <UniversityCatalog universities={universities} applicant={applicant} dataLoading={dataLoading} catalogError={dataErrors?.find(error => error.table === 'universities')} refreshCatalog={refreshAll}/> : tab === 'roadmap' ? <AdmissionsRoadmap applicant={applicant}/> : tab === 'workspace' ? <ApplicantWorkspace applicant={applicant}/> : <><div className={styles.sectionHeading}><div><h2>Your saved journey</h2><p>Your earlier targets, test records and AI planning remain available here. Use Application workspace for the detailed private dossier and new admission checklist.</p></div></div><UniversityJourney/></>}</div>
  </>}
  <div className={styles.communityLink}><span>Discuss your preparation with other learners.</span><Link href="/community">Open community →</Link><Link href="/university/community">Previous discussions →</Link></div>
 </main>;
}
