'use client';

import Link from 'next/link';
import PracticeReportButton from '../report/PracticeReportButton';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import useExamRoom from '../../lib/useExamRoom';
import { inlineAnswerParts } from '../../lib/ielts-exam-layout.mjs';
import { recordPracticeRecall } from '../../lib/practice-recall.mjs';
import { FULL_IELTS_LISTENING as exam } from '../../../content/ielts-listening-full.mjs';
import { createFullListeningAttempt, endFullListeningAudio, finishFullListeningChecking, fullListeningCanAnswer, fullListeningClock, fullListeningResult, fullListeningRevision, fullListeningStorageKey, interruptFullListeningAttempt, restoreFullListeningAttempt, saveFullListeningAttempt, startFullListeningAttempt, tickFullListeningAttempt, updateFullListeningAnswer } from '../../lib/full-listening.mjs';
import styles from './full-listening.module.css';

function CentrePlan({ plan }) {
    return <figure className={styles.plan}><figcaption>{plan.title}</figcaption><svg viewBox="0 0 520 330" role="img" aria-label="Repair centre plan. Six areas sit either side of a central north–south walkway; their positions are listed in the table."><title>{plan.title}</title><rect x="25" y="18" width="470" height="295" rx="8" fill="none" stroke="currentColor" strokeWidth="2"/><path d="M260 28V298" stroke="currentColor" strokeWidth="22" opacity=".13"/><text x="260" y="20" textAnchor="middle" fontSize="12">North ↑</text><text x="260" y="325" textAnchor="middle" fontSize="12">Entrance · south</text>{plan.positions.map(place => <g key={place.letter}><rect x={place.x - 44} y={place.y - 30} width="88" height="60" rx="5" fill="var(--bg-secondary)" stroke="currentColor"/><text x={place.x} y={place.y + 7} textAnchor="middle" fontSize="24" fontWeight="700">{place.letter}</text></g>)}</svg><details><summary>Read plan positions</summary><table><caption>Positions on the repair-centre plan</caption><thead><tr><th scope="col">Area</th><th scope="col">Position</th></tr></thead><tbody>{plan.positions.map(place => <tr key={place.letter}><th scope="row">{place.letter}</th><td>{place.label}</td></tr>)}</tbody></table></details></figure>;
}

export default function FullListeningMock() {
    const { user, loading } = useAuth();
    const actor = loading ? null : user?.id || 'guest';
    return <ListeningSession key={actor || 'opening'} actor={actor}/>;
}

