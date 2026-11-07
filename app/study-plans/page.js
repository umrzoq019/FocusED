'use client';
import AICost from '../components/AICost';
import { authFetch } from '../lib/api-client';

import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useRouter } from 'next/navigation';

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const MISSION_TYPES = {
    learning: { label: '📖 Learning', color: '#3B82F6', bg: '#EFF6FF' },
    practice: { label: '📝 Practice', color: '#10B981', bg: '#ECFDF5' },
    mock: { label: '📋 Mock Exam', color: '#8B5CF6', bg: '#F5F3FF' },
    review: { label: '🔄 Review', color: '#F59E0B', bg: '#FFFBEB' },
};

export default function StudyPlansPage() {
    const { user, isAuthenticated, loading, updateUser, refreshUser } = useAuth();
    const { getMyClasses } = useData();
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [missionStore, setMissionStore] = useState({});
    const [filter, setFilter] = useState('all');
    const [isGenerating, setIsGenerating] = useState(false);
    const [savingMission, setSavingMission] = useState(false);
    const [planError, setPlanError] = useState('');

    useEffect(() => { setMounted(true); }, []);
    useEffect(() => {
        if (mounted && !loading && !isAuthenticated) router.push('/login');
    }, [mounted, loading, isAuthenticated, router]);

    // Load AI study plans from the user profile on mount
    useEffect(() => {
        if (user && user.studyPlans) {
            setMissionStore(user.studyPlans);
        }
    }, [user]);

    if (!mounted || loading || !user) return <div className="spinner-container" style={{ display: 'flex', justifyContent: 'center', margin: '80px' }}><div className="spinner" /></div>;

    const generatePlan = async (mode = 'full', newCourses = []) => {
        setIsGenerating(true);
        setPlanError('');
        try {
            const classes = getMyClasses();
            const courseNames = classes.map(c => c.name);
            
            const response = await authFetch('/api/generate-plan', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    courses: courseNames,
                    existingPlan: missionStore,
                    newCourses: newCourses,
                    mode: mode
                })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'The request failed.');
            if (data.plan) {
                setMissionStore(data.plan);
                // The API has already persisted the plan; refresh the profile once.
                await refreshUser();
            }
        } catch (err) {
            setPlanError(err.message || 'Your plan could not be generated. Please try again.');
        } finally {
            setIsGenerating(false);
        }
    };

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const calendarDays = [];
    for (let i = 0; i < firstDay; i++) calendarDays.push(null);
    for (let d = 1; d <= daysInMonth; d++) calendarDays.push(d);

    const getDayName = (d) => SHORT_DAYS[new Date(year, month, d).getDay()];
    
    // Get missions for the currently selected day (e.g., "Mon", "Tue")
    const selectedDayName = SHORT_DAYS[selectedDate.getDay()];
    const dayMissions = missionStore[selectedDayName] || [];
    const filteredMissions = filter === 'all' ? dayMissions : dayMissions.filter(m => m.type === filter);

    const toggleMission = async (missionId) => {
        if (savingMission || isGenerating) return;
        const mission = dayMissions.find(m => m.id === missionId);
        if (!mission) return;

        const isNowCompleted = !mission.completed;
        const updatedDayMissions = dayMissions.map(m => m.id === missionId ? { ...m, completed: isNowCompleted } : m);
        const newStore = { ...missionStore, [selectedDayName]: updatedDayMissions };
        setSavingMission(true);
        setPlanError('');
        try {
            const saved = await updateUser({ studyPlans: newStore });
            if (!saved.success) throw new Error(saved.error || 'Mission progress could not be saved.');
            setMissionStore(newStore);
        } catch (error) {
            setPlanError(error.message || 'Mission progress could not be saved. Please try again.');
        } finally {
            setSavingMission(false);
        }
    };

    const today = new Date();
    const isToday = (d) => d === today.getDate() && month === today.getMonth() && year === today.getFullYear();
    const isSelected = (d) => d === selectedDate.getDate() && month === selectedDate.getMonth() && year === selectedDate.getFullYear();

    return (
        <div className="container-fluid page-enter">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2xl)' }}>
                <div>
                    <h1 className="text-gradient" style={{ marginBottom: '4px' }}>AI Study Planner</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        A weekly study template generated for your classes. Completion is tracked by weekday until you generate a new plan.
                    </p>
                </div>
                <button 
                    className="btn btn-primary" 
                    onClick={() => generatePlan('full')}
                    disabled={isGenerating || savingMission}
                >
                    {isGenerating ? 'Generating...' : '✨ Generate My Plan'}
                </button>
            </div>
            <div style={{marginBottom:16}}><AICost feature="plan" /> <span style={{fontSize:12,color:'var(--text-secondary)'}}>per generated plan</span></div>
            {planError && <p role="alert" style={{ color: 'var(--color-red)', marginBottom: 'var(--space-lg)' }}>{planError}</p>}
            {savingMission && <p role="status" style={{ color: 'var(--text-secondary)' }}>Saving mission progress…</p>}

            <div className="dashboard-grid-2">
                {/* Calendar */}
                <div className="dashboard-widget">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => setCurrentDate(new Date(year, month - 1, 1))}>←</button>
                        <h4 style={{ margin: 0 }}>{MONTH_NAMES[month]} {year}</h4>
                        <button className="btn btn-ghost btn-sm" onClick={() => setCurrentDate(new Date(year, month + 1, 1))}>→</button>
                    </div>

                    {/* Day headers */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px', marginBottom: 'var(--space-sm)' }}>
                        {DAYS_OF_WEEK.map(d => (
                            <div key={d} style={{ textAlign: 'center', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-tertiary)', padding: '4px' }}>{d}</div>
                        ))}
                    </div>

                    {/* Calendar Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}>
                        {calendarDays.map((day, i) => {
                            if (!day) return <div key={`empty-${i}`} />;
                            const dayName = getDayName(day);
                            const hasMissions = missionStore[dayName] && missionStore[dayName].length > 0;
                            return (
                                <button
                                    key={day}
                                    onClick={() => setSelectedDate(new Date(year, month, day))}
                                    style={{
                                        padding: '8px 4px',
                                        borderRadius: 'var(--radius-sm)',
                                        border: isSelected(day) ? '2px solid var(--brand-primary)' : '2px solid transparent',
                                        background: isToday(day) ? 'var(--brand-primary)' : isSelected(day) ? 'var(--brand-primary-bg)' : 'transparent',
                                        color: isToday(day) ? 'white' : 'var(--text-primary)',
                                        cursor: 'pointer',
                                        fontSize: '0.85rem',
                                        fontWeight: isToday(day) ? 700 : 500,
                                        position: 'relative',
                                        textAlign: 'center',
                                    }}
                                >
                                    {day}
                                    {hasMissions && (
                                        <span style={{
                                            position: 'absolute', bottom: '2px', left: '50%', transform: 'translateX(-50%)',
                                            width: '4px', height: '4px', borderRadius: '50%',
                                            background: isToday(day) ? 'rgba(255,255,255,0.7)' : 'var(--color-green)',
                                        }} />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Daily Missions */}
                <div className="dashboard-widget">
                    <h4 style={{ marginBottom: 'var(--space-md)' }}>
                        📋 {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                    </h4>

                    {/* Filter */}
                    <div style={{ display: 'flex', gap: '6px', marginBottom: 'var(--space-lg)', flexWrap: 'wrap' }}>
                        <button className={`session-type-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')} style={filter === 'all' ? { background: 'var(--brand-primary)', borderColor: 'var(--brand-primary)', padding: '6px 16px', fontSize: '0.75rem', color: 'white' } : { padding: '6px 16px', fontSize: '0.75rem' }}>All</button>
                        {Object.entries(MISSION_TYPES).map(([key, val]) => (
                            <button key={key} className={`session-type-btn ${filter === key ? 'active' : ''}`} onClick={() => setFilter(key)} style={filter === key ? { background: val.color, borderColor: val.color, padding: '6px 16px', fontSize: '0.75rem', color: 'white' } : { padding: '6px 16px', fontSize: '0.75rem' }}>
                                {val.label}
                            </button>
                        ))}
                    </div>

                    {/* Mission List */}
                    <div className="missions-list">
                        {!Object.keys(missionStore).length ? (
                            <div style={{ textAlign: 'center', padding: 'var(--space-xl)', color: 'var(--text-secondary)' }}>
                                <h3>No Plan Generated Yet</h3>
                                <p style={{ marginTop: 'var(--space-sm)' }}>Click the Generate button above to let AI build your weekly schedule based on your classes.</p>
                            </div>
                        ) : filteredMissions.length > 0 ? filteredMissions.map(mission => {
                            const type = MISSION_TYPES[mission.type] || MISSION_TYPES.learning;
                            return (
                                <div
                                    key={mission.id}
                                    className={`mission-item ${mission.completed ? 'completed' : ''}`}
                                    onClick={() => toggleMission(mission.id)}
                                >
                                    <div className="mission-check">{mission.completed ? '✓' : ''}</div>
                                    <span className="mission-text" style={{ textDecoration: mission.completed ? 'line-through' : 'none' }}>
                                        {mission.text}
                                    </span>
                                    <span className="mission-tag" style={{ background: type.bg, color: type.color }}>{type.label}</span>
                                </div>
                            );
                        }) : (
                            <p style={{ textAlign: 'center', padding: 'var(--space-xl)', color: 'var(--text-tertiary)' }}>
                                🌴 No missions for this day. Take a break!
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
