'use client';

import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useRouter } from 'next/navigation';

export default function StudyArchivePage() {
    const { user, isAuthenticated, loading } = useAuth();
    const { studySessions } = useData();
    const router = useRouter();
    const [mounted, setMounted] = useState(false);

    useEffect(() => { setMounted(true); }, []);
    useEffect(() => {
        if (mounted && !loading && !isAuthenticated) router.push('/login');
    }, [mounted, loading, isAuthenticated, router]);

    // Group sessions by date
    const history = useMemo(() => {
        const groups = {};
        studySessions.forEach(s => {
            const recordedAt = new Date(s.createdAt);
            if (Number.isNaN(recordedAt.getTime())) return;
            const date = `${recordedAt.getFullYear()}-${String(recordedAt.getMonth() + 1).padStart(2, '0')}-${String(recordedAt.getDate()).padStart(2, '0')}`;
            if (!groups[date]) {
                groups[date] = { date, sessions: 0, minutes: 0, questionsAnswered: 0, items: [] };
            }
            groups[date].sessions += 1;
            groups[date].minutes += Number(s.minutes) || 0;
            groups[date].questionsAnswered += Number(s.questionsCount) || 0;
            if (Array.isArray(s.notes)) groups[date].items.push(...s.notes.filter(note => typeof note === 'string'));
        });
        return Object.values(groups).sort((a,b) => b.date.localeCompare(a.date));
    }, [studySessions]);

    if (!mounted || loading || !user) return <div className="spinner-container" style={{ display: 'flex', justifyContent: 'center', margin: '80px' }}><div className="spinner" /></div>;

    const totalSessions = history.reduce((a, d) => a + d.sessions, 0);
    const totalMinutes = history.reduce((a, d) => a + d.minutes, 0);
    const totalQuestions = history.reduce((a, d) => a + d.questionsAnswered, 0);

    return (
        <div className="container-fluid page-enter">
            <h1 className="text-gradient" style={{ marginBottom: '4px' }}>Study Archive</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-2xl)' }}>Your study history and accomplishments</p>

            {/* Summary Stats */}
            <div className="dashboard-stats-row" style={{ marginBottom: 'var(--space-2xl)' }}>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#F3EEFE', color: '#6C3CE1' }}>📅</div>
                    <div><div className="stat-value">{history.length}</div><div className="stat-label">Days Studied</div></div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#ECFDF5', color: '#10B981' }}>🎯</div>
                    <div><div className="stat-value">{totalSessions}</div><div className="stat-label">Total Sessions</div></div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#EFF6FF', color: '#3B82F6' }}>⏱️</div>
                    <div><div className="stat-value">{Math.floor(totalMinutes / 60)}h {totalMinutes % 60}m</div><div className="stat-label">Total Study Time</div></div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#FFFBEB', color: '#F59E0B' }}>📝</div>
                    <div><div className="stat-value">{totalQuestions}</div><div className="stat-label">Questions Answered</div></div>
                </div>
            </div>

            {/* Timeline */}
            <div style={{ position: 'relative', paddingLeft: '32px' }}>
                <div style={{ position: 'absolute', left: '11px', top: 0, bottom: 0, width: '2px', background: 'var(--border-light)' }} />
                {history.map((day, i) => {
                    const d = new Date(`${day.date}T00:00:00`);
                    const now = new Date();
                    const isToday = d.toDateString() === now.toDateString();
                    return (
                        <div key={day.date} className="animate-fadeInUp" style={{ marginBottom: 'var(--space-xl)', position: 'relative', animationDelay: `${i * 0.1}s` }}>
                            {/* Dot */}
                            <div style={{
                                position: 'absolute', left: '-32px', top: '6px',
                                width: '24px', height: '24px', borderRadius: '50%',
                                background: isToday ? 'var(--brand-primary)' : 'var(--bg-card)',
                                border: `3px solid ${isToday ? 'var(--brand-primary)' : 'var(--border-default)'}`,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '0.6rem', color: isToday ? 'white' : 'var(--text-tertiary)',
                                zIndex: 1,
                            }}>
                                {isToday ? '✓' : ''}
                            </div>

                            {/* Card */}
                            <div className="dashboard-widget" style={{ padding: 'var(--space-lg)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
                                    <h4 style={{ margin: 0 }}>
                                        {d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                                        {isToday && <span className="badge badge-green" style={{ marginLeft: '8px' }}>Today</span>}
                                    </h4>
                                    <div style={{ display: 'flex', gap: 'var(--space-md)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                        <span>🎯 {day.sessions} sessions</span>
                                        <span>⏱️ {day.minutes}m</span>
                                        <span>📝 {day.questionsAnswered} Q&apos;s</span>
                                    </div>
                                </div>
                                <ul style={{ paddingLeft: '20px', color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.8 }}>
                                    {day.items.map((item, j) => <li key={j}>{item}</li>)}
                                </ul>
                            </div>
                        </div>
                    );
                })}

                {history.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '60px', background: 'var(--bg-card)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-light)' }}>
                        <p style={{ fontSize: '3rem', marginBottom: 'var(--space-md)' }}>📖</p>
                        <h3>No study history yet</h3>
                        <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-sm)' }}>Start a study session to see your progress here!</p>
                    </div>
                )}
            </div>
        </div>
    );
}
