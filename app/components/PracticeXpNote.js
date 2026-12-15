'use client';
import Link from 'next/link';
import styles from './practice-xp-note.module.css';

/** What a submitted practice test earned for the weekly league. */
export default function PracticeXpNote({ state }) {
    if (!state) return null;
    if (state.status === 'saving') return <p className={styles.note} role="status">Saving practice XP…</p>;
    if (state.status === 'error') return <p className={styles.note} role="status">{state.message} Your result is still saved on this device.</p>;
    const { xp, firstAttempts, league } = state.result;
    const leagueLine = league?.optedIn
        ? <>Counted in your weekly league: <strong>{league.weeklyXp ?? xp} XP</strong> this week. <Link href="/mock-exams/contest">See the board</Link></>
        : <>Join the weekly league to compete with your XP. <Link href="/mock-exams/contest">Join the league</Link></>;
    return <p className={styles.note} data-earned={xp > 0 || undefined} role="status">
        {xp > 0 && <span className={styles.xp}>+{xp} XP</span>}
        <span>{firstAttempts === 0 ? 'No new XP: you have answered these questions before, and XP counts first attempts only.' : xp === 0 ? 'No XP this time. XP counts questions answered correctly on the first attempt.' : leagueLine}</span>
    </p>;
}
