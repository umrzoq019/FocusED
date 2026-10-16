'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { availableFlashcards, cardCourseId, filterFlashcards, flashcardDecks } from '../lib/flashcard-decks.mjs';
import { ProductIcon } from '../components/AppIcons';

const STATUS_COLORS = {
    new: { bg: '#EFF6FF', color: '#3B82F6', label: 'New' },
    notSure: { bg: '#FEF2F2', color: '#EF4444', label: 'Not Sure' },
    good: { bg: '#FFFBEB', color: '#F59E0B', label: 'Good' },
    mastered: { bg: '#ECFDF5', color: '#10B981', label: 'Mastered' },
};

export default function FlashcardsPage() {
    const { user, isAuthenticated, loading } = useAuth();
    const { prepFlashcards, flashcardProgress, courses, userCourses, prepUnits, coursePrepSubjects=[], addStudySession, addPrepFlashcard, ratePrepFlashcard, resetFlashcardProgress, loading: dataLoading } = useData();
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [courseId, setCourseId] = useState('');
    const [unitId, setUnitId] = useState('');
    const decks = useMemo(() => flashcardDecks(courses, user?.role === 'admin' ? courses.map(course => ({ courseId: course.id })) : userCourses, prepUnits, coursePrepSubjects), [courses, userCourses, prepUnits, coursePrepSubjects, user?.role]);
    
    const cards = useMemo(() => {
        const ratings = new Map(flashcardProgress.map(item => [item.flashcardId, item.status]));
        return filterFlashcards(availableFlashcards(prepFlashcards, user, decks), decks, courseId, unitId).map(card => ({ ...card, status: ratings.get(card.id) || 'new' }));
    }, [prepFlashcards, flashcardProgress, user?.id, user?.role, decks, courseId, unitId]);
    const [saving, setSaving] = useState(false);
    const [cardError, setCardError] = useState('');
    const busyRef = useRef(false);

    const [currentIndex, setCurrentIndex] = useState(0);
    const [flipped, setFlipped] = useState(false);
    const [view, setView] = useState('study'); // 'study' | 'deck'
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newFront, setNewFront] = useState('');
    const [newBack, setNewBack] = useState('');

    useEffect(() => { setMounted(true); }, []);
    useEffect(() => {
        setCourseId(''); setUnitId(''); setCurrentIndex(0); setFlipped(false);
    }, [user?.id]);
    useEffect(() => { setCurrentIndex(0); setFlipped(false); }, [courseId, unitId]);
    useEffect(() => {
        if (courseId && courseId !== 'personal' && !decks.courseSubjects.has(courseId)) { setCourseId(''); setUnitId(''); }
    }, [decks, courseId]);
    useEffect(() => {
        if (mounted && !loading && !isAuthenticated) router.push('/login');
    }, [mounted, loading, isAuthenticated, router]);

    if (!mounted || loading || !user) return <div className="spinner-container" style={{ display: 'flex', justifyContent: 'center', margin: '80px' }}><div className="spinner" /></div>;

    const dueCards = cards.filter(c => c.status !== 'mastered');
    const current = dueCards[currentIndex % dueCards.length];
    
    const counts = {
        new: cards.filter(c => c.status === 'new').length,
        notSure: cards.filter(c => c.status === 'notSure').length,
        good: cards.filter(c => c.status === 'good').length,
        mastered: cards.filter(c => c.status === 'mastered').length,
    };

    const rateCard = async (status) => {
        if (!current || busyRef.current) return;
        busyRef.current = true;
        setSaving(true);
        setCardError('');
        try {
            await ratePrepFlashcard(current.id, status);
            setFlipped(false);
            if (status !== 'mastered') setCurrentIndex(i => i + 1);
            await addStudySession({
                type: 'flashcards',
                minutes: 0,
                questionsCount: 1,
                notes: [`Reviewed flashcard: ${current.front.slice(0, 80)}`]
            });
        } catch (error) {
            setCardError(error.message || 'Your flashcard progress could not be saved.');
        } finally {
            busyRef.current = false;
            setSaving(false);
        }
    };

    const addCard = async () => {
        if (!newFront.trim() || !newBack.trim() || busyRef.current) return;
        busyRef.current = true;
        setSaving(true);
        setCardError('');
        try {
            await addPrepFlashcard({ front: newFront.trim(), back: newBack.trim() });
            setNewFront('');
            setNewBack('');
            setShowCreateModal(false);
            setCurrentIndex(0);
        } catch (error) {
            setCardError(error.message || 'Your flashcard could not be created.');
        } finally {
            busyRef.current = false;
            setSaving(false);
        }
    };

    const resetDeck = async () => {
        if (busyRef.current) return;
        busyRef.current = true;
        setSaving(true);
        setCardError('');
        try {
            await resetFlashcardProgress(cards.map(card => card.id));
            setCurrentIndex(0);
            setFlipped(false);
        } catch (error) {
            setCardError(error.message || 'Your deck could not be reset.');
        } finally {
            busyRef.current = false;
            setSaving(false);
        }
    };

    return (
        <div className="container-fluid page-enter">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-md)', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xl)' }}>
                <div>
                    <h1 className="text-gradient" style={{ marginBottom: '4px' }}>Flashcards</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>Review your enrolled courses and personal cards. Your ratings are private.</p>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
                    <button
                        className={`btn ${view === 'study' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setView('study')}
                    >Study</button>
                    <button
                        className={`btn ${view === 'deck' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setView('deck')}
                    >My Deck</button>
                    <button className="btn btn-primary" disabled={saving} onClick={() => setShowCreateModal(true)}>+ New Card</button>
                    {cards.some(card => card.status !== 'new') && <button className="btn btn-secondary" disabled={saving} onClick={resetDeck}>Reset selected deck</button>}
                </div>
            </div>
            {cardError && <p role="alert" style={{ color: 'var(--color-red)', marginBottom: 'var(--space-md)' }}>{cardError}</p>}
            {dataLoading && <p role="status">Loading your deck…</p>}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-md)', marginBottom: 'var(--space-lg)', alignItems: 'end' }}>
                <div className="form-group" style={{ minWidth: 230, flex: 1 }}><label className="form-label" htmlFor="flashcard-course">Course or personal deck</label><select id="flashcard-course" className="form-input" value={courseId} onChange={event => { setCourseId(event.target.value); setUnitId(''); }} disabled={saving}><option value="">All my available decks</option><option value="personal">Personal cards</option>{[...decks.courseSubjects.keys()].map(id => <option key={id} value={id}>{decks.courseById.get(id)?.title || decks.courseById.get(id)?.name || 'Course'}</option>)}</select></div>
                <div className="form-group" style={{ minWidth: 200, flex: 1 }}><label className="form-label" htmlFor="flashcard-unit">Topic</label><select id="flashcard-unit" className="form-input" value={unitId} onChange={event => setUnitId(event.target.value)} disabled={saving || courseId === 'personal'}><option value="">All topics</option>{prepUnits.filter(unit => decks.subjectCourses.has(unit.subjectId) && (!courseId || decks.courseSubjects.get(courseId)?.has(unit.subjectId))).sort((first, second) => Number(first.ord || 0) - Number(second.ord || 0) || first.name.localeCompare(second.name)).map(unit => <option key={unit.id} value={unit.id}>{unit.name}</option>)}</select></div>
                <Link href="/courses" className="btn btn-outline">Manage courses</Link>
            </div>
            {!decks.subjectCourses.size && user.role !== 'admin' && <p style={{ marginBottom: 'var(--space-lg)', color: 'var(--text-secondary)' }}>Enroll in a course to unlock its topic decks. You can create personal cards any time.</p>}

            {/* Progress Bar */}
            <div className="flashcard-progress-bar" style={{ maxWidth: '600px', margin: '0 auto var(--space-xl)' }}>
                {counts.new > 0 && <div className="progress-segment blue" style={{ flex: counts.new }} title={`New: ${counts.new}`} />}
                {counts.notSure > 0 && <div className="progress-segment red" style={{ flex: counts.notSure }} title={`Not Sure: ${counts.notSure}`} />}
                {counts.good > 0 && <div className="progress-segment orange" style={{ flex: counts.good }} title={`Good: ${counts.good}`} />}
                {counts.mastered > 0 && <div className="progress-segment green" style={{ flex: counts.mastered }} title={`Mastered: ${counts.mastered}`} />}
            </div>

            {/* Status Legend */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-lg)', marginBottom: 'var(--space-xl)', flexWrap: 'wrap' }}>
                {Object.entries(STATUS_COLORS).map(([key, val]) => (
                    <span key={key} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem' }}>
                        <span style={{ width: 10, height: 10, borderRadius: '50%', background: val.color }} />
                        {val.label}: {counts[key]}
                    </span>
                ))}
            </div>

            {view === 'study' ? (
                dueCards.length > 0 ? (
                    <>
                        {/* Flashcard */}
                        <div className="flashcard-container" role="button" tabIndex={0} aria-label={flipped ? 'Show question' : 'Reveal answer'} onClick={() => setFlipped(!flipped)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setFlipped(value => !value); } }}>
                            <div className={`flashcard ${flipped ? 'flipped' : ''}`}>
                                <div className="flashcard-face flashcard-front">
                                    <div>
                                        <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: 'var(--space-md)' }}>QUESTION</p>
                                        {current.front}
                                    </div>
                                </div>
                                <div className="flashcard-face flashcard-back">
                                    <div>
                                        <p style={{ fontSize: '0.75rem', marginBottom: 'var(--space-md)', opacity: 0.7 }}>ANSWER</p>
                                        {current.back}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <p style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-tertiary)', marginBottom: 'var(--space-lg)' }}>
                            Click card to flip · Card {(currentIndex % dueCards.length) + 1} of {dueCards.length}
                        </p>

                        {/* Action Buttons */}
                        {flipped && (
                            <div className="flashcard-actions animate-fadeInUp">
                                <button className="fc-action-btn again" disabled={saving} onClick={() => rateCard('notSure')}>
                                    ✕ Not Sure
                                </button>
                                <button className="fc-action-btn hard" disabled={saving} onClick={() => rateCard('good')}>
                                    ≈ Good
                                </button>
                                <button className="fc-action-btn easy" disabled={saving} onClick={() => rateCard('mastered')}>
                                    ✓ Mastered
                                </button>
                            </div>
                        )}
                    </>
                ) : (
                    <div style={{ textAlign: 'center', padding: '60px', background: 'var(--bg-card)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-light)' }}>
                        <p style={{ marginBottom: 'var(--space-md)' }}><ProductIcon name="book" size={40} /></p>
                        <h3>{cards.length ? 'All cards mastered!' : 'No flashcards yet'}</h3>
                        <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-sm)' }}>{cards.length ? 'Create new cards or reset your ratings to review again.' : 'Create a personal card to start reviewing.'}</p>
                        {cards.length > 0 && <button className="btn btn-primary" disabled={saving} style={{ marginTop: 'var(--space-lg)' }} onClick={resetDeck}>
                            Reset selected deck
                        </button>}
                    </div>
                )
            ) : (
                /* Deck View */
                <div className="notes-grid">
                    {cards.map(card => {
                        const st = STATUS_COLORS[card.status] || STATUS_COLORS.new;
                        return (
                            <div key={card.id} className="note-card" onClick={() => { const index = dueCards.findIndex(item => item.id === card.id); if (index >= 0) { setView('study'); setCurrentIndex(index); setFlipped(false); } }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-sm)' }}>
                                    <span className="badge" style={{ background: st.bg, color: st.color }}>{st.label}</span>
                                    <small style={{ color: 'var(--text-secondary)' }}>{card.userId ? 'Personal' : decks.courseById.get(cardCourseId(card, decks))?.title || 'Course'}{card.unitId && decks.unitById.get(card.unitId) ? ' · ' + decks.unitById.get(card.unitId).name : ''}</small>
                                </div>
                                <h4 style={{ fontSize: '0.95rem' }}>{card.front}</h4>
                                <p>{card.back}</p>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Create Card Modal */}
            {showCreateModal && (
                <div className="modal-backdrop" onClick={() => setShowCreateModal(false)}>
                    <div className="modal-content animate-scaleIn" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Create New Flashcard</h3>
                            <button className="btn btn-ghost btn-sm" onClick={() => setShowCreateModal(false)}>✕</button>
                        </div>
                        <div className="form-group" style={{ marginBottom: 'var(--space-md)' }}>
                            <label className="form-label" htmlFor="flashcard-front">Front (Question)</label>
                            <textarea id="flashcard-front" className="form-input" disabled={saving} maxLength={4000} value={newFront} onChange={e => setNewFront(e.target.value)} placeholder="Enter the question..." rows={3} />
                        </div>
                        <div className="form-group" style={{ marginBottom: 'var(--space-lg)' }}>
                            <label className="form-label" htmlFor="flashcard-back">Back (Answer)</label>
                            <textarea id="flashcard-back" className="form-input" disabled={saving} maxLength={4000} value={newBack} onChange={e => setNewBack(e.target.value)} placeholder="Enter the answer..." rows={3} />
                        </div>
                        {cardError && <p role="alert" style={{ color: 'var(--color-red)' }}>{cardError}</p>}
                        <button className="btn btn-primary w-full" disabled={saving || !newFront.trim() || !newBack.trim()} onClick={addCard}>{saving ? 'Saving…' : 'Add Card'}</button>
                    </div>
                </div>
            )}
        </div>
    );
}
