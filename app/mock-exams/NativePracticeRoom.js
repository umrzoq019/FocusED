'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useAuth } from '../contexts/AuthContext';
import styles from './native-practice-room.module.css';

const SatModulePractice = dynamic(() => import('../components/SatModulePractice'), { loading: () => <p role="status">Opening the published SAT module…</p> });
const IeltsListeningPractice = dynamic(() => import('../components/IeltsListeningPractice'), { loading: () => <p role="status">Opening the listening room…</p> });

export default function NativePracticeRoom({ type, section }) {
    const { user, loading: authLoading } = useAuth();
    const actor = user?.id || 'guest';
    const sat = type === 'sat';
    return <div className={styles.page} lang="en" data-native-practice-room={type}>
        <nav data-exam-outer-chrome className={styles.navigation} aria-label="Practice navigation"><Link href={'/mock-exams#' + (sat ? 'sat' : 'ielts-listening')}>← All mocks and practice</Link><Link href={'/exam-prep/' + (sat ? 'sat' : 'ielts')}>Learn by topic →</Link></nav>
        <header data-exam-outer-chrome className={styles.header}><p className={styles.eyebrow}>{sat ? 'DIGITAL SAT · MODULE PRACTICE' : 'IELTS · LISTENING DRILLS'}</p><h1>{sat ? 'A clear question. Time to think.' : 'Listen closely. Follow the evidence.'}</h1><p>{sat ? 'Choose Reading and Writing or Math. Questions load from the published course bank, and each answer review links back to its study topic.' : 'Practise with short audio recordings, a map and completion questions. Start in study mode, or choose once-only playback for a timed listening drill.'}</p></header>
        {authLoading ? <p role="status">Opening your exam practice…</p> : sat ? <SatModulePractice key={actor} actor={actor} section={section}/> : <IeltsListeningPractice key={actor} actor={actor}/>}
        <aside data-exam-outer-chrome className={styles.scope} aria-label="Practice scope"><h2>{sat ? 'Module practice, with a useful next step' : 'Skill drills before a full listening test'}</h2><p>{sat ? 'Reading and Writing is one 27-question, 32-minute module; Math is one 22-question, 35-minute module. These fixed original modules do not form a complete adaptive SAT or predict a scaled score. After reviewing a question, use Study this domain to work on the underlying skill.' : 'The three original synthetic-voice recordings contain 18 questions altogether. They are short practice drills, rather than a complete 40-question IELTS Listening paper. Written explanations and transcripts help you review the evidence; raw results do not predict an IELTS band.'}</p>{sat ? <a href="https://satsuite.collegeboard.org/practice/practice-tests/bluebook" target="_blank" rel="noopener noreferrer">Official full SAT practice in Bluebook ↗</a> : <Link href="/mock-exams/ielts-academic-reading-full-1">Try the full 60-minute IELTS Reading rehearsal →</Link>}</aside>
    </div>;
}
