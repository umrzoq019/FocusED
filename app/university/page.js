'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import UniversityCatalog from '../components/university-catalog';
import useApplicantWorkspace from '../components/university-use-workspace';
import { UNIVERSITY_COPY } from '../lib/university-copy.mjs';
import styles from './university.module.css';
const AdmissionsRoadmap = dynamic(() => import('../components/university-roadmap'), { loading: () => <p role="status">Loading the admissions roadmap…</p> });
const ApplicantWorkspace = dynamic(() => import('../components/university-applicant'), { loading: () => <p role="status">Loading your application workspace…</p> });
const universityTabs = ['discover', 'roadmap', 'workspace', 'journey'];
const tabHref = key => key === 'discover' ? '/university' : '/university?tab=' + key;
const UniversityJourney = dynamic(() => import('../components/UniversityJourney'), { loading: () => <p role="status">Loading your saved journey…</p> });
export default function UniversityPage() {
 const { user, loading: authLoading } = useAuth();
 const { language } = useLanguage();
 const copy = UNIVERSITY_COPY[language] || UNIVERSITY_COPY.en;
 const [tab, setTab] = useState('discover');
 const applicant = useApplicantWorkspace(user);
 const router = useRouter();
 useEffect(() => { const params = new URLSearchParams(window.location.search); if (params.has('join') || window.location.hash.startsWith('#post-')) router.replace('/community'); }, [router]);
 useEffect(() => {
  const readTab = () => {
   const requested = new URLSearchParams(window.location.search).get('tab');
   setTab(universityTabs.includes(requested) ? requested : 'discover');
  };
  readTab();
  window.addEventListener('popstate', readTab);
  return () => window.removeEventListener('popstate', readTab);
 }, []);
 const selectTab = (event, key) => {
  if (event.button > 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  if (key === tab) return;
  window.history.pushState(null, '', tabHref(key));
  setTab(key);
 };
 const privateTab = tab === 'workspace' || tab === 'journey';
 const loginHref = '/login?next=' + encodeURIComponent(tabHref(tab));
 const refresh = () => { if (!applicant.dirty.length || window.confirm('Reloading discards unsaved workspace changes. Continue?')) applicant.reload(); };
 return <div className={styles.page}>
  <header className={styles.hero}><div><h1>{copy.title}</h1><p>{copy.description}</p></div></header>
  <nav className={styles.tabs} aria-label={copy.title}>{[['discover',copy.discover],['roadmap',copy.roadmap],['workspace',copy.workspace],['journey',copy.journey]].map(([key,label]) => (
   <Link key={key} href={tabHref(key)} className={tab === key ? styles.activeTab : ''}
    aria-current={tab === key ? 'page' : undefined} onClick={event => selectTab(event, key)}>{label}</Link>
  ))}</nav>
  {language !== 'en' && <p className={styles.languageNote}>{copy.guideLanguage}</p>}
   {user && tab !== 'discover' && applicant.loading && <p role="status" className={styles.status}>{copy.loading}</p>}
   {user && applicant.error && <div className={styles.alert} role="alert">{applicant.error}<button className="btn btn-secondary btn-sm" disabled={applicant.busy || applicant.loading} onClick={refresh}>{copy.retry}</button></div>}
   {user && applicant.notice && <div className={styles.notice} role="status">{applicant.notice}</div>}
   <div className={styles.content}>
    {privateTab && authLoading ? <p role="status">{copy.loading}</p> : privateTab && !user ?
     <div className={styles.signInCard}><h2>{copy.signIn}</h2><p>{copy.signInDetail}</p>
      <Link className="btn btn-primary" href={loginHref}>{copy.action}</Link>
     </div> : tab === 'discover' ? <UniversityCatalog applicant={applicant} signedIn={Boolean(user) || authLoading}/> : tab === 'roadmap' ? <AdmissionsRoadmap applicant={applicant}/> : tab === 'workspace' ? <ApplicantWorkspace applicant={applicant}/> : <><div className={styles.sectionHeading}><div><h2>Your saved journey</h2><p>Your earlier targets, test records and AI planning remain available here. Use Application workspace for the detailed private dossier and new admission checklist.</p></div></div><UniversityJourney/></>}</div>
  <div className={styles.communityLink}><span>Discuss your preparation with other learners.</span><Link href="/community">Open community →</Link></div>
 </div>;
}
