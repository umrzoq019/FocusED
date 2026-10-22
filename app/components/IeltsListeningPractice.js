'use client';

import { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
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

function ListeningSession() {
    const [setKey, setSetKey] = useState(IELTS_LISTENING_SETS[0].key), [mode, setMode] = useState('study');
    const [phase, setPhase] = useState('ready'), [questions, setQuestions] = useState([]), [loadError, setLoadError] = useState(''), [retry, setRetry] = useState(0);
    const [answers, setAnswers] = useState({}), [flags, setFlags] = useState({}), [index, setIndex] = useState(0);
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
    const reset = () => { attemptRef.current += 1; transition('ready'); audioRef.current?.pause(); if (audioRef.current) audioRef.current.currentTime = 0; setAnswers({}); setFlags({}); setIndex(0); setElapsed(0); setRemaining(120); setAudioError(''); deadlineRef.current = 0; startedAtRef.current = 0; };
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
    const jump = next => { setIndex(next); requestAnimationFrame(() => { headingRef.current?.focus(); headingRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }); };
    const start = async () => {
        if (!audioRef.current || questions.length !== set.questions.length || modeRef.current !== 'exam' || phaseRef.current !== 'ready') return;
        const audio = audioRef.current, generation = attemptRef.current;
        setAudioError(''); transition('starting');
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
    const total = results.filter(row => row.correct).length;

    return <section className={styles.workspace} aria-labelledby="ielts-listening-heading">
        <header className={styles.header}><div><p className={styles.eyebrow}>Listening lab · original audio</p><h2 id="ielts-listening-heading">Listen for meaning, then check the evidence</h2><p>Three short practices, six questions each. These are skill drills, not a complete 40-question IELTS mock or an official band prediction.</p></div></header>
        <div className={styles.controls}>
            <label>Practice recording<select value={setKey} disabled={activeExam} onChange={event => { reset(); setSetKey(event.target.value); }}>{IELTS_LISTENING_SETS.map(item => <option key={item.key} value={item.key}>{item.title}</option>)}</select></label>
            <label>Mode<select value={mode} disabled={activeExam} onChange={event => { reset(); modeRef.current = event.target.value; setMode(event.target.value); }}><option value="study">Study · replay and transcript</option><option value="exam">Once-only timed practice</option></select></label>
        </div>
        <p className={styles.instructions}>{set.instructions}</p>
        <p className={styles.level}>{set.level} · {set.type === 'completion' ? 'Note completion' : set.type === 'map' ? 'Map matching' : 'Multiple choice'} · synthetic British English voice</p>
        <div className={styles.audioPanel}>
            <audio key={set.key} ref={audioRef} preload="metadata" controls={mode === 'study' && !finished} onEnded={ended} onTimeUpdate={event => setElapsed(Math.floor(event.currentTarget.currentTime))} onPause={event => { if (modeRef.current === 'exam' && phaseRef.current === 'playing' && !event.currentTarget.ended) { transition('interrupted'); setAudioError('Playback was paused outside the practice controls. Your answers are retained; restart for a complete once-only attempt.'); } }} onError={() => { if (mountedRef.current) { setAudioError('The recording could not be loaded. Your answers are retained. Retry the connection or restart this practice.'); if (modeRef.current === 'exam' && ['starting', 'playing', 'review'].includes(phaseRef.current)) transition('interrupted'); } }}><source src={set.audio} type="audio/mpeg"/>Your browser does not support audio. Use the transcript below in Study mode.</audio>
            {mode === 'exam' && <div className={styles.examControls}>
                {phase === 'ready' && <><p>Read the questions first. Start plays the recording once at normal speed, followed by <strong>2 minutes</strong> to check your answers. No replay, seeking or transcript is offered during this short practice. Refreshing or changing accounts discards the attempt.</p><button type="button" className="btn btn-primary" disabled={!questions.length} onClick={start}>Start once-only practice</button></>}
                {phase === 'starting' && <p role="status">Starting audio…</p>}
                {phase === 'playing' && <p>Audio playing · {listeningClock(elapsed)} elapsed</p>}
                {phase === 'review' && <p role="timer" aria-label={`${remaining} seconds left to check answers`}>Check your answers · <strong>{listeningClock(remaining)}</strong> remaining</p>}
                {phase === 'interrupted' && <p>The attempt was interrupted by an audio error. Restart to hear the complete recording; no result has been issued.</p>}
            </div>}
            {audioError && <p role="alert" className={styles.error}>{audioError}</p>}
        </div>
        {loadError ? <div role="alert"><p>{loadError}</p><button type="button" className="btn btn-secondary" onClick={() => setRetry(value => value + 1)}>Retry questions</button></div> : !question ? <p role="status">Loading six published questions…</p> : <>
            <nav className={styles.navigator} aria-label="Listening questions">{questions.map((item, questionIndex) => <button type="button" key={item.key} aria-current={index === questionIndex ? 'step' : undefined} data-answered={Boolean(answers[item.key])} onClick={() => jump(questionIndex)} aria-label={`Question ${questionIndex + 1}${answers[item.key] ? ', answered' : ', unanswered'}${flags[item.key] ? ', flagged' : ''}`}>{questionIndex + 1}{flags[item.key] && <span aria-hidden="true"> ·</span>}</button>)}</nav>
            <div className={set.locations ? styles.split : ''}>{set.locations && <CampusMap locations={set.locations}/>}<div className={styles.question}>
                <div className={styles.questionTop}><p>Question {index + 1} of {questions.length}</p><button type="button" className="btn btn-secondary" aria-pressed={Boolean(flags[question.key])} onClick={() => setFlags(previous => ({ ...previous, [question.key]: !previous[question.key] }))}>{flags[question.key] ? 'Unflag' : 'Flag for review'}</button></div>
                <h3 tabIndex={-1} ref={headingRef}>{question.prompt}</h3>
                {question.options ? <fieldset disabled={finished || mode === 'exam' && !activeExam}><legend>Choose one answer</legend>{question.options.map((option, optionIndex) => { const letter = String.fromCharCode(97 + optionIndex); return <label className={styles.option} key={letter}><input type="radio" name={`listening-${set.key}-${question.key}`} value={letter} checked={answers[question.key] === letter} onChange={event => changeAnswer(question.key, event.target.value)}/><span><strong>{letter.toUpperCase()}.</strong> {option}</span></label>; })}</fieldset>
                    : <label>Your answer{set.type === 'map' ? <select disabled={finished || mode === 'exam' && !activeExam} value={answers[question.key] || ''} onChange={event => changeAnswer(question.key, event.target.value)}><option value="">Choose a letter</option>{set.locations.map(location => <option key={location.letter} value={location.letter.toLowerCase()}>{location.letter}</option>)}</select> : <input type="text" autoComplete="off" spellCheck="false" maxLength={80} disabled={finished || mode === 'exam' && !activeExam} value={answers[question.key] || ''} onChange={event => changeAnswer(question.key, event.target.value)}/>}</label>}
                {finished && <div className={styles.feedback} data-correct={results[index].correct}><strong>{results[index].correct ? 'Correct' : answers[question.key] ? 'Review this answer' : 'Unanswered'}</strong><p>Accepted answer: {question.answers.join(' / ')}</p><p>{question.explanation}</p></div>}
                <div className={styles.questionActions}><button type="button" className="btn btn-secondary" disabled={index === 0} onClick={() => jump(index - 1)}>Previous</button><button type="button" className="btn btn-secondary" disabled={index === questions.length - 1} onClick={() => jump(index + 1)}>Next question</button></div>
            </div></div>
            <div className={styles.finish}>
                <p>{questions.filter(item => answers[item.key]).length} of {questions.length} answered · {Object.values(flags).filter(Boolean).length} flagged</p>
                {!finished && (mode === 'study' || phase === 'review') && <button type="button" className="btn btn-primary" onClick={finish}>Finish and review answers</button>}
                {(finished || phase === 'interrupted') && <button type="button" className="btn btn-secondary" onClick={reset}>Start a new attempt</button>}
            </div>
        </>}
        {finished && <div className={styles.result} role="status"><h3>{total} / {questions.length} correct</h3><p>Raw practice result. A six-question drill cannot estimate an IELTS band. Review the explanation for each missed answer, then listen again in Study mode.</p></div>}
        {(mode === 'study' || finished) && <details className={styles.transcript}><summary>Transcript and evidence review</summary>{set.transcript.split('\n\n').map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}</details>}
        <p className={styles.scope}>Official IELTS Listening has four parts and 40 questions, with recordings heard once. This shorter practice deliberately offers a separate study mode and is not a secure test or official test simulation. <a href="https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-listening" target="_blank" rel="noreferrer">Official format</a> · <a href="/audio/ielts-listening/credits.txt" target="_blank" rel="noreferrer">Audio credits</a></p>
    </section>;
}

// A changed identity destroys the previous actor's memory-only answers and audio.
export default function IeltsListeningPractice({ actor = 'guest' }) { return <ListeningSession key={String(actor || 'guest')}/>; }
