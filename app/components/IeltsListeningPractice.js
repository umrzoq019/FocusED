'use client';

import { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import useExamRoom from '../lib/useExamRoom';
import { inlineAnswerParts } from '../lib/ielts-exam-layout.mjs';
import { recordPracticeRecall } from '../lib/practice-recall.mjs';
import PracticeReportButton from '../mock-exams/report/PracticeReportButton';
import { listeningReportItems } from '../lib/practice-report.mjs';
import { IELTS_LISTENING_SETS } from '../../content/ielts-listening-practice.mjs';
import { loadListeningBank, scoreListening, listeningRemaining, listeningClock, listeningActionAllowed, listeningDeadlineExpired, updateListeningAnswer } from '../lib/ielts-listening.mjs';
import styles from './ielts-listening-practice.module.css';

function CampusMap({ locations }) {
    return <figure className={styles.map}>
        <figcaption>Northfield campus · north is at the top</figcaption>
        <svg viewBox="0 0 540 310" role="img" aria-label="Campus map. Main path runs from south gate through central fountain to north gate. Lettered locations are described in the table below.">
            <title>Northfield campus map, positions A to F</title>
            <path d="M270 20V290M70 150H470" fill="none" stroke="currentColor" strokeWidth="12" opacity=".16"/>
            <circle cx="270" cy="150" r="24" fill="var(--bg-secondary, #fff)" stroke="currentColor" strokeWidth="2"/>
            <text x="270" y="154" textAnchor="middle" fontSize="11">Fountain</text>
            <text x="270" y="14" textAnchor="middle" fontSize="12">North gate ↑</text>
            <text x="270" y="305" textAnchor="middle" fontSize="12">South gate</text>
            {locations.map(location => <g key={location.letter}><rect x={location.x - 29} y={location.y - 22} width="58" height="44" rx="4" fill="var(--bg-secondary, #fff)" stroke="currentColor"/><text x={location.x} y={location.y + 7} textAnchor="middle" fontSize="22" fontWeight="700">{location.letter}</text></g>)}
        </svg>
        <details><summary>Read map positions as a table</summary><table><caption>Exact map positions</caption><thead><tr><th scope="col">Letter</th><th scope="col">Position</th></tr></thead><tbody>{locations.map(location => <tr key={location.letter}><th scope="row">{location.letter}</th><td>{location.label}</td></tr>)}</tbody></table></details>
    </figure>;
}

function ListeningSession({ actor }) {
    const [setKey, setSetKey] = useState(IELTS_LISTENING_SETS[0].key), [mode, setMode] = useState('study');
    const [phase, setPhase] = useState('ready'), [questions, setQuestions] = useState([]), [loadError, setLoadError] = useState(''), [retry, setRetry] = useState(0);
    const [answers, setAnswers] = useState({}), [flags, setFlags] = useState({}), [index, setIndex] = useState(0);
    const [focusMode, setFocusMode] = useState(false);
    const roomRef = useRef(null), questionRefs = useRef({});
    useExamRoom(focusMode, 'ielts');
    const [audioError, setAudioError] = useState(''), [remaining, setRemaining] = useState(120), [elapsed, setElapsed] = useState(0);
    const audioRef = useRef(null), headingRef = useRef(null), phaseRef = useRef('ready'), modeRef = useRef('study'), deadlineRef = useRef(0), startedAtRef = useRef(0), attemptRef = useRef(0), mountedRef = useRef(true);
    const set = IELTS_LISTENING_SETS.find(item => item.key === setKey), question = questions[index];
    const activeExam = mode === 'exam' && ['starting', 'playing', 'review'].includes(phase), finished = phase === 'finished';
    const transition = next => { phaseRef.current = next; setPhase(next); };
    const attemptContext = () => ({ mode: modeRef.current, phase: phaseRef.current, deadline: deadlineRef.current,
        audioPlaying: Boolean(audioRef.current && !audioRef.current.paused && !audioRef.current.ended), now: Date.now() });
    const closeAttempt = () => { transition('finished'); setRemaining(0); audioRef.current?.pause(); };

    useEffect(() => {
        const controller = new AbortController(); setQuestions([]); setLoadError('');
        loadListeningBank(supabase, set, controller.signal).then(rows => { if (!controller.signal.aborted) setQuestions(rows); }).catch(error => { if (!controller.signal.aborted) setLoadError(error.message); });
        return () => controller.abort();
    }, [set, retry]);
    useEffect(() => { mountedRef.current = true; phaseRef.current = 'ready'; return () => { mountedRef.current = false; attemptRef.current += 1; phaseRef.current = 'disposed'; }; }, []);
    useEffect(() => { const audio = audioRef.current; return () => audio?.pause(); }, [set.key]);
    useEffect(() => {
        if (phase !== 'review') return;
        const tick = () => { const left = listeningRemaining(deadlineRef.current); setRemaining(left); if (!left) transition('finished'); };
        tick(); const timer = setInterval(tick, 250); return () => clearInterval(timer);
    }, [phase]);
    useEffect(() => {
        if (!focusMode) return;
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const keydown = event => {
            if (event.key === 'Escape') { event.preventDefault(); setFocusMode(false); return; }
            if (event.key !== 'Tab' || !roomRef.current) return;
            const nodes = [...roomRef.current.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),summary')].filter(node => node.getClientRects().length);
            const first = nodes[0], last = nodes.at(-1);
            if (!first) return;
            if (!roomRef.current.contains(document.activeElement)) { event.preventDefault(); first.focus(); }
            else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        };
        document.addEventListener('keydown', keydown);
        return () => { document.body.style.overflow = previous; document.removeEventListener('keydown', keydown); };
    }, [focusMode]);
    const reset = () => { setFocusMode(false); attemptRef.current += 1; transition('ready'); audioRef.current?.pause(); if (audioRef.current) audioRef.current.currentTime = 0; setAnswers({}); setFlags({}); setIndex(0); setElapsed(0); setRemaining(120); setAudioError(''); deadlineRef.current = 0; startedAtRef.current = 0; };
    const changeAnswer = (key, value) => {
        const generation = attemptRef.current, context = attemptContext();
        if (listeningDeadlineExpired(context)) { closeAttempt(); return; }
        if (!listeningActionAllowed(context)) return;
        setAnswers(previous => generation !== attemptRef.current || !mountedRef.current ? previous : updateListeningAnswer(previous, key, value, attemptContext()));
    };
    const finish = () => {
        const context = attemptContext();
        if (listeningDeadlineExpired(context) || listeningActionAllowed(context, 'finish')) closeAttempt();
    };
    const jump = next => { setIndex(next); requestAnimationFrame(() => { questionRefs.current[next]?.focus({ preventScroll: true }); questionRefs.current[next]?.scrollIntoView({ block: 'nearest', behavior: 'auto' }); }); };
    const start = async () => {
        if (!audioRef.current || questions.length !== set.questions.length || modeRef.current !== 'exam' || phaseRef.current !== 'ready') return;
        const audio = audioRef.current, generation = attemptRef.current;
        setAudioError(''); setFocusMode(true); transition('starting');
        try {
            audio.currentTime = 0; audio.playbackRate = 1; await audio.play();
            if (!mountedRef.current || generation !== attemptRef.current || audioRef.current !== audio || phaseRef.current !== 'starting') { audio.pause(); return; }
            if (!Number.isFinite(audio.duration) || audio.duration <= 0) { audio.pause(); throw new Error('Audio duration unavailable.'); }
            startedAtRef.current = Date.now(); deadlineRef.current = startedAtRef.current + audio.duration * 1000 + 120000; transition('playing');
        }
        catch { if (mountedRef.current && generation === attemptRef.current) { transition('ready'); setAudioError('Audio could not start. Check sound or your connection, then retry. This attempt has not started.'); } }
    };
    const ended = () => { if (modeRef.current === 'exam' && phaseRef.current === 'playing') {
        // Do not add extra review time if a background tab delayed this event.
        const duration = audioRef.current?.duration;
        deadlineRef.current = startedAtRef.current && Number.isFinite(duration) ? startedAtRef.current + duration * 1000 + 120000 : Date.now() + 120000;
        const left = listeningRemaining(deadlineRef.current); setRemaining(left); transition(left ? 'review' : 'finished');
    } };
    const results = finished ? scoreListening(questions, answers) : [];
    useEffect(() => {
        if (!finished) return;
        try {
            recordPracticeRecall(localStorage, actor, questions.flatMap((question, index) => {
                if (!results[index]?.response || results[index].correct) return [];
                return [{ kind: 'listening', questionId: setKey + ':' + question.key, domain: set.title,
                    question: question.prompt, answer: results[index].response,
                    solution: [question.answers[0], question.explanation || question.evidence].filter(Boolean).join('\n\n') }];
            }));
        } catch { /* storage unavailable */ }
    }, [finished, actor]);
    const total = results.filter(row => row.correct).length;

    const writable = !finished && (mode === 'study' || ['playing', 'review'].includes(phase));
    return <section ref={roomRef} className={styles.workspace} data-focus-mode={focusMode} data-ielts-exam="listening-drill" role={focusMode ? 'dialog' : undefined} aria-modal={focusMode || undefined} aria-labelledby="ielts-listening-heading">
        <header className={styles.header}><div><p className={styles.eyebrow}>FocusED · IELTS Listening</p><h2 id="ielts-listening-heading">Listening skill practice</h2></div><button type="button" className="btn btn-secondary" aria-pressed={focusMode} onClick={() => setFocusMode(value => !value)}>{focusMode ? 'Exit exam view' : 'Exam view'}</button></header>
        <div className={styles.controls}><label>Practice recording<select value={setKey} disabled={activeExam} onChange={event => { reset(); setSetKey(event.target.value); }}>{IELTS_LISTENING_SETS.map(item => <option key={item.key} value={item.key}>{item.title}</option>)}</select></label><label>Mode<select value={mode} disabled={activeExam} onChange={event => { reset(); modeRef.current = event.target.value; setMode(event.target.value); }}><option value="study">Study · replay and transcript</option><option value="exam">Once-only timed practice</option></select></label></div>
        <div className={styles.audioPanel}>
            <audio key={set.key} ref={audioRef} preload="metadata" controls={mode === 'study' && !finished} onEnded={ended} onTimeUpdate={event => setElapsed(Math.floor(event.currentTarget.currentTime))} onPause={event => { if (modeRef.current === 'exam' && phaseRef.current === 'playing' && !event.currentTarget.ended) { transition('interrupted'); setAudioError('Playback was paused outside the practice controls. Your answers are retained; restart for a complete once-only attempt.'); } }} onError={() => { if (mountedRef.current) { setAudioError('The recording could not be loaded. Your answers are retained. Retry the connection or restart this practice.'); if (modeRef.current === 'exam' && ['starting', 'playing', 'review'].includes(phaseRef.current)) transition('interrupted'); } }}><source src={set.audio} type="audio/mpeg"/>Your browser does not support audio. Use the transcript below in Study mode.</audio>
            {mode === 'exam' && <div className={styles.examControls}>
                {phase === 'ready' && <><p>Read all six questions, then start. The recording plays once at normal speed, followed by two minutes to check. Refreshing discards this short attempt.</p><button type="button" className="btn btn-primary" disabled={!questions.length} onClick={start}>Start once-only practice</button></>}
                {phase === 'starting' && <p role="status">Starting audio…</p>}{phase === 'playing' && <p>Audio playing · {listeningClock(elapsed)} elapsed</p>}{phase === 'review' && <p role="timer" aria-label={`${remaining} seconds left to check answers`}>Check your answers · <strong>{listeningClock(remaining)}</strong> remaining</p>}{phase === 'interrupted' && <p>The recording was interrupted. Responses are retained; restart for a complete once-only attempt.</p>}
            </div>}{audioError && <p role="alert" className={styles.error}>{audioError}</p>}
        </div>
        <div className={styles.paper}>
        {loadError ? <div role="alert"><p>{loadError}</p><button type="button" className="btn btn-secondary" onClick={() => setRetry(value => value + 1)}>Retry questions</button></div> : !question ? <p role="status">Loading six published questions…</p> : <>
            <div className={set.locations ? styles.split : styles.singlePaper}>{set.locations && <CampusMap locations={set.locations}/>}<div className={styles.questionDocument}><header className={styles.paperHeader}><h3>Questions 1–{questions.length}</h3><p className={styles.instructions}>{set.instructions}</p></header>{questions.map((item, questionIndex) => {
                const parts = inlineAnswerParts(item.prompt);
                return <section className={styles.question} key={item.key} data-current={index === questionIndex} aria-label={'Question ' + (questionIndex + 1)} onFocusCapture={() => setIndex(questionIndex)}>
                  <h4 className={styles.visuallyHidden} tabIndex={-1} ref={node => { questionRefs.current[questionIndex] = node; }}>Question {questionIndex + 1}</h4>
                  <div className={styles.questionLine}><strong className={styles.questionNumber} aria-hidden="true">{questionIndex + 1}</strong><div className={styles.questionContent}>
                    {item.options ? <><p className={styles.prompt}>{item.prompt}</p><fieldset disabled={!writable}><legend className={styles.visuallyHidden}>Choose one answer for question {questionIndex + 1}</legend>{item.options.map((option, optionIndex) => { const letter = String.fromCharCode(97 + optionIndex); return <label className={styles.option} key={letter}><input type="radio" name={`listening-${set.key}-${item.key}`} value={letter} checked={answers[item.key] === letter} onChange={event => changeAnswer(item.key, event.target.value)}/><span>{letter.toUpperCase()}. {option}</span></label>; })}</fieldset></> : set.type === 'map' ? <label className={styles.inlineSentence} htmlFor={'drill-answer-' + item.key}>{item.prompt} <select id={'drill-answer-' + item.key} aria-label={'Question ' + (questionIndex + 1) + ' answer'} disabled={!writable} value={answers[item.key] || ''} onChange={event => changeAnswer(item.key, event.target.value)}><option value="">Select area</option>{set.locations.map(location => <option key={location.letter} value={location.letter.toLowerCase()}>{location.letter}</option>)}</select></label> : <label className={styles.inlineSentence} htmlFor={'drill-answer-' + item.key}>{parts.before}{!parts.hasBlank && ' '}<input id={'drill-answer-' + item.key} aria-label={'Question ' + (questionIndex + 1) + ' answer'} type="text" autoComplete="off" spellCheck={false} maxLength={80} disabled={!writable} value={answers[item.key] || ''} onChange={event => changeAnswer(item.key, event.target.value)}/>{parts.after}</label>}
                  </div><button type="button" className={styles.flagQuestion} disabled={!writable} aria-label={'Mark question ' + (questionIndex + 1) + ' for review'} aria-pressed={Boolean(flags[item.key])} onClick={() => setFlags(previous => ({ ...previous, [item.key]: !previous[item.key] }))}><span aria-hidden="true">⚑</span></button></div>
                  {finished && <div className={styles.feedback} data-correct={results[questionIndex].correct}><strong>{results[questionIndex].correct ? 'Correct' : answers[item.key] ? 'Review this answer' : 'Unanswered'}</strong><p>Accepted answer: {item.answers.join(' / ')}</p><p>{item.explanation}</p></div>}
                </section>;
            })}</div></div>
            {finished && <div className={styles.result} role="status"><h3>{total} / {questions.length} correct</h3><p>Raw practice result. A six-question drill cannot estimate an IELTS band. Review the explanations, then listen again in Study mode.</p><PracticeReportButton actor={actor === 'guest' ? '' : actor} title={'IELTS Listening · ' + set.title} getItems={() => listeningReportItems(questions, results, set.title)} /></div>}
        </>}
        {(mode === 'study' || finished) && <details className={styles.transcript}><summary>Transcript and evidence review</summary>{set.transcript.split('\n\n').map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}</details>}
        <p className={styles.scope}>Short original skill drill · {set.level} · synthetic British English voice. These recordings contain six questions each and do not form a full IELTS Listening paper. <a href="/mock-exams/listening-full">Open the full 40-question Listening practice</a> · <a href="/audio/ielts-listening/credits.txt" target="_blank" rel="noreferrer">Audio credits</a></p>
        </div>
        {questions.length > 0 && <footer className={styles.dock}><nav className={styles.navigator} aria-label="Listening questions">{questions.map((item, questionIndex) => <button type="button" key={item.key} aria-current={index === questionIndex ? 'step' : undefined} data-answered={Boolean(answers[item.key])} onClick={() => jump(questionIndex)} aria-label={`Question ${questionIndex + 1}${answers[item.key] ? ', answered' : ', unanswered'}${flags[item.key] ? ', flagged' : ''}`}>{questionIndex + 1}{flags[item.key] && <span aria-hidden="true"> ·</span>}</button>)}</nav><div className={styles.finish}><p>{questions.filter(item => answers[item.key]).length} of {questions.length} answered</p>{!finished && (mode === 'study' || phase === 'review') && <button type="button" className="btn btn-primary" onClick={finish}>Finish and review</button>}{(finished || phase === 'interrupted') && <button type="button" className="btn btn-secondary" onClick={reset}>Start a new attempt</button>}</div></footer>}
    </section>;
}

// A changed identity destroys the previous actor's memory-only answers and audio.
export default function IeltsListeningPractice({ actor = 'guest' }) { return <ListeningSession key={String(actor || 'guest')} actor={actor}/>; }
