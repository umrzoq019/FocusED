'use client';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import useExamRoom from '../../lib/useExamRoom';
import { IELTS_SPEAKING_REFERENCE } from '../../../content/ielts-speaking-mocks.mjs';
import { speakingRevisionDrills } from '../../../content/ielts-revision.mjs';
import dynamic from 'next/dynamic';
import styles from './speaking.module.css';

const SpeakingAudioFeedback = dynamic(() => import('./SpeakingAudioFeedback'), { loading: () => <p role="status">Loading audio feedback…</p> });

const clock = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
const STUDY_HREF = '/exam-prep/ielts?subject=focused-international-v1-subject-ielts-academic-speaking&view=study';

// What a learner can honestly check about their own answer. No band is claimed.
const CRITERIA = [
    { id: 'fluency', title: 'Fluency and coherence', checks: ['I kept going without long silences.', 'I linked ideas with words such as because, although and so.', 'I extended short answers with a reason or an example.', 'In Part 2 I spoke for close to the full two minutes.'] },
    { id: 'lexis', title: 'Lexical resource', checks: ['I avoided repeating the same few words.', 'I used some topic words and natural phrases.', 'I explained an idea another way when I could not find a word.', 'I used words accurately, not just impressive ones.'] },
    { id: 'grammar', title: 'Grammatical range and accuracy', checks: ['I used a mix of simple and complex sentences.', 'I used past, present and future forms where needed.', 'Most of my sentences were clear and complete.', 'I noticed and corrected some of my own mistakes.'] },
    { id: 'pronunciation', title: 'Pronunciation', checks: ['Listeners could follow my words easily.', 'I stressed the important words in each sentence.', 'My voice rose and fell naturally.', 'I paused at the end of ideas, not in the middle of them.'] },
];

const SPEAKING_MODES = [
    { id: 'full', part: null, label: 'Full mock', detail: 'All three parts · about 11–14 min' },
    { id: 'interview', part: 1, label: 'Part 1 · Interview', detail: 'Short answers about familiar topics' },
    { id: 'cue-card', part: 2, label: 'Part 2 · Cue card', detail: '1 min to plan · 2 min to speak' },
    { id: 'discussion', part: 3, label: 'Part 3 · Discussion', detail: 'Develop opinions, reasons and examples' },
];

export function buildSteps(test, selectedPart = null) {
    const steps = [];
    let n = 0;
    const part1Total = test.part1.topics.reduce((sum, topic) => sum + topic.questions.length, 0);
    for (const topic of test.part1.topics) for (const text of topic.questions) steps.push({ kind: 'question', part: 1, label: `Part 1 · ${topic.title}`, text, count: ++n, total: part1Total });
    steps.push({ kind: 'prep', part: 2 }, { kind: 'talk', part: 2 }, { kind: 'follow', part: 2, label: 'Part 2 · Follow-up', text: test.part2.followUp });
    test.part3.questions.forEach((item, index) => steps.push({ kind: 'question', part: 3, label: `Part 3 · ${test.part3.theme}`, text: item.text, hint: item.angle, count: index + 1, total: test.part3.questions.length }));
    return selectedPart === null ? steps : steps.filter(step => step.part === selectedPart);
}

const labelFor = item => item.kind === 'talk' ? 'Part 2 · Your long turn' : item.kind === 'question' ? `${item.label} · question ${item.count}` : item.label;

