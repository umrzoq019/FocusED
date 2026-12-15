'use client';
// Teacher view of a whole class over time: average and completion for each summative, every
// student's scores in order, practice done on FocusED this week, and who needs attention.
import { useEffect, useMemo, useState } from 'react';
import { authFetch } from '../lib/api-client';
import { cohortOverview, inviteMessage } from '../lib/cohort-analytics.mjs';
import styles from './classroom-insights.module.css';

const signed = value => value > 0 ? `+${value}` : String(value);

export default function ClassroomInsights({ classId, className, code, students = [], summatives = [] }) {
    const [practice, setPractice] = useState({ status: 'loading', data: {} });
    const [copied, setCopied] = useState('');
    useEffect(() => {
        let live = true;
        setPractice({ status: 'loading', data: {} });
        authFetch('/api/class-practice?classId=' + encodeURIComponent(classId)).then(async response => {
            const result = await response.json().catch(() => ({}));
            if (!live) return;
            setPractice(response.ok && result.success ? { status: 'ready', data: result.practice || {} } : { status: 'error', data: {} });
        }).catch(() => { if (live) setPractice({ status: 'error', data: {} }); });
        return () => { live = false; };
    }, [classId]);
    const overview = useMemo(() => cohortOverview(summatives, students, { practice: practice.data }), [summatives, students, practice.data]);
    const recent = overview.tests.slice(-5), offset = overview.tests.length - recent.length;

    const copyInvite = async () => {
        if (!code) return;
        try { await navigator.clipboard.writeText(inviteMessage({ className, code, origin: window.location.origin })); setCopied('Invite copied. Paste it into your class group chat.'); }
        catch { setCopied('Copy did not work. Share the code ' + code + ' instead.'); }
    };

    return <section className={styles.insights} aria-labelledby="class-insights-title">
        <div className={styles.head}>
            <div><h3 id="class-insights-title">Class progress</h3><p>Built from the marks saved on each summative and the practice tests your students finish on FocusED.</p></div>
            {code && <div className={styles.invite}><button type="button" className="btn btn-outline btn-sm" onClick={copyInvite}>Copy invite link</button>{copied && <span role="status">{copied}</span>}</div>}
        </div>

        <dl className={styles.figures}>
            <div><dt>Latest class average</dt><dd>{overview.latestAverage === null ? '—' : overview.latestAverage + '%'}</dd>{overview.classChange !== null && <small>{signed(overview.classChange)} points since the first test</small>}</div>
            <div><dt>Papers handed in</dt><dd>{overview.completion === null ? '—' : overview.completion + '%'}</dd><small>Average across {overview.tests.length} {overview.tests.length === 1 ? 'test' : 'tests'}</small></div>
            <div><dt>Practising this week</dt><dd>{practice.status === 'ready' ? `${overview.practising} / ${students.length}` : '—'}</dd><small>{practice.status === 'error' ? 'Practice activity could not be loaded' : 'Students with a correct practice answer'}</small></div>
            <div><dt>Need attention</dt><dd>{overview.attention.length}</dd><small>Under 50%, down 10+ points, or missed two tests</small></div>
        </dl>

        {overview.attention.length > 0 && <div className={styles.attention}>
            <h4>Check in with</h4>
            <ul>{overview.attention.slice(0, 6).map(row => <li key={row.id}><strong>{row.name}</strong><span>{row.reasons.join(' · ')}</span></li>)}</ul>
        </div>}

        {students.length === 0 ? <p className={styles.empty}>No students yet. Copy the invite link above and share it with your class.</p> : <div className={styles.tableWrap}>
            <table className={styles.table}>
                <caption className={styles.srOnly}>Each student's score on recent summatives and practice this week</caption>
                <thead><tr><th scope="col">Student</th>{recent.map(test => <th scope="col" key={test.id} title={test.name}><span>{test.name}</span><small>{test.average === null ? 'No marks yet' : `Class ${test.average}% · ${test.submitted}/${test.size}`}</small></th>)}<th scope="col">Change</th><th scope="col">Practice<small>this week · last</small></th></tr></thead>
                <tbody>{overview.rows.map(row => <tr key={row.id}>
                    <th scope="row">{row.name}</th>
                    {recent.map((test, index) => { const score = row.scores[offset + index]; return <td key={test.id} data-low={score !== null && score < 50 || undefined}>{score === null ? <span className={styles.missing}>—</span> : score + '%'}</td>; })}
                    <td data-trend={row.change === null ? undefined : row.change >= 0 ? 'up' : 'down'}>{row.change === null ? '—' : signed(row.change)}</td>
                    <td>{practice.status === 'ready' ? `${row.practice?.thisWeek || 0} · ${row.practice?.lastWeek || 0}` : '—'}</td>
                </tr>)}</tbody>
            </table>
        </div>}
        {overview.tests.length > 5 && <p className={styles.note}>Showing the five most recent tests. Open a test below for its full report.</p>}
    </section>;
}
