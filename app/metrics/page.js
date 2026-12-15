'use client';
import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import DrillWeakTopics from '../components/DrillWeakTopics';
import { hasCoachRecord } from '../lib/coach-attempts.mjs';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useRouter } from 'next/navigation';

const localDate = date => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
export default function MetricsPage() {
    const { user, isAuthenticated, loading } = useAuth();
    const { studySessions, mistakeLogs, uniJourneys, loading: dataLoading } = useData();
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [targetScore, setTargetScore] = useState(1500);
    const journey = uniJourneys.find(item => item.userId === user?.id);
    const satScores = (Array.isArray(journey?.testScores) ? journey.testScores : []).filter(item => item.test === 'SAT').map(item => Number(item.score)).filter(score => Number.isFinite(score) && score >= 400 && score <= 1600);
    const currentScore = satScores.length ? Math.max(...satScores) : null;
    const weeklyActivity = useMemo(() => {
        const start = new Date();
        start.setHours(0, 0, 0, 0);
        start.setDate(start.getDate() - (start.getDay() + 6) % 7);
        return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => {
            const date = new Date(start);
            date.setDate(start.getDate() + index);
            const minutes = studySessions.filter(session => localDate(new Date(session.createdAt)) === localDate(date)).reduce((sum, session) => sum + (Number(session.minutes) || 0), 0);
            return { day, date: localDate(date), minutes };
        });
    }, [studySessions]);
    const categories = useMemo(() => {
        const counts = new Map();
        for (const mistake of mistakeLogs) { const category = mistake.category || 'General'; counts.set(category, (counts.get(category) || 0) + 1); }
        return [...counts].sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count }));
    }, [mistakeLogs]);
    const [coachReady, setCoachReady] = useState(false);
    useEffect(() => { setMounted(true); }, []);
    useEffect(() => { try { setCoachReady(Boolean(user?.id) && hasCoachRecord(window.localStorage, user.id)); } catch { setCoachReady(false); } }, [user?.id]);
    useEffect(() => { if (mounted && !loading && !isAuthenticated) router.push('/login'); }, [mounted, loading, isAuthenticated, router]);
    if (!mounted || loading || !user) return <div className="spinner-container" style={{ display: 'flex', justifyContent: 'center', margin: '80px' }}><div className="spinner" /></div>;
    const maximumMinutes = Math.max(...weeklyActivity.map(item => item.minutes), 1);
    const totalMinutes = weeklyActivity.reduce((sum, item) => sum + item.minutes, 0);
    const maximumMistakes = Math.max(...categories.map(item => item.count), 1);
    const questions = studySessions.reduce((sum, session) => sum + (Number(session.questionsCount) || 0), 0);
    return <div className="container-fluid page-enter">
        <h1 className="text-gradient" style={{ marginBottom: '4px' }}>My Metrics</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-2xl)' }}>Your recorded scores, saved study activity and mistake log.</p>
        {dataLoading && <p role="status">Loading your progress…</p>}
        {(categories.length > 0 || coachReady) && <DrillWeakTopics compact topic={categories[0]?.name || ''} />}
        <div className="metrics-header">
            <div className="metric-big-card"><div className="metric-big-value" style={{ color: 'var(--brand-primary)' }}>{currentScore ?? '—'}</div><div className="metric-big-label">Best Recorded SAT Score</div></div>
            <div className="metric-big-card"><div className="metric-big-value" style={{ color: 'var(--color-green)' }}>{targetScore}</div><div className="metric-big-label">SAT Target for This View</div><input aria-label="SAT target score" type="range" min="400" max="1600" step="10" value={targetScore} onChange={event => setTargetScore(Number(event.target.value))} style={{ width: '100%', marginTop: 'var(--space-sm)' }} /></div>
            <div className="metric-big-card"><div className="metric-big-value" style={{ color: 'var(--color-orange)' }}>{user.streak || 0}</div><div className="metric-big-label">Day Streak</div></div>
            <div className="metric-big-card"><div className="metric-big-value" style={{ color: 'var(--color-blue)' }}>{questions}</div><div className="metric-big-label">Questions Reviewed</div></div>
        </div>
        <div className="dashboard-widget" style={{ marginBottom: 'var(--space-xl)' }}><h4>SAT Score Progress</h4>
            {currentScore === null ? <p style={{ color: 'var(--text-secondary)' }}>No SAT score recorded yet. <Link href="/university">Add a test score to your university journey</Link> to compare it with your target.</p> : <>
                <div style={{ height: '16px', background: 'var(--bg-muted)', borderRadius: 'var(--radius-full)', overflow: 'hidden', marginTop: 'var(--space-md)' }}><div style={{ width: `${Math.min(currentScore / targetScore * 100, 100)}%`, height: '100%', background: 'var(--brand-gradient)' }} /></div>
                <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-sm)' }}>{currentScore >= targetScore ? 'Your recorded score meets this target.' : `${targetScore - currentScore} points to reach this target.`} Scores come from the test results you enter in your journey.</p>
            </>}
        </div>
        <div className="dashboard-grid-2">
            <div className="dashboard-widget"><h4>Mistakes by Category</h4>
                {categories.length ? <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>{categories.map(category => <div key={category.name}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}><span>{category.name}</span><span>{category.count} logged</span></div>
                    <div style={{ height: '8px', background: 'var(--bg-muted)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}><div style={{ width: `${category.count / maximumMistakes * 100}%`, height: '100%', background: 'var(--brand-primary)' }} /></div>
                </div>)}</div> : <p style={{ color: 'var(--text-secondary)' }}>No mistakes logged yet. Category counts appear as you record mistakes.</p>}
                <p style={{ color: 'var(--text-tertiary)', marginTop: 'var(--space-md)', fontSize: '0.85rem' }}>These are recorded mistakes. Accuracy needs both correct and incorrect attempts.</p>
            </div>
            <div className="dashboard-widget"><h4>Study Minutes This Week</h4>
                <div className="weekly-chart" style={{ height: '180px' }}>{weeklyActivity.map(item => { const isToday = item.date === localDate(new Date()); return <div key={item.day} className="chart-bar-wrapper">
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>{item.minutes}m</div><div className="chart-bar-track"><div className={`chart-bar-fill ${isToday ? 'today' : ''}`} style={{ height: `${item.minutes / maximumMinutes * 100}%` }} /></div><span className={`chart-label ${isToday ? 'today' : ''}`}>{item.day}</span>
                </div>; })}</div>
                <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-sm)' }}>{totalMinutes} minutes saved this week. <Link href="/study-room">Start a focus session</Link>.</p>
            </div>
        </div>
        <div className="dashboard-widget" style={{ marginTop: 'var(--space-xl)' }}><h4>Next Review</h4><p style={{ color: 'var(--text-secondary)' }}>{categories.length ? `Your most frequently logged category is ${categories[0].name}, with ${categories[0].count} mistakes. Review those questions and check your reasoning.` : 'Save study sessions and test results to build a useful record of your preparation.'} <Link href="/mistake-log">Open your mistake log</Link>.</p></div>
    </div>;
}