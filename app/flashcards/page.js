'use client';
import { useState, useEffect, useMemo, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { availableFlashcards, filterFlashcards, flashcardDecks, flashcardLibrary } from '../lib/flashcard-decks.mjs';
import { flashcardWorkspace } from '../locales/flashcard-workspace.mjs';
import { ProductIcon } from '../components/AppIcons';
import StudyMath from '../components/StudyMath';
import { focusCourses, focusHasCourses } from '../lib/workspace-focus.mjs';
import { useWorkspaceFocus } from '../lib/use-workspace-focus';
import WorkspaceFocusSelect from '../components/WorkspaceFocusSelect';
import {
    FSRS_RATINGS,
    fsrsStorageKey,
    readFsrsStateMap,
    scheduleCardReview,
    previewIntervals,
    isCardDue,
} from '../lib/fsrs-scheduler.mjs';
import styles from './flashcards.module.css';

const FSRS_TO_LEGACY_STATUS = {
    again: 'notSure',
    hard: 'notSure',
    good: 'good',
    easy: 'mastered',
};

const FSRS_CLASS = {
    again: 'notSure',
    hard: 'notSure',
    good: 'good',
    easy: 'mastered',
};

function loadFsrsMap(userId) {
    try {
        return readFsrsStateMap(window.localStorage.getItem(fsrsStorageKey(userId)));
    } catch {
        return {};
    }
}

function saveFsrsMap(userId, map) {
    try {
        window.localStorage.setItem(fsrsStorageKey(userId), JSON.stringify(map));
    } catch {
        // Blocked or full storage stays usable in memory for this session.
    }
}

export default function FlashcardsPage() {
    const { user, isAuthenticated, loading } = useAuth();
    const { language } = useLanguage();
    const copy = flashcardWorkspace[language] || flashcardWorkspace.en;
    const { prepFlashcards, flashcardProgress, courses, userCourses, prepUnits, prepSubjects = [], coursePrepSubjects = [], addStudySession, addPrepFlashcard, ratePrepFlashcard, resetFlashcardProgress, loading: dataLoading } = useData();
    const router = useRouter();
    const { focus, ready: focusReady, selectFocus } = useWorkspaceFocus(user?.id);
    const [courseId, setCourseId] = useState(''), [unitId, setUnitId] = useState(''), [search, setSearch] = useState('');
    const [currentIndex, setCurrentIndex] = useState(0), [flipped, setFlipped] = useState(false), [view, setView] = useState('study');
    const [saving, setSaving] = useState(false), [error, setError] = useState(''), [showCreate, setShowCreate] = useState(false);
    const [front, setFront] = useState(''), [back, setBack] = useState('');
    const [fsrsMap, setFsrsMap] = useState({});
    const [lastUndo, setLastUndo] = useState(null);
    const busyRef = useRef(false), actorRef = useRef(user?.id), modalRef = useRef(null), cardRef = useRef(null);
    actorRef.current = user?.id;
    const decks = useMemo(() => flashcardDecks(focusReady ? focusCourses(focus.id, courses, prepSubjects, coursePrepSubjects) : [], userCourses.filter(row => row.userId === user?.id), prepUnits, coursePrepSubjects), [courses, userCourses, prepUnits, prepSubjects, coursePrepSubjects, user?.id, focus.id, focusReady]);
    const available = useMemo(() => availableFlashcards(prepFlashcards, user, decks), [prepFlashcards, decks, user?.id, user?.role]);
    const library = useMemo(() => flashcardLibrary(available, decks, flashcardProgress), [available, decks, flashcardProgress]);
    const selectedCourse = library.find(row => row.courseId === courseId);
    const selectedTopic = selectedCourse?.topics.find(row => row.id === unitId);
    const personalCards = available.filter(card => card.userId === user?.id);
    const activeDeck = courseId === 'personal' || Boolean(selectedTopic);
    const cards = useMemo(() => {
        if (!activeDeck) return [];
        const ratings = new Map(flashcardProgress.map(row => [row.flashcardId, row.status]));
        return filterFlashcards(available, decks, courseId, unitId).map(card => ({ ...card, status: ratings.get(card.id) || 'new' }));
    }, [available, decks, courseId, unitId, activeDeck, flashcardProgress]);
    const due = cards.filter(card => card.status !== 'mastered' || (fsrsMap[card.id] && isCardDue(fsrsMap[card.id])));
    const fsrsDueCount = cards.filter(card => fsrsMap[card.id] ? isCardDue(fsrsMap[card.id]) : card.status !== 'mastered').length;
    const current = due.length ? due[currentIndex % due.length] : null;
    const intervalHints = useMemo(() => (current ? previewIntervals(fsrsMap[current.id] || null) : {}), [current, fsrsMap]);
    const courseTitle = courseId === 'personal' ? copy.personal : selectedCourse?.course?.title || selectedCourse?.course?.name || '';
    const topicTitle = selectedTopic?.name || copy.general;

    useEffect(() => { if (!loading && !isAuthenticated) router.push('/login'); }, [loading, isAuthenticated, router]);
    useEffect(() => {
        setCourseId(''); setUnitId(''); setError(''); setShowCreate(false); setFront(''); setBack('');
        setLastUndo(null); setFsrsMap(user?.id ? loadFsrsMap(user.id) : {});
        busyRef.current = false; setSaving(false);
    }, [user?.id]);
    useEffect(() => { setCurrentIndex(0); setFlipped(false); setView('study'); }, [courseId, unitId]);
    useEffect(() => {
        if (dataLoading) return;
        if (courseId && courseId !== 'personal' && !decks.courseSubjects.has(courseId)) { setCourseId(''); setUnitId(''); }
        else if (unitId && !selectedTopic) setUnitId('');
    }, [courseId, unitId, decks, dataLoading, selectedTopic]);
    useEffect(() => {
        if (!showCreate) return;
        const previouslyFocused = document.activeElement;
        modalRef.current?.querySelector('textarea')?.focus();
        return () => previouslyFocused?.focus?.();
    }, [showCreate]);

    const selectCourse = id => { setCourseId(id); setUnitId(''); setError(''); };
    const perform = async action => {
        if (busyRef.current) return;
        const actor = user.id; busyRef.current = true; setSaving(true); setError('');
        try { await action(actor); }
        catch (failure) { if (actorRef.current === actor) setError(failure.message || copy.savedError); }
        finally { if (actorRef.current === actor) { busyRef.current = false; setSaving(false); } }
    };
    const rate = ratingKey => {
        if (!current) return;
        const card = current;
        const legacyStatus = FSRS_TO_LEGACY_STATUS[ratingKey] || 'good';
        const prevEntry = fsrsMap[card.id] || null;
        const prevStatus = card.status;
        perform(async actor => {
            const scheduled = scheduleCardReview(prevEntry, ratingKey);
            const nextMap = { ...fsrsMap, [card.id]: scheduled.card };
            await ratePrepFlashcard(card.id, legacyStatus);
            if (actorRef.current !== actor) return;
            setFsrsMap(nextMap);
            saveFsrsMap(actor, nextMap);
            setLastUndo({ cardId: card.id, prevEntry, prevStatus, ratingKey, intervalDays: scheduled.intervalDays });
            setFlipped(false);
            if (legacyStatus !== 'mastered') setCurrentIndex(index => index + 1);
            cardRef.current?.focus();
            await addStudySession({ type: 'flashcards', minutes: 0, questionsCount: 1, notes: ['Reviewed flashcard: ' + card.front.slice(0, 80)] });
        });
    };
    const undoLast = () => {
        if (!lastUndo) return;
        const snapshot = lastUndo;
        perform(async actor => {
            const nextMap = { ...fsrsMap };
            if (snapshot.prevEntry) nextMap[snapshot.cardId] = snapshot.prevEntry;
            else delete nextMap[snapshot.cardId];
            if (snapshot.prevStatus && snapshot.prevStatus !== 'new') {
                await ratePrepFlashcard(snapshot.cardId, snapshot.prevStatus);
            }
            if (actorRef.current !== actor) return;
            setFsrsMap(nextMap);
            saveFsrsMap(actor, nextMap);
            setLastUndo(null);
            setFlipped(false);
        });
    };
    const reset = () => {
        if (!window.confirm(copy.resetConfirm)) return;
        perform(async actor => {
            await resetFlashcardProgress(cards.map(card => card.id));
            if (actorRef.current !== actor) return;
            const nextMap = { ...fsrsMap };
            for (const card of cards) delete nextMap[card.id];
            setFsrsMap(nextMap);
            saveFsrsMap(actor, nextMap);
            setLastUndo(null);
            setCurrentIndex(0);
            setFlipped(false);
        });
    };
    const create = event => {
        event.preventDefault(); if (!front.trim() || !back.trim()) return;
        perform(async actor => { await addPrepFlashcard({ front: front.trim(), back: back.trim() }); if (actorRef.current === actor) { setFront(''); setBack(''); setShowCreate(false); selectCourse('personal'); } });
    };
    const modalKey = event => {
        if (event.key === 'Escape' && !saving) { setShowCreate(false); return; }
        if (event.key !== 'Tab') return;
        const targets = [...modalRef.current.querySelectorAll('button:not(:disabled),textarea:not(:disabled)')];
        const first = targets[0], last = targets.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    if (loading || !user) return <div className={styles.empty} role="status">{copy.loading}</div>;
    const counts = Object.fromEntries(['new', 'notSure', 'good', 'mastered'].map(status => [status, cards.filter(card => card.status === status).length]));
    const statusText = status => status === 'notSure' ? copy.again : copy[status];
    const filtered = library.filter(row => String(row.course?.title || row.course?.name || '').toLocaleLowerCase().includes(search.toLocaleLowerCase()));
    const fsrsLabel = key => {
        if (key === 'again') return copy.again;
        if (key === 'good') return copy.good;
        if (key === 'easy') return copy.mastered;
        return 'Hard';
    };
    return <div className={styles.page}>
        <WorkspaceFocusSelect focus={focus} selectFocus={selectFocus} language={language} id="flashcard-workspace-focus"/>
        <header className={styles.header}><div><span className={styles.eyebrow}>{copy.library}</span><h1>{copy.title}</h1><p>{copy.intro}</p></div><div className={styles.actions}><Link href="/courses" className="btn btn-secondary">{copy.manage}</Link><button className="btn btn-primary" disabled={saving} onClick={() => setShowCreate(true)}>{copy.newCard}</button></div></header>
        {error && <p className={styles.error} role="alert">{error}</p>}
        {(dataLoading || !focusReady) && <p role="status">{copy.loading}</p>}
        {!focusHasCourses(focus.id) && <p className={styles.notice}>Choose a qualification above for enrolled-course flashcards. <Link href={focus.href}>Open {focus.label}</Link></p>}
        {courseId && <nav className={styles.breadcrumb} aria-label={copy.library}><button onClick={() => selectCourse('')} disabled={saving}>{copy.backLibrary}</button><span aria-hidden="true">/</span>{unitId ? <><button onClick={() => setUnitId('')} disabled={saving}>{courseTitle}</button><span aria-hidden="true">/</span><span aria-current="page">{topicTitle}</span></> : <span aria-current="page">{courseTitle}</span>}</nav>}
        {!courseId ? <>
            <div className={styles.sectionHeading}><h2>{copy.courses}</h2><label className={styles.search}><span className={styles.hidden}>{copy.search}</span><input type="search" className="form-input" placeholder={copy.search} value={search} onChange={event => setSearch(event.target.value)} /></label></div>
            {!dataLoading && !library.length && <div className={styles.empty}><ProductIcon name="book" size={28}/><p>{copy.noEnrollment}</p><Link className="btn btn-primary" href="/courses?tab=catalog">{copy.enroll}</Link></div>}
            <div className={styles.library}>{filtered.map(deck => <button key={deck.courseId} className={styles.deck} onClick={() => selectCourse(deck.courseId)}><ProductIcon name="book" size={23}/><strong>{deck.course?.title || deck.course?.name}</strong><span>{deck.topics.length} {copy.topics.toLowerCase()} · {deck.count} {copy.cards}</span><small>{deck.due} {copy.due}</small><span className={styles.open}>{copy.open} <span aria-hidden="true">→</span></span></button>)}</div>
            {library.length > 0 && !filtered.length && <p className={styles.empty}>{copy.noMatch}</p>}
            <section className={styles.personal}><div><h2>{copy.personal}</h2><p>{copy.personalHint}</p><small>{personalCards.length} {copy.cards} · {copy.private}</small></div><button className="btn btn-secondary" onClick={() => selectCourse('personal')}>{copy.open} →</button></section>
        </> : !activeDeck ? <section>
            <div className={styles.sectionHeading}><div><h2>{courseTitle}</h2><p>{copy.chooseTopic}</p><small>{copy.courseHint}</small></div></div>
            {selectedCourse?.count === 0 && <p className={styles.notice}>{copy.emptyCourse}</p>}
            <ol className={styles.topics}>{selectedCourse?.topics.map((topic, index) => <li key={topic.id}><button className={styles.topic} onClick={() => setUnitId(topic.id)}><span className={styles.number}>{String(index + 1).padStart(2, '0')}</span><span className={styles.topicName}><strong>{topic.name || copy.general}</strong><small>{prepSubjects.find(subject => subject.id === topic.subjectId)?.name}</small></span><span className={styles.topicCount}>{topic.count} {copy.cards}<small>{topic.due} {copy.due}</small></span><span aria-hidden="true">→</span></button></li>)}</ol>
        </section> : <section aria-labelledby="selected-deck-heading">
            <div className={styles.sectionHeading}><div><h2 id="selected-deck-heading">{courseId === 'personal' ? copy.personal : topicTitle}</h2><p>{courseTitle} · {cards.length} {copy.cards} · {fsrsDueCount} FSRS {copy.due}</p></div><div className={styles.actions}><div className={styles.viewSwitch} role="group" aria-label={copy.title}><button aria-pressed={view === 'study'} onClick={() => setView('study')}>{copy.study}</button><button aria-pressed={view === 'browse'} onClick={() => setView('browse')}>{copy.browse}</button></div>{lastUndo && <button className="btn btn-ghost" disabled={saving} onClick={undoLast}>Undo</button>}{cards.some(card => card.status !== 'new') && <button className="btn btn-ghost" disabled={saving} onClick={reset}>{copy.reset}</button>}</div></div>
            {cards.length > 0 && <div className={styles.statuses}>{Object.entries(counts).map(([status, count]) => <span key={status} className={styles[status]}><i aria-hidden="true"/>{statusText(status)} <strong>{count}</strong></span>)}</div>}
            {view === 'browse' ? <div className={styles.cardList}>{cards.map((card, index) => <article key={card.id}><div className={styles.row}><small>{copy.cardNumber} {index + 1}</small><span>{statusText(card.status)}</span></div><p><StudyMath text={card.front}/></p><details><summary>{copy.reveal}</summary><div><StudyMath text={card.back}/></div></details>{card.status !== 'mastered' && <button className="btn btn-secondary" onClick={() => { setCurrentIndex(due.findIndex(item => item.id === card.id)); setView('study'); setFlipped(false); }}>{copy.studyCard}</button>}</article>)}</div> : current ? <div className={styles.study}>
                <p className={styles.cardPosition}>{copy.cardNumber} {currentIndex % due.length + 1} / {due.length} · {copy.due}</p>
                <button ref={cardRef} className={styles.recallCard} disabled={saving} onClick={() => setFlipped(value => !value)} aria-label={flipped ? copy.hide : copy.reveal} aria-pressed={flipped} aria-describedby="flashcard-flip-hint"><span className={styles.cardLabel}>{flipped ? copy.answer : copy.question}</span><span className={styles.cardText}><StudyMath text={flipped ? current.back : current.front}/></span><span className={styles.reveal}>{flipped ? copy.hide : copy.reveal} ↻</span></button>
                <p id="flashcard-flip-hint" className={styles.flipHint}>{copy.flipHint}</p>
                {flipped && <div className={styles.ratingActions}>{FSRS_RATINGS.map(item => <button key={item.key} className={styles[FSRS_CLASS[item.key]]} disabled={saving} onClick={() => rate(item.key)}><span>{fsrsLabel(item.key)}</span>{intervalHints[item.key] && <small> · {intervalHints[item.key]}</small>}</button>)}</div>}
                <div className={styles.navigation}><button className="btn btn-secondary" disabled={saving || due.length < 2} onClick={() => { setCurrentIndex(index => (index + due.length - 1) % due.length); setFlipped(false); }}>{copy.previous}</button><button className="btn btn-secondary" disabled={saving || due.length < 2} onClick={() => { setCurrentIndex(index => index + 1); setFlipped(false); }}>{copy.next}</button></div>
            </div> : <div className={styles.empty}><ProductIcon name="book" size={30}/><h3>{cards.length ? copy.allMastered : copy.emptyTopic}</h3>{cards.length > 0 ? <button className="btn btn-primary" disabled={saving} onClick={reset}>{copy.reset}</button> : courseId === 'personal' ? <button className="btn btn-primary" onClick={() => setShowCreate(true)}>{copy.newCard}</button> : <button className="btn btn-secondary" onClick={() => setUnitId('')}>{copy.backTopics}</button>}</div>}
        </section>}
        {showCreate && <div className="modal-backdrop" onClick={() => { if (!saving) setShowCreate(false); }}><form ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="flashcard-create-title" className={'modal-content ' + styles.modal} onSubmit={create} onClick={event => event.stopPropagation()} onKeyDown={modalKey}><h2 id="flashcard-create-title">{copy.createTitle}</h2><p>{copy.private}</p><label htmlFor="flashcard-front">{copy.front}<textarea id="flashcard-front" className="form-input" rows={4} maxLength={4000} disabled={saving} value={front} onChange={event => setFront(event.target.value)} required/></label><label htmlFor="flashcard-back">{copy.back}<textarea id="flashcard-back" className="form-input" rows={4} maxLength={4000} disabled={saving} value={back} onChange={event => setBack(event.target.value)} required/></label>{error && <p className={styles.error} role="alert">{error}</p>}<div className={styles.actions}><button type="button" className="btn btn-secondary" disabled={saving} onClick={() => setShowCreate(false)}>{copy.cancel}</button><button className="btn btn-primary" disabled={saving || !front.trim() || !back.trim()}>{saving ? copy.saving : copy.save}</button></div></form></div>}
    </div>;
}