function ListeningSession({ actor }) {
    const [attempt, setAttempt] = useState(() => createFullListeningAttempt());
    const [ready, setReady] = useState(false), [audioReady, setAudioReady] = useState(false);
    const [now, setNow] = useState(0), [elapsed, setElapsed] = useState(0), [generation, setGeneration] = useState(0);
    const [audioError, setAudioError] = useState(''), [notice, setNotice] = useState(''), [storageFailed, setStorageFailed] = useState(false);
    const [focusMode, setFocusMode] = useState(false), [directions, setDirections] = useState(false), [textScale, setTextScale] = useState('1');
    const [confirm, setConfirm] = useState(''), [volume, setVolume] = useState(1), [buffering, setBuffering] = useState(false), [hideClock, setHideClock] = useState(false);
    const [selectedQuestion, setSelectedQuestion] = useState(exam.parts[0].questions[0].id);
    const audio = useRef(null), current = useRef(attempt), mounted = useRef(true), room = useRef(null), scrollArea = useRef(null), pane = useRef(null), headings = useRef({}), pendingFocus = useRef(false), confirmHeading = useRef(null), resultsHeading = useRef(null);
    useExamRoom(focusMode, 'ielts');
    const storageKey = fullListeningStorageKey(actor, exam.slug);
    const revision = useMemo(() => fullListeningRevision(exam), []);
    const part = exam.parts[attempt.part];
    const active = attempt.mode === 'exam' && ['starting', 'playing', 'checking'].includes(attempt.phase);
    const review = ['finished', 'study-review'].includes(attempt.phase);
    const writable = fullListeningCanAnswer(attempt, now || Date.now());
    const results = useMemo(() => fullListeningResult(exam, attempt.answers), [attempt.answers]);
    const left = attempt.deadline ? Math.max(0, Math.ceil((attempt.deadline - now) / 1000)) : Math.ceil(exam.audioDurationSeconds) + exam.checkSeconds;
    const audioPart = Math.max(0, exam.partAudioStarts.findLastIndex(start => elapsed >= start));
    const commit = change => { const next = typeof change === 'function' ? change(current.current) : change; current.current = next; setAttempt(next); };

    useEffect(() => {
        if (!storageKey) return;
        let restored;
        try { const raw = sessionStorage.getItem(storageKey); restored = restoreFullListeningAttempt(raw, exam); if (raw && !restored) sessionStorage.removeItem(storageKey); }
        catch { setStorageFailed(true); }
        if (restored) { commit(restored); setSelectedQuestion(exam.parts[restored.part].questions[0].id); setNotice(restored.phase === 'interrupted' ? restored.interruption : 'Recovered your responses in this tab. Any original checking deadline still applies.'); setFocusMode(['checking', 'finished'].includes(restored.phase)); }
        setNow(Date.now()); setReady(true);
    }, [storageKey]);
    useEffect(() => {
        if (!ready || !storageKey) return;
        try { sessionStorage.setItem(storageKey, saveFullListeningAttempt(exam, attempt, Date.now(), revision)); }
        catch { setStorageFailed(true); }
    }, [attempt, ready, storageKey, revision]);
    useEffect(() => {
        if (!ready || !storageKey) return;
        const flush = () => { try { sessionStorage.setItem(storageKey, saveFullListeningAttempt(exam, current.current, Date.now(), revision)); } catch { /* The visible storage notice is set on the normal save path. */ } };
        window.addEventListener('pagehide', flush); return () => window.removeEventListener('pagehide', flush);
    }, [ready, storageKey, revision]);
    useEffect(() => {
        const player = audio.current;
        mounted.current = true;
        // React clears refs before passive unmount cleanup. Retain the exact
        // media element so leaving or changing actors never leaves it playing.
        return () => { mounted.current = false; player?.pause(); };
    }, [generation]);
    useEffect(() => {
        if (!['playing', 'checking'].includes(attempt.phase)) return;
        const tick = () => { if (!mounted.current) return; const time = Date.now(); setNow(time); const next = tickFullListeningAttempt(current.current, time); if (next !== current.current) { commit(next); audio.current?.pause(); } };
        tick(); const interval = window.setInterval(tick, 250);
        window.addEventListener('focus', tick); document.addEventListener('visibilitychange', tick);
        return () => { window.clearInterval(interval); window.removeEventListener('focus', tick); document.removeEventListener('visibilitychange', tick); };
    }, [attempt.phase]);
    useEffect(() => { if (audio.current) audio.current.volume = volume; }, [volume, generation]);
    useEffect(() => {
        if (!focusMode) return;
        const previous = document.body.style.overflow; document.body.style.overflow = 'hidden';
        const keydown = event => {
            if (event.key === 'Escape' && !document.fullscreenElement) { event.preventDefault(); if (confirm) setConfirm(''); else setFocusMode(false); }
            if (event.key !== 'Tab' || !room.current) return;
            const nodes = [...room.current.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),summary')].filter(node => node.getClientRects().length);
            const first = nodes[0], last = nodes.at(-1); if (!first) return;
            if (!room.current.contains(document.activeElement)) { event.preventDefault(); first.focus(); }
            else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        };
        document.addEventListener('keydown', keydown);
        return () => { document.body.style.overflow = previous; document.removeEventListener('keydown', keydown); };
    }, [focusMode, confirm]);
    useEffect(() => {
        if (!pendingFocus.current) return; pendingFocus.current = false;
        const target = headings.current[selectedQuestion]; if (!target || !pane.current) return;
        target.focus({ preventScroll: true });
        const scroller = pane.current.scrollHeight > pane.current.clientHeight + 1 && getComputedStyle(pane.current).overflowY !== 'visible' ? pane.current : scrollArea.current;
        if (scroller) scroller.scrollTop += target.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 18;
        if (!focusMode) room.current?.scrollIntoView({ block: 'start', behavior: 'auto' });
    }, [selectedQuestion, attempt.part, focusMode]);
    useEffect(() => { if (confirm) confirmHeading.current?.focus(); }, [confirm]);
    useEffect(() => { if (review) { if (scrollArea.current) scrollArea.current.scrollTop = 0; resultsHeading.current?.focus({ preventScroll: true }); } }, [review]);
    useEffect(() => {
        if (!review) return;
        const misses = new Set(results.items.filter(item => item.answered && !item.correct).map(item => item.id));
        try {
            recordPracticeRecall(localStorage, actor, exam.parts.flatMap((part, index) => part.questions
                .filter(question => misses.has(question.id)).map(question => ({
                    kind: 'listening', questionId: question.id, domain: 'Part ' + (index + 1),
                    question: question.prompt, answer: attempt.answers[question.id],
                    solution: [question.answers[0], question.explanation || question.evidence].filter(Boolean).join('\n\n'),
                }))), attempt.startedAt || Date.now());
        } catch { /* storage unavailable */ }
    }, [review, actor, attempt.startedAt, results]);

    const interrupt = message => {
        if (!mounted.current) return;
        const next = interruptFullListeningAttempt(current.current, message); if (next === current.current) return;
        commit(next); setBuffering(false); audio.current?.pause();
    };
    const start = async () => {
        const player = audio.current, token = generation;
        if (!ready || !audioReady || !player || current.current.phase !== 'ready') return;
        setAudioError(''); setNotice(''); setHideClock(false); setFocusMode(true); commit(value => ({ ...value, phase: 'starting' }));
        try {
            const duration = player.duration;
            if (!Number.isFinite(duration) || Math.abs(duration - exam.audioDurationSeconds) > 2) throw new Error('The complete recording could not be verified.');
            player.playbackRate = 1; if (player.currentTime > .05) player.currentTime = 0;
            await player.play();
            if (!mounted.current || token !== generation || audio.current !== player || current.current.phase !== 'starting') { player.pause(); return; }
            const time = Date.now(); commit(value => startFullListeningAttempt(value, duration, time)); setNow(time);
        } catch { if (mounted.current && audio.current === player && current.current.phase === 'starting') { commit(value => ({ ...value, phase: 'ready' })); player.pause(); setAudioError('The complete audio could not start. Check sound and your connection, then retry. The exam clock has not started.'); } }
    };
    const restart = mode => {
        commit(createFullListeningAttempt(mode)); audio.current?.pause(); setGeneration(value => value + 1); setAudioReady(false); setElapsed(0); setConfirm(''); setNotice(''); setAudioError(''); setSelectedQuestion(exam.parts[0].questions[0].id); setFocusMode(false); setNow(Date.now());
        try { if (storageKey) sessionStorage.removeItem(storageKey); } catch { setStorageFailed(true); }
    };
    const move = (partIndex, id = exam.parts[partIndex].questions[0].id) => { pendingFocus.current = true; setSelectedQuestion(id); commit(value => ({ ...value, part: partIndex })); };
    const changeAnswer = (question, value) => commit(previous => updateFullListeningAnswer(previous, question.id, value, exam));
    const toggleFlag = id => { if (!fullListeningCanAnswer(current.current)) return; commit(value => ({ ...value, flags: { ...value.flags, [id]: !value.flags[id] } })); };
    const fullscreen = async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else if (room.current?.requestFullscreen) await room.current.requestFullscreen(); else setNotice('Browser fullscreen is unavailable. Focus view remains usable.'); } catch { setNotice('Browser fullscreen is unavailable. Focus view remains usable.'); } };
    const selectStudy = () => { setFocusMode(true); const wasFinished = review; commit(value => ({ ...createFullListeningAttempt('study'), phase: wasFinished ? 'study-review' : 'study', answers: value.answers, notes: value.notes, flags: value.flags, part: value.part })); audio.current?.pause(); setGeneration(value => value + 1); setAudioReady(false); setAudioError(''); setNotice(wasFinished ? 'Study replay keeps your answers and feedback.' : 'Study mode keeps your responses and permits replay. This is not a completed once-only exam attempt.'); };

    return <div ref={room} className={styles.room} style={{ '--listening-scale': textScale }} data-full-listening-phase={attempt.phase} data-listening-mode={attempt.mode} data-ielts-exam="listening" data-focus-mode={focusMode} role={focusMode ? 'dialog' : undefined} aria-modal={focusMode || undefined} aria-labelledby="full-listening-title" lang="en">
        <header className={styles.toolbar}><div className={styles.identity}><strong>FocusED</strong><div><h1 id="full-listening-title">IELTS Listening</h1><span className={styles.scopeTag}>Full practice 1 · {attempt.mode === 'study' ? 'Study and replay' : 'Once-only practice'}</span></div></div><div className={styles.timer} data-urgent={left <= 120}>{active && attempt.phase !== 'starting' ? <><strong role="timer" aria-label="Time remaining">{hideClock && left > 120 ? 'Timer running' : fullListeningClock(left)}</strong><button type="button" className={styles.hideTime} aria-pressed={hideClock} onClick={() => setHideClock(value => !value)}>{hideClock ? 'Show' : 'Hide'} time</button></> : <span>{review ? 'Answer review' : '40 questions'}</span>}</div><div className={styles.tools}><button type="button" onClick={() => setDirections(value => !value)} aria-expanded={directions} aria-controls="full-listening-directions">Instructions</button><details className={styles.settings}><summary>Settings</summary><div><label>Text size<select aria-label="Listening text size" value={textScale} onChange={event => setTextScale(event.target.value)}><option value="1">Standard</option><option value="1.15">Large</option><option value="1.3">Larger</option></select></label><button type="button" onClick={() => setFocusMode(value => !value)} aria-pressed={focusMode}>{focusMode ? 'Exit exam view' : 'Exam view'}</button><button type="button" onClick={fullscreen}>Fullscreen</button></div></details></div></header>
        <div className={styles.scrollArea} ref={scrollArea}>
            {directions && <section id="full-listening-directions" className={styles.notice}><h2>How this paper works</h2><p>Read the four question parts before starting. Exam mode plays the complete recording once at normal speed, including genuine preparation/check pauses, followed by two minutes of checking time. You can move between questions while listening. Seeking, pausing or refreshing during playback interrupts the once-only attempt; your responses are retained for study or a restart.</p><p>Responses recover in this tab for up to 24 hours, separated by account. Checking-time recovery keeps the original deadline and never replays the recording. Closing the tab removes its draft. Results are raw marks, not IELTS bands.</p></section>}
            <section className={styles.audioPanel} aria-label="Full Listening recording">
                <audio key={generation} ref={audio} preload="metadata" controls={attempt.mode === 'study'} onLoadedMetadata={() => { const duration = audio.current?.duration; const valid = Number.isFinite(duration) && Math.abs(duration - exam.audioDurationSeconds) <= 2; setAudioReady(valid); if (!valid) setAudioError('The complete audio metadata is unavailable. Reload the recording before starting.'); }} onTimeUpdate={event => setElapsed(event.currentTarget.currentTime)} onEnded={() => { if (current.current.mode === 'exam') { const next = endFullListeningAudio(current.current); commit(next); setNow(Date.now()); } }} onPause={event => { if (current.current.phase === 'playing' && !event.currentTarget.ended) interrupt(); }} onSeeking={event => { if (current.current.phase === 'playing' && !(event.currentTarget.currentTime < .25 && Date.now() - current.current.startedAt < 1000)) interrupt('The recording was moved during playback. Your answers are retained; restart for a complete once-only attempt.'); }} onRateChange={event => { if (current.current.phase === 'playing' && event.currentTarget.playbackRate !== 1) interrupt('Playback speed changed. Restart for a complete normal-speed attempt.'); }} onWaiting={() => { if (current.current.phase === 'playing') setBuffering(true); }} onPlaying={() => setBuffering(false)} onError={() => { setAudioReady(false); setAudioError('The recording could not be loaded. Check your connection and reload the audio, or use the transcript in Study mode.'); interrupt('The audio connection failed. Your responses are retained; restart for a complete recording.'); }}><source src={exam.audio} type="audio/mpeg"/>Your browser does not support audio playback.</audio>
                <div className={styles.audioState}><div><strong>{attempt.phase === 'playing' ? `Recording playing · Part ${audioPart + 1}` : attempt.phase === 'checking' ? 'Recording complete · check your answers' : attempt.phase === 'finished' ? 'Exam attempt submitted' : attempt.phase === 'interrupted' ? 'Once-only attempt interrupted' : attempt.mode === 'study' ? 'Replay and learn at your own pace' : 'Complete recording · 29 minutes 39 seconds'}</strong><span>{buffering ? 'Buffering. The original clock continues.' : `${fullListeningClock(elapsed)} elapsed · synthetic British voices`}</span></div><label className={styles.volume}>Volume<input type="range" min="0" max="1" step=".05" value={volume} onChange={event => setVolume(Number(event.target.value))}/></label></div>
                {attempt.phase === 'ready' && <div className={styles.start}><p>Four parts, 40 questions and two minutes to check after the recording. Have your sound ready. Refreshing or interrupting playback prevents a complete once-only attempt; recovered answers remain available.</p><div className={styles.actions}><button type="button" className={styles.primary} disabled={!ready || !audioReady} onClick={start}>Start full Listening exam</button><button type="button" disabled={!ready} onClick={selectStudy}>Use Study mode</button></div></div>}
                {attempt.phase === 'starting' && <p role="status">Starting the complete recording…</p>}
                {attempt.phase === 'interrupted' && <div className={styles.interrupted} role="status"><p>{attempt.interruption || 'Your responses are retained. Restart for a complete once-only attempt.'}</p><div className={styles.actions}><button type="button" onClick={() => setConfirm('exam')}>Restart exam</button><button type="button" onClick={selectStudy}>Keep responses in Study mode</button></div></div>}
                {audioError && <div className={styles.error} role="alert"><p>{audioError}</p><button type="button" onClick={() => { setAudioError(''); audio.current?.load(); }}>Reload recording</button></div>}
            </section>
            {notice && <p className={styles.notice} role="status">{notice}</p>}{storageFailed && <p className={styles.notice} role="status">Browser draft storage is unavailable. Keep this page open to retain your responses.</p>}
            {review && <section className={styles.results} aria-labelledby="full-listening-results"><h2 id="full-listening-results" ref={resultsHeading} tabIndex={-1}>{results.correct} / 40 correct</h2><p>{results.answered} answered · {40 - results.answered} unanswered. {attempt.mode === 'exam' ? 'Completed once-only practice.' : 'Study review with replay available.'} These are raw practice marks, not an IELTS band prediction.</p><PracticeReportButton actor={actor} title={exam.title} getItems={() => {
                const topics = new Map(exam.parts.flatMap(part => part.questions.map(question => [question.id, part.title])));
                return results.items.map(item => ({ topic: topics.get(item.id), answered: item.answered, correct: item.correct }));
            }} /><p>Move between the parts to review the accepted answers and their exact transcript evidence.</p>{attempt.mode === 'exam' && <button type="button" onClick={selectStudy}>Replay in Study mode</button>}</section>}
            <div className={styles.examBody} data-has-plan={Boolean(part.plan)}>
                {part.plan && <aside className={styles.context} aria-label="Question plan"><CentrePlan plan={part.plan}/></aside>}
                <section className={styles.questions} ref={pane} aria-label={`Part ${part.number} questions`}><header className={styles.paperHeader}><p className={styles.eyebrow}>PART {part.number} OF 4</p><h2>{part.title}</h2><p>{part.context}</p><div className={styles.instructions}>{part.instructions}</div></header>{part.questionGroups.map(group => <div className={styles.questionGroup} key={group.from}><header><h2>Questions {group.from}–{group.to}</h2><p>{group.instruction}</p></header>{part.questions.filter(question => question.number >= group.from && question.number <= group.to).map(question => {
                    const result = results.items.find(item => item.id === question.id);
                    const parts = inlineAnswerParts(question.prompt);
                    return <article className={styles.question} key={question.id} data-current={selectedQuestion === question.id} onFocusCapture={() => setSelectedQuestion(question.id)} data-result={review ? result.correct ? 'correct' : result.answered ? 'incorrect' : 'unanswered' : undefined}>
                      <h3 className={styles.visuallyHidden} ref={node => { headings.current[question.id] = node; }} tabIndex={-1}>Question {question.number}</h3>
                      <div className={styles.questionLine}><strong className={styles.questionNumber} aria-hidden="true">{question.number}</strong><div className={styles.questionContent}>
                        {question.type === 'choice' ? <><p className={styles.prompt}>{question.prompt}</p><fieldset disabled={!writable}><legend className={styles.visuallyHidden}>Choose one answer for question {question.number}</legend>{question.options.map((option, index) => { const letter = String.fromCharCode(65 + index); return <label className={styles.option} key={letter}><input type="radio" name={question.id} value={letter} checked={attempt.answers[question.id] === letter} onChange={event => changeAnswer(question, event.target.value)}/><span>{letter}. {option}</span></label>; })}</fieldset></> : question.type === 'match' ? <label className={styles.inlineSentence} htmlFor={'listening-answer-' + question.id}>{question.prompt} <select id={'listening-answer-' + question.id} aria-label={'Question ' + question.number + ' answer'} value={attempt.answers[question.id] || ''} disabled={!writable} onChange={event => changeAnswer(question, event.target.value)}><option value="">Select area</option>{question.options.map(option => <option key={option} value={option}>{option}</option>)}</select></label> : <label className={styles.inlineSentence} htmlFor={'listening-answer-' + question.id}>{parts.before}{!parts.hasBlank && ' '}<input id={'listening-answer-' + question.id} aria-label={'Question ' + question.number + ' answer'} type="text" autoComplete="off" spellCheck={false} value={attempt.answers[question.id] || ''} maxLength={100} disabled={!writable} onChange={event => changeAnswer(question, event.target.value)}/>{parts.after}</label>}
                      </div><button type="button" className={styles.flagQuestion} disabled={!writable} onClick={() => toggleFlag(question.id)} aria-label={'Mark question ' + question.number + ' for review'} aria-pressed={Boolean(attempt.flags[question.id])}><span aria-hidden="true">⚑</span></button></div>
                      {review && <section className={styles.feedback} aria-label={`Question ${question.number} feedback`}><strong>{result.correct ? 'Correct' : result.answered ? 'Review your response' : 'Unanswered'}</strong><p>Accepted answer: {question.answers.join(' / ')}</p><blockquote>{question.evidence}</blockquote></section>}
                    </article>;
                })}</div>)}<details className={styles.notes}><summary>My notes for Part {part.number}</summary><label>Private practice notes<textarea rows={5} maxLength={4000} value={attempt.notes[part.id] || ''} disabled={!writable} onChange={event => { if (fullListeningCanAnswer(current.current)) commit(value => ({ ...value, notes: { ...value.notes, [part.id]: event.target.value } })); }}/></label></details>{attempt.mode === 'study' && <button type="button" disabled={!audioReady} onClick={() => { audio.current.currentTime = exam.partAudioStarts[attempt.part]; audio.current.play().catch(() => setAudioError('Playback could not start. Use the audio controls and check sound.')); }}>Listen from Part {part.number}</button>}{(attempt.mode === 'study' || review) && <details className={styles.transcript}><summary>Part {part.number} transcript</summary>{part.script.map((segment, index) => <p key={index}><small>{segment.speaker === 'narrator' ? 'Instructions' : segment.speaker === 'caller' ? 'Speaker 2' : 'Speaker 1'}</small>{segment.text}{segment.pauseAfter > 0 && <em>{segment.pauseAfter} seconds to read or check.</em>}</p>)}</details>}</section>
            </div>
            <footer className={styles.footnote}><p>Original FocusED paper, fictional settings and synthetic voices. {storageFailed ? 'Drafts stay in the open page only.' : 'Responses recover in this tab for up to 24 hours; no account or cross-device score is saved.'}</p><a href={exam.credits} target="_blank" rel="noopener noreferrer">Audio sources and attribution ↗</a></footer>
        </div>
        <footer className={styles.dock}><nav className={styles.parts} aria-label="Listening paper parts">{exam.parts.map((item, index) => <button type="button" key={item.id} onClick={() => move(index)} aria-current={attempt.part === index ? 'step' : undefined}>Part {item.number}<span>{item.questions.filter(question => attempt.answers[question.id]?.trim()).length}/10 answered</span></button>)}</nav><nav className={styles.numbers} aria-label={`Part ${part.number} question navigation`}>{part.questions.map(question => { const result = results.items.find(item => item.id === question.id); return <button type="button" key={question.id} data-answered={Boolean(attempt.answers[question.id]?.trim())} data-current={selectedQuestion === question.id} data-correct={review ? result.correct : undefined} aria-label={`Question ${question.number}${attempt.answers[question.id]?.trim() ? ', answered' : ', unanswered'}${attempt.flags[question.id] ? ', marked for review' : ''}`} onClick={() => move(attempt.part, question.id)}>{question.number}{attempt.flags[question.id] && <span aria-hidden="true">•</span>}</button>; })}</nav><div className={styles.dockActions}><Link href="/mock-exams/ielts">IELTS centre</Link>{(attempt.mode === 'study' || attempt.phase === 'checking') && <button type="button" className={styles.primary} onClick={() => { commit(value => finishFullListeningChecking(value)); audio.current?.pause(); setNow(Date.now()); }}>Finish and review</button>}{!active && attempt.phase !== 'ready' && <button type="button" onClick={() => setConfirm('exam')}>Start a new exam</button>}{active && <button type="button" onClick={() => setConfirm('exam')}>Restart</button>}</div></footer>
        {confirm && <section className={styles.confirm} aria-label="Confirm Listening restart"><h2 tabIndex={-1} ref={confirmHeading}>Clear this attempt and restart?</h2><p>Your responses and notes will be cleared. The current recording stops when you confirm; while you decide, the original timer and audio continue.</p><div className={styles.actions}><button type="button" onClick={() => setConfirm('')}>Keep this attempt</button><button type="button" className={styles.primary} onClick={() => restart(confirm)}>Clear and restart</button></div></section>}
    </div>;
}