export default function SpeakingPractice({ test }) {
    const [mode, setMode] = useState(SPEAKING_MODES[0]);
    const steps = useMemo(() => buildSteps(test, mode.part), [test, mode.part]);
    const [index, setIndex] = useState(-1);            // -1 intro, steps.length = self-check
    const [wantRecording, setWantRecording] = useState(false);
    const [starting, setStarting] = useState(false);
    const [micMessage, setMicMessage] = useState('');
    const [recordings, setRecordings] = useState([]);
    const [reading, setReading] = useState(false);
    const [showHint, setShowHint] = useState(false);
    const [notes, setNotes] = useState('');
    const [checks, setChecks] = useState({});
    const [left, setLeft] = useState(null);
    const stream = useRef(null), recorder = useRef(null), urls = useRef([]), deadline = useRef(0), titleRef = useRef(null);
    const audioSession = useRef(0);
    const step = steps[index], inRoom = index >= 0 && index < steps.length;
    useExamRoom(inRoom, 'ielts');

    const stopRecording = useCallback((label, prompt) => {
        const active = recorder.current;
        if (!active || active.media.state === 'inactive') return;
        recorder.current = null;
        const session = audioSession.current;
        active.media.onstop = () => {
            if (session !== audioSession.current || !active.chunks.some(chunk => chunk.size)) return;
            const type = active.media.mimeType || active.chunks[0].type;
            const blob = new Blob(active.chunks, { type });
            const url = URL.createObjectURL(blob);
            urls.current.push(url);
            setRecordings(list => [...list, { label, prompt, url, blob }]);
        };
        active.media.stop();
    }, []);

    const startRecording = useCallback(() => {
        if (!stream.current || typeof MediaRecorder === 'undefined') return;
        try {
            const media = new MediaRecorder(stream.current);
            const chunks = [];
            media.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
            media.start();
            recorder.current = { media, chunks };
        } catch { recorder.current = null; }
    }, []);

    const releaseMicrophone = useCallback(() => {
        stream.current?.getTracks().forEach(track => track.stop());
        stream.current = null;
    }, []);

    const discardAudio = useCallback(() => {
        audioSession.current++;
        recorder.current = null;
        releaseMicrophone();
        urls.current.forEach(url => URL.revokeObjectURL(url));
        urls.current = [];
    }, [releaseMicrophone]);

    const go = useCallback(next => {
        window.speechSynthesis?.cancel(); setReading(false); setShowHint(false);
        if (step && (step.kind === 'question' || step.kind === 'talk' || step.kind === 'follow')) stopRecording(labelFor(step), step.kind === 'talk' ? test.part2.prompt : step.text);
        if (next === steps.length) releaseMicrophone();
        setIndex(next);
    }, [step, stopRecording, steps.length, releaseMicrophone, test.part2.prompt]);

    // Start recording whenever a speaking step opens; prep time is silent.
    useEffect(() => {
        if (!inRoom || !wantRecording || step.kind === 'prep') return;
        startRecording();
    }, [index]);

    // Countdowns for the one-minute preparation and the two-minute long turn.
    useEffect(() => {
        if (!inRoom || (step.kind !== 'prep' && step.kind !== 'talk')) { setLeft(null); return; }
        const seconds = step.kind === 'prep' ? 60 : 120;
        deadline.current = Date.now() + seconds * 1000;
        setLeft(seconds);
        const timer = setInterval(() => {
            const remaining = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
            setLeft(remaining);
            if (remaining === 0) { clearInterval(timer); if (step.kind === 'prep') setIndex(value => value + 1); else { stopRecording('Part 2 · Your long turn', test.part2.prompt); } }
        }, 250);
        return () => clearInterval(timer);
    }, [index]);

    useEffect(() => { titleRef.current?.focus(); }, [index]);
    useEffect(() => () => {
        window.speechSynthesis?.cancel();
        discardAudio();
    }, [discardAudio]);

    const begin = async () => {
        if (starting) return;
        setMicMessage('');
        if (wantRecording) {
            setStarting(true);
            const session = audioSession.current;
            try {
                if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') throw new Error('unsupported');
                const microphone = await navigator.mediaDevices.getUserMedia({ audio: true });
                if (session !== audioSession.current) {
                    microphone.getTracks().forEach(track => track.stop());
                    return;
                }
                stream.current = microphone;
            } catch {
                if (session !== audioSession.current) return;
                setWantRecording(false);
                setMicMessage('Recording is not available here, so this practice will run without it. You can still speak aloud and use the self-check at the end.');
            }
            setStarting(false);
        }
        setIndex(0);
    };
    const readAloud = text => {
        const synth = window.speechSynthesis;
        if (!synth) return;
        if (synth.speaking) { synth.cancel(); setReading(false); return; }
        const speech = new SpeechSynthesisUtterance(text);
        speech.lang = 'en-GB'; speech.rate = .92; speech.onend = () => setReading(false);
        setReading(true); synth.speak(speech);
    };
    const restart = () => {
        window.speechSynthesis?.cancel();
        discardAudio();
        setRecordings([]);
        setReading(false);
        setShowHint(false);
        setMicMessage('');
        setLeft(null);
        setChecks({});
        setNotes('');
        setIndex(-1);
    };

    if (index === -1) return <div className={styles.page} lang="en">
        <Link className={styles.back} href="/mock-exams/speaking">← All Speaking tests</Link>
        <header className={styles.intro}>
            <h1 ref={titleRef} tabIndex={-1}>{test.title}</h1>
            <p className={styles.lead}>{test.description}</p>
        </header>
        <section className={styles.setup} aria-label="Speaking practice setup">
            <fieldset className={styles.modeFieldset}>
                <legend>Choose a practice mode</legend>
                <div className={styles.modeGrid}>
                    {SPEAKING_MODES.map(option => <label key={option.id} className={styles.modeChoice}>
                        <input type="radio" name="speaking-mode" value={option.id} checked={mode.id === option.id}
                            disabled={starting} onChange={() => setMode(option)} />
                        <span><strong>{option.label}</strong><small>{option.detail}</small></span>
                    </label>)}
                </div>
            </fieldset>
            <div className={styles.setupFoot}>
                <label className={styles.check}><input type="checkbox" checked={wantRecording} disabled={starting} onChange={event => setWantRecording(event.target.checked)} /><span><strong>Record my answers</strong><small>Listen back during review. You can choose to send one recording for AI feedback after signing in.</small></span></label>
                {micMessage && <p className={styles.notice} role="status">{micMessage}</p>}
                <button type="button" className={styles.primary} disabled={starting} onClick={begin}>
                    {starting ? 'Waiting for microphone…' : 'Start Speaking practice'}
                </button>
            </div>
        </section>
        <p className={styles.scope}>Original FocusED practice with a four-criteria self-check. <a href={IELTS_SPEAKING_REFERENCE} target="_blank" rel="noopener noreferrer">official IELTS Speaking format ↗</a></p>
    </div>;

    if (index >= steps.length) {
        const retryPart = mode.part ?? 3;
        const retryPrompt = retryPart === 2 ? test.part2.prompt : steps.find(item => item.part === retryPart).text;
        return <div className={styles.page} lang="en">
            <header className={styles.intro}><p className={styles.eyebrow}>{mode.label}</p><h1 ref={titleRef} tabIndex={-1}>Review your speaking</h1><p className={styles.lead}>{recordings.length ? 'Listen to an answer, then choose one criterion to work on.' : 'Think back to one answer and choose a criterion to work on.'}</p></header>
            {recordings.length > 0 && <section className={styles.panel} aria-labelledby="rec-heading"><h2 id="rec-heading">Your recordings</h2><ul className={styles.recordings}>{recordings.map(item => <li key={item.url}><span>{item.label}</span><audio controls preload="none" src={item.url} /></li>)}</ul><p className={styles.small}>Recordings are only in this tab. Leaving or restarting removes them.</p></section>}
            {!!recordings.length && <SpeakingAudioFeedback recordings={recordings} testId={test.id} />}
            <section className={styles.criteria} aria-label="Self-check against four criteria">
                {CRITERIA.map(criterion => {
                    const drill = speakingRevisionDrills[criterion.id];
                    const prompts = criterion.id === 'fluency' && mode.part !== null && mode.part !== 2
                        ? criterion.checks.slice(0, -1) : criterion.checks;
                    return <fieldset key={criterion.id} className={styles.panel}>
                        <legend>{criterion.title}</legend>
                        {prompts.map((text, i) => <label key={text} className={styles.check}>
                            <input type="checkbox" checked={Boolean(checks[`${criterion.id}:${i}`])} onChange={event => setChecks(value => ({ ...value, [`${criterion.id}:${i}`]: event.target.checked }))} />
                            <span>{text}</span>
                        </label>)}
                        <p className={styles.tally} role="status">{prompts.filter((_, i) => checks[`${criterion.id}:${i}`]).length} of {prompts.length} ticked</p>
                        <details className={styles.revisionDrill}>
                            <summary>Try a {criterion.title.toLowerCase()} drill</summary>
                            <p>{drill.action}</p>
                            <p><strong>Example</strong> {drill.example}</p>
                            <p>{drill.check}</p>
                        </details>
                    </fieldset>;
                })}
            </section>
            <section className={styles.panel}><h2>Try one answer again</h2><p>Choose one drill above and apply it to this Part {retryPart} prompt.</p><blockquote className={styles.retryPrompt}>{retryPrompt}</blockquote><p className={styles.small}>Compare both attempts on the criterion you chose. Your self-check does not generate a band score.</p><div className={styles.actions}><Link className={styles.primary} href={STUDY_HREF}>Study Speaking skills</Link><button type="button" className={styles.button} onClick={restart}>Repeat or change mode</button><Link className={styles.button} href="/mock-exams/speaking">Choose another test</Link></div></section>
        </div>;
    }

    const part = step.part;
    return <div className={styles.room} lang="en" role="dialog" aria-modal="true" aria-labelledby="speaking-step-title" data-part={part}>
        <header className={styles.bar}>
            <div><p className={styles.barTitle}>{mode.label}</p><span className={styles.small}>Step {index + 1} of {steps.length}</span></div>
            <ol className={styles.progress} aria-label="Parts in this session">
                {(mode.part === null ? [1, 2, 3] : [mode.part]).map(number => <li key={number}
                    aria-current={number === part ? 'step' : undefined} data-done={number < part}>Part {number}</li>)}
            </ol>
            {wantRecording && <span className={styles.recDot}>{step.kind === 'prep' || (step.kind === 'talk' && left === 0) ? 'Recording paused' : 'Recording'}</span>}
        </header>
        <div className={styles.stage}>
            {micMessage && <p className={styles.notice} role="status">{micMessage}</p>}
            {step.kind === 'question' || step.kind === 'follow' ? <>
                <p className={styles.eyebrow}>{step.label}{step.count ? ` · ${step.count} of ${step.total}` : ''}</p>
                <h1 id="speaking-step-title" ref={titleRef} tabIndex={-1} className={styles.question}>{step.text}</h1>
                {step.hint && <div className={styles.hint}>{showHint ? <p>{step.hint}</p> : <button type="button" className={styles.quiet} onClick={() => setShowHint(true)}>Show a hint</button>}</div>}
                <p className={styles.small}>{part === 1 ? 'Answer naturally in two or three sentences, then stop. Add a reason or a short example.' : part === 3 ? 'Take a second to think, then give your opinion with a reason. Longer, developed answers work well here.' : 'Answer briefly, then continue.'}</p>
                <div className={styles.actions}><button type="button" className={styles.button} aria-pressed={reading} onClick={() => readAloud(step.text)}>{reading ? 'Stop reading' : 'Hear the question'}</button><button type="button" className={styles.primary} onClick={() => go(index + 1)}>{index === steps.length - 1 ? 'Finish and self-check' : 'Next question →'}</button></div>
            </> : step.kind === 'prep' ? <>
                <p className={styles.eyebrow}>Part 2 · Preparation</p>
                <h1 id="speaking-step-title" ref={titleRef} tabIndex={-1} className={styles.question}>{test.part2.prompt}</h1>
                <div className={styles.card}><p>You should say:</p><ul>{test.part2.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}</ul></div>
                <div className={styles.timerRow}><span className={styles.timer} role="timer" aria-label="Preparation time remaining">{clock(left ?? 60)}</span><span className={styles.small}>You have one minute to plan. Write keywords, not sentences.</span></div>
                <label className={styles.notes}>Planning notes (kept only in this tab)<textarea rows={4} maxLength={600} value={notes} onChange={event => setNotes(event.target.value)} /></label>
                <details className={styles.ideas}><summary>Need ideas?</summary><ul>{test.part2.ideas.map(idea => <li key={idea}>{idea}</li>)}</ul></details>
                <div className={styles.actions}><button type="button" className={styles.primary} onClick={() => go(index + 1)}>I am ready, start speaking</button></div>
            </> : <>
                <p className={styles.eyebrow}>Part 2 · Your long turn</p>
                <h1 id="speaking-step-title" ref={titleRef} tabIndex={-1} className={styles.question}>{test.part2.prompt}</h1>
                <div className={styles.card}><ul>{test.part2.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}</ul>{notes && <p className={styles.myNotes}><strong>Your notes:</strong> {notes}</p>}</div>
                <div className={styles.timerRow}><span className={styles.timer} role="timer" aria-label="Speaking time remaining" data-urgent={left !== null && left <= 15}>{clock(left ?? 120)}</span><span className={styles.small}>{left === 0 ? 'Time is up. Finish your sentence and continue.' : 'Speak until the timer ends. If you finish early, add detail about how you felt or why it mattered.'}</span></div>
                <div className={styles.actions}><button type="button" className={styles.primary} onClick={() => go(index + 1)}>{left === 0 ? 'Continue' : 'I have finished'}</button></div>
            </>}
        </div>
        <footer className={styles.foot}><button type="button" className={styles.quiet} onClick={() => { if (window.confirm('Leave this practice? Your recordings and ticks will be lost.')) { restart(); } }}>Leave practice</button></footer>
    </div>;
}
