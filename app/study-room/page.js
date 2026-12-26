'use client';
import { ProductIcon } from '../components/AppIcons';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../components/Toast';
import { useRouter } from 'next/navigation';
import { supabase } from '../lib/supabase';
import { DEFAULT_STUDY_MINUTES, STUDY_MINUTE_BOUNDS, studyMinutes, studyTimerKey, restoreStudyTimer } from '../lib/study-timer.mjs';

const MODES = {
    focus: { label: 'Focus', duration: 25 * 60, color: 'var(--brand-primary)' },
    short: { label: 'Short Break', duration: 5 * 60, color: 'var(--color-green)' },
    long: { label: 'Long Break', duration: 15 * 60, color: 'var(--brand-primary-dark, #1f2aa8)' },
};

export default function StudyRoomPage() {
    const { user, isAuthenticated, loading, awardFocusPoints } = useAuth();
    const { studySessions, addStudySession } = useData();
    const toast = useToast();
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [mode, setMode] = useState('focus');
    const [timeLeft, setTimeLeft] = useState(MODES.focus.duration);
    const [minutes, setMinutes] = useState(DEFAULT_STUDY_MINUTES);
    const [durationDraft, setDurationDraft] = useState(DEFAULT_STUDY_MINUTES);
    const [sessionDuration, setSessionDuration] = useState(MODES.focus.duration);
    const [timerActor, setTimerActor] = useState(null);
    const [settingsMessage, setSettingsMessage] = useState('');
    const [storageAvailable, setStorageAvailable] = useState(true);
    const [isRunning, setIsRunning] = useState(false);
    const [savingSession, setSavingSession] = useState(false);
    const [sessionError, setSessionError] = useState('');
    const [roomTitle, setRoomTitle] = useState('');
    const [joinCode, setJoinCode] = useState('');
    const [roomBusy, setRoomBusy] = useState(false);
    const [roomErr, setRoomErr] = useState('');
    const intervalRef = useRef(null);
    const deadlineRef = useRef(0);
    const completedRef = useRef(false);
    const actorRef = useRef(user?.id); actorRef.current = user?.id;

    useEffect(() => { setMounted(true); }, []);
    useEffect(() => {
        clearInterval(intervalRef.current);
        const key = studyTimerKey(user?.id);
        let raw = null;
        if (key) { try { raw = localStorage.getItem(key); setStorageAvailable(true); } catch { setStorageAvailable(false); } }
        const saved = restoreStudyTimer(raw, Date.now());
        setMinutes(saved.minutes); setDurationDraft(saved.minutes); setMode(saved.mode);
        setSessionDuration(saved.total); setTimeLeft(saved.remaining); setIsRunning(saved.running);
        deadlineRef.current = saved.deadline; completedRef.current = saved.remaining === 0;
        setSavingSession(false); setSessionError(''); setSettingsMessage(''); setTimerActor(user?.id || null);
    }, [user?.id]);
    useEffect(() => {
        if (!user?.id || timerActor !== user.id) return;
        try { localStorage.setItem(studyTimerKey(user.id), JSON.stringify({ version: 1, minutes, mode, total: sessionDuration, remaining: isRunning ? sessionDuration : timeLeft, running: isRunning, deadline: isRunning ? deadlineRef.current : 0 })); setStorageAvailable(true); } catch { setStorageAvailable(false); }
    }, [user?.id, timerActor, minutes, mode, sessionDuration, isRunning, isRunning ? 0 : timeLeft]);
    useEffect(() => {
        if (mounted && !loading && !isAuthenticated) router.push('/login');
    }, [mounted, loading, isAuthenticated, router]);

    const tick = useCallback(() => {
        if (timerActor !== user?.id) return;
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
        const owner = user?.id, durationMinutes = sessionDuration / 60;
        const live = () => actorRef.current === owner;
        (async () => {
            try {
                await addStudySession({ type: 'pomodoro', minutes: durationMinutes });
                if (!live()) return;
                toast.success(`${durationMinutes} minutes saved to your study history. Time for a break!`);
                const amount = Math.min(100, Math.max(1, Math.floor(durationMinutes * .6)));
                const points = await awardFocusPoints(amount);
                if (!live()) return;
                if (points.success) toast.fp(amount);
                else toast.info(points.error || 'Session saved. Focus points could not be awarded.');
            } catch (error) {
                if (live()) setSessionError(error.message || 'Your completed session could not be saved. Check your connection.');
            } finally {
                if (live()) setSavingSession(false);
            }
        })();
    }, [mode, sessionDuration, timerActor, user?.id, addStudySession, awardFocusPoints, toast]);

    useEffect(() => {
        if (isRunning) {
            intervalRef.current = setInterval(tick, 1000);
        }
        return () => clearInterval(intervalRef.current);
    }, [isRunning, tick]);

    const switchMode = (newMode) => {
        if (actorRef.current !== user?.id) return;
        if (newMode === mode) return;
        if ((isRunning || timeLeft > 0 && timeLeft < sessionDuration) && !window.confirm('End the current timer and start a new mode? Unfinished time will not be added to your history.')) return;
        setIsRunning(false);
        setMode(newMode);
        setSessionDuration(minutes[newMode] * 60); setTimeLeft(minutes[newMode] * 60);
        completedRef.current = false;
    };

    const toggleTimer = () => {
        if (actorRef.current !== user?.id) return;
        if (isRunning) {
            setTimeLeft(Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000)));
            setIsRunning(false);
            return;
        }
        const duration = timeLeft || minutes[mode] * 60;
        if (!timeLeft) setSessionDuration(duration);
        setTimeLeft(duration);
        deadlineRef.current = Date.now() + duration * 1000;
        completedRef.current = false;
        setSessionError('');
        setIsRunning(true);
    };

    const resetTimer = () => {
        if (actorRef.current !== user?.id) return;
        setIsRunning(false);
        setSessionDuration(minutes[mode] * 60); setTimeLeft(minutes[mode] * 60);
        completedRef.current = false;
    };

    const createPublicRoom = async () => {
        if (!user || roomBusy) return;
        setRoomBusy(true);
        setRoomErr('');
        try {
            const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';
            let code = '';
            if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
                const bytes = new Uint8Array(6);
                globalThis.crypto.getRandomValues(bytes);
                for (const b of bytes) code += alphabet[b % alphabet.length];
            } else {
                for (let i = 0; i < 6; i++) code += alphabet[Math.floor(Math.random() * alphabet.length)];
            }
            const total = (minutes[mode] || DEFAULT_STUDY_MINUTES[mode]) * 60;
            const { data: authData, error: authErr } = await supabase.auth.getUser();
            const hostId = authData?.user?.id;
            if (authErr || !hostId) {
                setRoomErr('Sign in with Google/email (Supabase account) to host a live room.');
                return;
            }
            const { error } = await supabase.from('study_rooms').insert({
                code,
                title: roomTitle.trim() || `${authData.user.user_metadata?.full_name || user.name || 'FocusED'}’s Study Room`,
                host_id: hostId,
                mode,
                minutes,
                total_sec: total,
                remaining_sec: total,
                running: false,
                is_public: true,
            });
            if (error) { setRoomErr(error.message); return; }
            router.push(`/study-room/${code}`);
        } catch (err) {
            setRoomErr(err?.message || 'Could not create study room. Check your connection and try again.');
        } finally {
            setRoomBusy(false);
        }
    };

    const joinRoom = (e) => {
        e.preventDefault();
        const cleaned = joinCode.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
        if (!cleaned) return;
        router.push(`/study-room/${cleaned}`);
    };

    const min = Math.floor(timeLeft / 60);
    const sec = timeLeft % 60;
    const progress = Math.max(0, Math.min(1, 1 - (timeLeft / sessionDuration)));
    const circumference = 2 * Math.PI * 110;
    const dashOffset = circumference * (1 - progress);

    if (!mounted || loading || !user || timerActor !== user.id) return <div className="spinner-container" style={{ display: 'flex', justifyContent: 'center', margin: '80px' }}><div className="spinner" /></div>;

    return (
        <div className="container-fluid page-enter" style={{ maxWidth: '700px', margin: '0 auto' }}>
            <h1 className="text-gradient" style={{ textAlign: 'center', marginBottom: 'var(--space-sm)' }}>
                Study Room
            </h1>
            <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: 'var(--space-2xl)' }}>
                Focus solo with the timer below, or open a shareable room to study with friends.
            </p>

            {/* Public Study Rooms */}
            <div className="dashboard-widget" style={{ marginBottom: 'var(--space-xl)', display: 'grid', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                    <h4 style={{ margin: 0 }}>Optional: Shareable Live Room</h4>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Invite link · synced timer · chat</span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    <input
                        className="form-input"
                        placeholder="Room name (optional)"
                        value={roomTitle}
                        onChange={(e) => setRoomTitle(e.target.value)}
                        style={{ flex: '1 1 180px' }}
                    />
                    <button
                        type="button"
                        className="btn btn-primary"
                        disabled={roomBusy}
                        onClick={createPublicRoom}
                    >
                        {roomBusy ? 'Creating…' : 'Create public room'}
                    </button>
                </div>
                <form onSubmit={joinRoom} style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    <input
                        className="form-input"
                        placeholder="Enter 6-char room code"
                        value={joinCode}
                        onChange={(e) => setJoinCode(e.target.value)}
                        style={{ flex: '1 1 180px' }}
                    />
                    <button type="submit" className="btn btn-outline">Join room</button>
                </form>
                {roomErr && <p role="alert" style={{ color: 'var(--color-red)', margin: 0, fontSize: '0.85rem' }}>{roomErr}</p>}
            </div>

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

            <details style={{ margin: '0 0 var(--space-xl)', border: '1px solid var(--border-light)', borderRadius: 10, padding: 14 }}>
                <summary style={{ cursor: 'pointer', fontWeight: 600 }}>Timer settings · {minutes.focus} / {minutes.short} / {minutes.long} minutes</summary>
                <form style={{ display: 'grid', gap: 12, marginTop: 14 }} onSubmit={event => {
                    event.preventDefault();
                    if (actorRef.current !== user?.id) return;
                    const next = studyMinutes(durationDraft);
                    if (!next) { setSettingsMessage('Enter whole minutes within the ranges shown.'); return; }
                    setMinutes(next);
                    if (!isRunning && timeLeft === sessionDuration) { setSessionDuration(next[mode] * 60); setTimeLeft(next[mode] * 60); }
                    setSettingsMessage('Durations applied. A session already in progress keeps its current duration; Reset starts with the new settings.');
                }}>
                    {Object.entries(MODES).map(([key, value]) => <label key={key} style={{ display: 'grid', gap: 5 }}>{value.label} · {STUDY_MINUTE_BOUNDS[key][0]}–{STUDY_MINUTE_BOUNDS[key][1]} minutes<input className="form-input" type="number" min={STUDY_MINUTE_BOUNDS[key][0]} max={STUDY_MINUTE_BOUNDS[key][1]} step="1" required value={durationDraft[key]} onChange={event => setDurationDraft(previous => ({ ...previous, [key]: event.target.value }))}/></label>)}
                    <button type="submit" className="btn btn-outline" disabled={savingSession}>Save durations</button>
                    {settingsMessage && <p role="status" style={{ color: 'var(--text-secondary)', fontSize: '.85rem' }}>{settingsMessage}</p>}
                    <p style={{ color: 'var(--text-secondary)', fontSize: '.8rem' }}>{storageAvailable ? 'Your timer and settings stay on this browser for this account. Running timers keep counting while you are away. An already finished timer restored after reopening is not added to history again.' : 'Browser storage is unavailable. Your timer and settings are kept for this visit only.'}</p>
                </form>
            </details>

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
                            <div className="stat-icon" style={{ background: 'var(--brand-primary-bg)', color: 'var(--brand-primary)' }}><ProductIcon name="target" size={24} /></div>
                            <div>
                                <div className="stat-value">{totalSessionsToday}</div>
                                <div className="stat-label">Sessions Today</div>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: 'var(--bg-secondary)', color: 'var(--brand-primary)' }}><ProductIcon name="clock" size={24} /></div>
                            <div>
                                <div className="stat-value">{totalMinutesToday}m</div>
                                <div className="stat-label">Focus Time</div>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: 'var(--bg-secondary)', color: 'var(--brand-primary)' }}><ProductIcon name="calendar" size={24} /></div>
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
                    <li>After 4 focus sessions, take a longer break at your chosen duration</li>
                </ul>
            </div>
        </div>
    );
}
