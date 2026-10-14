'use client';
import { ProductIcon } from '../components/AppIcons';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../components/Toast';
import { useRouter } from 'next/navigation';

const MODES = {
    focus: { label: 'Focus', duration: 25 * 60, color: '#6C3CE1' },
    short: { label: 'Short Break', duration: 5 * 60, color: '#10B981' },
    long: { label: 'Long Break', duration: 15 * 60, color: '#3B82F6' },
};

export default function StudyRoomPage() {
    const { user, isAuthenticated, loading, awardFocusPoints } = useAuth();
    const { studySessions, addStudySession } = useData();
    const toast = useToast();
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [mode, setMode] = useState('focus');
    const [timeLeft, setTimeLeft] = useState(MODES.focus.duration);
    const [isRunning, setIsRunning] = useState(false);
    const [savingSession, setSavingSession] = useState(false);
    const [sessionError, setSessionError] = useState('');
    const intervalRef = useRef(null);
    const deadlineRef = useRef(0);
    const completedRef = useRef(false);

    useEffect(() => { setMounted(true); }, []);
    useEffect(() => {
        if (mounted && !loading && !isAuthenticated) router.push('/login');
    }, [mounted, loading, isAuthenticated, router]);

    const tick = useCallback(() => {
        const remaining = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));
        setTimeLeft(remaining);
        if (remaining || completedRef.current) return;
        completedRef.current = true;
        setIsRunning(false);
        if (mode !== 'focus') {
            toast.info('Break finished! Ready for another focus session?');
            return;
        }
        setSavingSession(true);
        setSessionError('');
        (async () => {
            try {
                await addStudySession({ type: 'pomodoro', minutes: 25 });
                toast.success('25 minutes saved to your study history. Time for a break!');
                const points = await awardFocusPoints(15);
                if (points.success) toast.fp(15);
                else toast.info(points.error || 'Session saved. Focus points could not be awarded.');
            } catch (error) {
                setSessionError(error.message || 'Your completed session could not be saved. Check your connection.');
            } finally {
                setSavingSession(false);
            }
        })();
    }, [mode, addStudySession, awardFocusPoints, toast]);

    useEffect(() => {
        if (isRunning) {
            intervalRef.current = setInterval(tick, 1000);
        }
        return () => clearInterval(intervalRef.current);
    }, [isRunning, tick]);

    const switchMode = (newMode) => {
        setIsRunning(false);
        setMode(newMode);
        setTimeLeft(MODES[newMode].duration);
        completedRef.current = false;
    };

    const toggleTimer = () => {
        if (isRunning) {
            setTimeLeft(Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000)));
            setIsRunning(false);
            return;
        }
        const duration = timeLeft || MODES[mode].duration;
        setTimeLeft(duration);
        deadlineRef.current = Date.now() + duration * 1000;
        completedRef.current = false;
        setSessionError('');
        setIsRunning(true);
    };

    const resetTimer = () => {
        setIsRunning(false);
        setTimeLeft(MODES[mode].duration);
        completedRef.current = false;
    };

    const min = Math.floor(timeLeft / 60);
    const sec = timeLeft % 60;
    const progress = 1 - (timeLeft / MODES[mode].duration);
    const circumference = 2 * Math.PI * 110;
    const dashOffset = circumference * (1 - progress);

    if (!mounted || loading || !user) return <div className="spinner-container" style={{ display: 'flex', justifyContent: 'center', margin: '80px' }}><div className="spinner" /></div>;

    return (
        <div className="container-fluid page-enter" style={{ maxWidth: '700px', margin: '0 auto' }}>
            <h1 className="text-gradient" style={{ textAlign: 'center', marginBottom: 'var(--space-sm)' }}>
                Study Room
            </h1>
            <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: 'var(--space-2xl)' }}>
                Focus deeply. One session at a time.
            </p>

            {/* Mode Selector */}
            <div className="session-type-selector">
                {Object.entries(MODES).map(([key, val]) => (
                    <button
                        key={key}
                        className={`session-type-btn ${mode === key ? 'active' : ''}`}
                        onClick={() => switchMode(key)}
                        disabled={savingSession}
                        style={mode === key ? { background: val.color, borderColor: val.color } : {}}
                    >
                        {val.label}
                    </button>
                ))}
            </div>

            {/* Timer Ring */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 'var(--space-xl)' }}>
                <svg width="260" height="260" viewBox="0 0 260 260" style={{ filter: 'drop-shadow(0 4px 20px rgba(0,0,0,0.05))' }}>
                    <circle cx="130" cy="130" r="110" fill="none" stroke="var(--border-light)" strokeWidth="8" />
                    <circle
                        cx="130" cy="130" r="110"
                        fill="none"
                        stroke={MODES[mode].color}
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={dashOffset}
                        transform="rotate(-90 130 130)"
                        style={{ transition: 'stroke-dashoffset 1s linear' }}
                    />
                    <text x="130" y="120" textAnchor="middle" fill="var(--text-primary)"
                        fontFamily="var(--font-heading)" fontSize="52" fontWeight="900">
                        {String(min).padStart(2, '0')}:{String(sec).padStart(2, '0')}
                    </text>
                    <text x="130" y="155" textAnchor="middle" fill="var(--text-tertiary)"
                        fontFamily="var(--font-body)" fontSize="14" fontWeight="500">
                        {MODES[mode].label.toUpperCase()}
                    </text>
                </svg>
            </div>

            {/* Controls */}
            <div className="timer-controls">
                <button
                    className="btn btn-primary btn-lg"
                    onClick={toggleTimer}
                    disabled={savingSession}
                    style={{ minWidth: '140px', background: MODES[mode].color }}
                >
                    {savingSession ? 'Saving session…' : isRunning ? 'Pause' : timeLeft === 0 ? 'Restart' : 'Start'}
                </button>
                <button className="btn btn-secondary btn-lg" onClick={resetTimer} disabled={savingSession}>
                    <ProductIcon name="refresh" size={18} /> Reset
                </button>
            </div>
            {sessionError && <p role="alert" style={{ color: 'var(--color-red)', marginTop: 'var(--space-md)' }}>{sessionError}</p>}

            {/* Session Stats */}
            {(() => {
                const todayStart = new Date();
                todayStart.setHours(0, 0, 0, 0);
                const todayDbMinutes = (studySessions || [])
                    .filter(s => new Date(s.createdAt) >= todayStart && s.type === 'pomodoro')
                    .reduce((acc, s) => acc + (s.minutes || 0), 0);
                const todayDbSessions = (studySessions || [])
                    .filter(s => new Date(s.createdAt) >= todayStart && s.type === 'pomodoro').length;

                const totalSessionsToday = todayDbSessions;
                const totalMinutesToday = todayDbMinutes;

                return (
                    <div className="dashboard-stats-row" style={{ marginTop: 'var(--space-2xl)' }}>
                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: '#F3EEFE', color: '#6C3CE1' }}><ProductIcon name="target" size={24} /></div>
                            <div>
                                <div className="stat-value">{totalSessionsToday}</div>
                                <div className="stat-label">Sessions Today</div>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: '#ECFDF5', color: '#10B981' }}><ProductIcon name="clock" size={24} /></div>
                            <div>
                                <div className="stat-value">{totalMinutesToday}m</div>
                                <div className="stat-label">Focus Time</div>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: '#FFFBEB', color: '#F59E0B' }}><ProductIcon name="calendar" size={24} /></div>
                            <div>
                                <div className="stat-value">{user.streak || 0}</div>
                                <div className="stat-label">Day Streak</div>
                            </div>
                        </div>
                    </div>
                );
            })()}

            {/* Tips */}
            <div className="dashboard-widget" style={{ marginTop: 'var(--space-lg)' }}>
                <h4><ProductIcon name="lightbulb" size={18} /> Focus Tips</h4>
                <ul style={{ paddingLeft: '20px', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 2 }}>
                    <li>Put your phone in another room or on airplane mode</li>
                    <li>Close unnecessary browser tabs before starting</li>
                    <li>Take a real break — stretch, hydrate, look away from the screen</li>
                    <li>After 4 focus sessions, take a long 15-minute break</li>
                </ul>
            </div>
        </div>
    );
}
