'use client';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import useExamRoom from '../../lib/useExamRoom';
import { authFetch } from '../../lib/api-client';
import { writingRubric } from '../../../content/ielts-writing-mocks.mjs';
import { changeWritingAttempt, newWritingAttempt, readWritingFeedbackResponse, readWritingSubmission, restoreGuestWritingTransfer, restoreWritingAttempt, restoreWritingFeedback, saveGuestWritingTransfer, saveWritingAttempt, saveWritingFeedback, settleWritingAttempt, writingFeedbackStorageKey, writingGuestTransferKey, writingRevision, writingSeconds, writingStorageKey, writingWordCount } from '../../lib/ielts-writing.mjs';
import IeltsTaskOneChart from '../../components/IeltsTaskOneChart';
import AICost from '../../components/AICost';
import styles from './writing.module.css';

const clock = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
const band = value => Number(value).toFixed(1);

export function WritingVisual({ visual }) {
    if (visual.type === 'table') return <div className={styles.tableScroll} tabIndex={0} role="region" aria-label={visual.title + ': exact data'}><table><caption>{visual.title} · {visual.unit}</caption><thead><tr><th scope="col">Category</th>{visual.series.map(series => <th scope="col" key={series.name}>{series.name}</th>)}</tr></thead><tbody>{visual.categories.map((category, index) => <tr key={category}><th scope="row">{category}</th>{visual.series.map(series => <td key={series.name}>{series.values[index]}</td>)}</tr>)}</tbody></table></div>;
    const maximum = visual.unit.startsWith('Percentage') ? 100 : Math.ceil(Math.max(...visual.series.flatMap(series => series.values)) / 10) * 10;
    return <IeltsTaskOneChart diagram={{ ...visual, kind: visual.type === 'line' ? 'line' : 'grouped-bars', categoryLabel: visual.type === 'line' ? 'Year' : 'Transport', maximum }}/>;
}

export default function WritingPractice({ mock }) {
    const { user, loading } = useAuth();
    const actor = loading ? null : user?.id || 'guest';
    const revision = useMemo(() => writingRevision(mock), [mock]);
    return <WritingSession key={`${actor || 'opening'}:${mock.id}:${revision}`} mock={mock} actor={actor}/>;
}

function WritingSession({ mock, actor }) {
    const storageKey = writingStorageKey(actor, mock);
    const [ready, setReady] = useState(false), [attempt, setAttempt] = useState(null), [now, setNow] = useState(0);
    const [storageFailed, setStorageFailed] = useState(false), [recovered, setRecovered] = useState(''), [guestDraft, setGuestDraft] = useState(null);
    const [focusMode, setFocusMode] = useState(true), [largeText, setLargeText] = useState(false), [hideClock, setHideClock] = useState(false);
    const [confirm, setConfirm] = useState(''), [feedback, setFeedback] = useState(null), [feedbackError, setFeedbackError] = useState(''), [busy, setBusy] = useState(false);
    const [feedbackStorageFailed, setFeedbackStorageFailed] = useState(false);
    const request = useRef({ generation: 0, controller: null }), mounted = useRef(true), busyLock = useRef(false);
    const room = useRef(null), taskPane = useRef(null), submit = useRef(null), confirmation = useRef(null), heading = useRef(null), answer = useRef(null), feedbackHeading = useRef(null);
    const current = attempt?.activeTask || 'task1', task = mock[current], active = attempt && attempt.submittedAt === null;
    const remaining = attempt ? writingSeconds(attempt, now) : null;
    useExamRoom(Boolean(attempt) && focusMode, 'ielts');
    const wordCounts = { task1: writingWordCount(attempt?.task1), task2: writingWordCount(attempt?.task2) };
    const feedbackReady = wordCounts.task1 >= mock.task1.minimumWords && wordCounts.task2 >= mock.task2.minimumWords;
    const storageMessage = storageFailed ? 'Browser draft storage is unavailable. Keep this page open and copy your responses before leaving.' : 'Your responses recover after refresh in this tab, separately for each account and paper, for up to 24 hours. They are not saved as an account score or synced between devices.';

    useEffect(() => {
        mounted.current = true;
        return () => { mounted.current = false; request.current.generation++; request.current.controller?.abort(); };
    }, []);
    useEffect(() => {
        if (!storageKey) return;
        try {
            const restored = restoreWritingAttempt(sessionStorage.getItem(storageKey), mock);
            if (restored) { setAttempt(restored); setRecovered(restored.submittedAt === restored.deadline && restored.mode === 'timed' ? 'Your responses were recovered. The original deadline has passed, so this paper is in review.' : 'Your responses were recovered in this tab. The original timed deadline continues.'); }
            if (actor !== 'guest') setGuestDraft(restoreGuestWritingTransfer(sessionStorage.getItem(writingGuestTransferKey(mock)), mock));
        } catch { setStorageFailed(true); }
        setNow(Date.now()); setReady(true);
    }, [storageKey, mock, actor]);
    useEffect(() => {
        if (!ready || !attempt || !storageKey) return;
        try { sessionStorage.setItem(storageKey, saveWritingAttempt(mock, attempt)); }
        catch { setStorageFailed(true); }
    }, [attempt, ready, storageKey, mock]);
    useEffect(() => {
        const key = writingFeedbackStorageKey(actor, mock);
        if (!ready || !key || !attempt || attempt.submittedAt === null) return;
        try {
            const saved = restoreWritingFeedback(sessionStorage.getItem(key), actor, mock, attempt);
            if (saved) { setFeedback(saved); setRecovered('Your saved feedback was recovered with these exact responses. No new AI request or token charge was made.'); }
        } catch { setFeedbackStorageFailed(true); }
    }, [ready, actor, mock, attempt?.submittedAt, attempt?.task1, attempt?.task2]);
    useEffect(() => {
        if (!active || attempt.mode !== 'timed') return;
        const tick = () => { const time = Date.now(); setNow(time); setAttempt(value => settleWritingAttempt(value, time)); };
        tick(); const timer = setInterval(tick, 500);
        window.addEventListener('focus', tick); document.addEventListener('visibilitychange', tick);
        return () => { clearInterval(timer); window.removeEventListener('focus', tick); document.removeEventListener('visibilitychange', tick); };
    }, [active, attempt?.startedAt, attempt?.mode]);
    useEffect(() => {
        if (!attempt || !focusMode) return;
        const previous = document.body.style.overflow; document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = previous; };
    }, [Boolean(attempt), focusMode]);
    useEffect(() => {
        if (!attempt || !focusMode) return;
        const keyboard = event => {
            if (event.key === 'Escape') { event.preventDefault(); const menu = room.current?.querySelector('details[open]'); if (menu) { menu.open = false; menu.querySelector('summary')?.focus(); return; } if (confirm) { setConfirm(''); submit.current?.focus(); } else setFocusMode(false); }
            if (event.key !== 'Tab' || !room.current) return;
            const focusRoot = confirm ? confirmation.current?.closest('section') : room.current;
            if (!focusRoot) return;
            const nodes = [...focusRoot.querySelectorAll('button:not(:disabled), a[href], textarea:not(:disabled), input:not(:disabled), select:not(:disabled), summary, [tabindex="0"]')].filter(node => node.getClientRects().length);
            const first = nodes[0], last = nodes.at(-1); if (!first) return;
            if (!focusRoot.contains(document.activeElement)) { event.preventDefault(); (event.shiftKey ? last : first).focus(); }
            else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        };
        document.addEventListener('keydown', keyboard); return () => document.removeEventListener('keydown', keyboard);
    }, [Boolean(attempt), focusMode, confirm]);
    useEffect(() => { if (attempt) heading.current?.focus({ preventScroll: true }); }, [attempt?.startedAt]);
    useEffect(() => { if (active) answer.current?.focus({ preventScroll: true }); }, [current]);
    useEffect(() => { if (confirm) confirmation.current?.focus(); }, [confirm]);
    useEffect(() => { if (attempt?.submittedAt !== null) setConfirm(''); }, [attempt?.submittedAt]);
    useEffect(() => { if (feedback) feedbackHeading.current?.focus(); }, [feedback]);
    useEffect(() => {
        if (!(active && storageFailed || busy || feedback && feedbackStorageFailed)) return;
        const warn = event => { event.preventDefault(); event.returnValue = ''; }; window.addEventListener('beforeunload', warn);
        return () => window.removeEventListener('beforeunload', warn);
    }, [active, storageFailed, busy, Boolean(feedback), feedbackStorageFailed]);

    const start = mode => { setAttempt(newWritingAttempt(mock, mode)); setNow(Date.now()); setFeedback(null); setFeedbackError(''); setRecovered(''); setFocusMode(true); setHideClock(false); };
    const update = text => setAttempt(value => changeWritingAttempt(value, state => ({ ...state, [current]: text })));
    const chooseTask = id => {
        setAttempt(value => value ? { ...value, activeTask: id } : value);
        if (taskPane.current) taskPane.current.scrollTop = 0;
        if (focusMode) room.current?.scrollTo({ top: 0, behavior: 'auto' });
    };
    const reset = () => {
        if (busyLock.current) return;
        request.current.generation++; request.current.controller?.abort();
        try { sessionStorage.removeItem(storageKey); const key = writingFeedbackStorageKey(actor, mock); if (key) sessionStorage.removeItem(key); } catch { setStorageFailed(true); }
        setAttempt(null); setFeedback(null); setFeedbackError(''); setRecovered(''); setConfirm('');
    };
    const useGuestDraft = () => {
        if (!guestDraft || busyLock.current) return;
        request.current.generation++; request.current.controller?.abort(); setFeedback(null); setFeedbackError('');
        setAttempt(settleWritingAttempt(guestDraft)); setGuestDraft(null); setRecovered('You chose to use your guest responses for this account. The original deadline is unchanged.');
        try { sessionStorage.removeItem(writingGuestTransferKey(mock)); sessionStorage.removeItem(writingStorageKey('guest', mock)); } catch { setStorageFailed(true); }
    };
    const prepareSignIn = event => {
        try { sessionStorage.setItem(writingGuestTransferKey(mock), saveGuestWritingTransfer(mock, attempt)); }
        catch { event.preventDefault(); setFeedbackError('This browser cannot carry the guest draft through sign-in. Copy your responses before signing in.'); }
    };
    const copyResponses = async () => {
        try { await navigator.clipboard.writeText(`Task 1\n${attempt.task1}\n\nTask 2\n${attempt.task2}`); setRecovered('Both responses copied. Keep your own copy when leaving this tab.'); }
        catch { setRecovered('Copying was unavailable. Select the response text and copy it using your browser.'); }
    };
    const requestFeedback = async () => {
        if (busyLock.current || actor === 'guest' || !attempt || active) return;
        let body;
        try { body = readWritingSubmission({ setId: mock.id, task1: attempt.task1, task2: attempt.task2 }); }
        catch (error) { setFeedbackError(error.message); return; }
        busyLock.current = true; setBusy(true); setFeedbackError('');
        const controller = new AbortController(), generation = ++request.current.generation;
        request.current.controller = controller;
        try {
            const response = await authFetch('/api/ielts-writing-feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ setId: mock.id, ...body.answers }), signal: controller.signal });
            const value = await response.json();
            if (!response.ok) throw new Error(value.error || 'Feedback is unavailable. Your responses are preserved.');
            const accepted = readWritingFeedbackResponse(value, mock, body.answers);
            if (mounted.current && request.current.generation === generation) {
                setFeedback(accepted);
                try { sessionStorage.setItem(writingFeedbackStorageKey(actor, mock), saveWritingFeedback(actor, mock, attempt, accepted)); setFeedbackStorageFailed(false); }
                catch { setFeedbackStorageFailed(true); }
            }
        } catch (error) {
            if (mounted.current && request.current.generation === generation && !controller.signal.aborted) setFeedbackError(error.message || 'Feedback is unavailable. Your responses are preserved.');
        } finally {
            if (mounted.current && request.current.generation === generation) { busyLock.current = false; setBusy(false); request.current.controller = null; }
        }
    };
    const handoff = guestDraft && <aside className={styles.notice}><strong>Your guest draft is available.</strong><p>You explicitly carried responses from this paper through sign-in. Choose whether to use them for this account. A timed attempt retains its original deadline.{attempt && ' Using the guest draft will replace the current responses and review for this paper.'}</p><div className={styles.actions}><button className={styles.primary} type="button" onClick={useGuestDraft}>{attempt ? 'Replace with my guest responses' : 'Use my guest responses'}</button><button className={styles.secondary} type="button" onClick={() => { setGuestDraft(null); try { sessionStorage.removeItem(writingGuestTransferKey(mock)); } catch {} }}>Dismiss guest draft</button></div></aside>;

    if (!attempt) return <div className={styles.page} lang="en"><Link className={styles.back} href="/mock-exams/writing">← All Writing papers</Link><header className={styles.intro}><p className={styles.eyebrow}>IELTS ACADEMIC · ORIGINAL FOCUSED PRACTICE</p><h1>{mock.title}</h1><p>{mock.description}</p></header>{handoff}<section className={styles.instructions} aria-labelledby="writing-instructions"><h2 id="writing-instructions">Before you begin</h2><ul><li>Complete Task 1 and Task 2. Allow about 20 minutes for Task 1 and 40 minutes for Task 2.</li><li>Write at least 150 words for Task 1 and 250 words for Task 2. Task 2 contributes twice as much to the Writing assessment.</li><li>Timed mode runs continuously for 60 minutes. There is no pause, including while you use another tab or refresh. You may move between tasks before submitting.</li><li>Word counts are a guide. Write connected paragraphs and check your own answer before submission.</li></ul><p>{storageMessage}</p><p>Optional AI feedback requires sign-in and an available checker allowance. Its token cost is shown before you request it. It returns a provisional range and criterion feedback, never an official IELTS result. The self-check rubric is free.</p><div className={styles.actions}><button type="button" className={styles.primary} disabled={!ready} onClick={() => start('timed')}>Start 60-minute Writing</button><button type="button" className={styles.secondary} disabled={!ready} onClick={() => start('untimed')}>Start untimed Writing</button></div></section></div>;

    return <div className={styles.room} ref={room} lang="en" data-writing-status={active ? 'active' : 'review'} data-focus-mode={focusMode} data-large-text={largeText} role={focusMode ? 'dialog' : undefined} aria-modal={focusMode || undefined} aria-labelledby="writing-room-title">
        <header className={styles.toolbar}>
            <div className={styles.paperIdentity}><p className={styles.eyebrow}>IELTS ACADEMIC · WRITING</p><h1 id="writing-room-title" ref={heading} tabIndex={-1}>{mock.title}</h1></div>
            {active && remaining !== null ? <div className={styles.timer} data-urgent={remaining <= 300}><span role="timer" aria-label="Writing time remaining">{hideClock && remaining > 300 ? 'Timer running' : clock(remaining)}</span><button type="button" className={styles.quiet} aria-pressed={hideClock} onClick={() => setHideClock(value => !value)}>{hideClock ? 'Show clock' : 'Hide clock'}</button></div> : <span className={styles.modeLabel}>{active ? 'Untimed practice' : 'Response review'}</span>}
            <div className={styles.tools}>
                <details className={styles.examMenu}><summary>Help</summary><div className={styles.menuContent}><h2>Writing instructions</h2><p>Complete both tasks. Spend about 20 minutes on Task 1 and 40 minutes on Task 2. Task 2 contributes twice as much to the assessment.</p><p>Your responses are saved in this tab. In timed practice, the clock keeps running when you switch tasks or leave the page.</p></div></details>
                <details className={styles.examMenu}><summary>Settings</summary><div className={styles.menuContent}><button type="button" className={styles.secondary} aria-pressed={largeText} onClick={() => setLargeText(value => !value)}>Larger text</button><button type="button" className={styles.secondary} aria-pressed={focusMode} onClick={() => setFocusMode(value => !value)}>{focusMode ? 'Exit focus view' : 'Focus view'}</button></div></details>
            </div>
        </header>
        {(recovered || storageFailed) && <p className={styles.status} role="status">{storageFailed ? storageMessage : recovered}</p>}
        {handoff}
        {!active && <section className={styles.reviewHeader} id="review"><h2>{attempt.mode === 'timed' && attempt.submittedAt === attempt.deadline ? 'Time is up. Review your responses.' : 'Your Writing paper is submitted.'}</h2><p>Task 1: {wordCounts.task1} words · Task 2: {wordCounts.task2} words. Keep a copy of your writing before leaving this tab.</p></section>}
        <div className={styles.split}>
            <section className={styles.taskPane} ref={taskPane} aria-labelledby="writing-task-title"><div className={styles.taskHeading}><span className={styles.eyebrow}>{current === 'task1' ? 'WRITING TASK 1' : 'WRITING TASK 2'}</span><h2 id="writing-task-title">{task.title}</h2><p>You should spend about {task.suggestedMinutes} minutes on this task. Write at least {task.minimumWords} words.</p></div><p className={styles.taskPrompt}>{task.prompt}</p>{current === 'task1' && <WritingVisual visual={task.visual}/>}<p className={styles.taskNote}>Original FocusED practice material.</p></section>
            <section className={styles.responsePane} aria-label={current === 'task1' ? 'Task 1 response' : 'Task 2 response'}><div className={styles.responseTop}><label htmlFor="writing-response">Your response · {current === 'task1' ? 'Task 1' : 'Task 2'}</label><span aria-live="off">{wordCounts[current]} words</span></div><textarea ref={answer} id="writing-response" value={attempt[current]} readOnly={!active} maxLength={current === 'task1' ? 10000 : 16000} spellCheck={false} autoComplete="off" aria-describedby="writing-count-guidance" placeholder="Write your answer here…" onChange={event => update(event.target.value)}/><p className={styles.countHint} id="writing-count-guidance">{wordCounts[current] < task.minimumWords ? `${task.minimumWords - wordCounts[current]} more words to reach the suggested minimum.` : 'Minimum word count reached. Check accuracy, organisation and development as well as length.'}</p></section>
        </div>
        <nav className={styles.dock} aria-label="Writing tasks"><div className={styles.taskButtons}>{['task1', 'task2'].map((id, index) => <button type="button" key={id} className={styles.secondary} aria-current={current === id ? 'step' : undefined} onClick={() => chooseTask(id)}>Task {index + 1}<span>{wordCounts[id]} words</span></button>)}</div>{active ? <button ref={submit} type="button" className={styles.primary} onClick={() => setConfirm('submit')}>Finish Writing</button> : <button type="button" className={styles.secondary} onClick={copyResponses}>Copy both responses</button>}</nav>
        {confirm && <section className={styles.confirm} aria-label={confirm === 'submit' ? 'Confirm Writing submission' : 'Confirm Writing reset'}><h2 ref={confirmation} tabIndex={-1}>{confirm === 'submit' ? 'Finish and review both responses?' : 'Clear these responses and start over?'}</h2><p>{confirm === 'submit' ? `Task 1 has ${wordCounts.task1} words and Task 2 has ${wordCounts.task2}. Your responses become read-only after submission. The clock keeps running until you submit.` : 'Both responses and the current review will be removed from this tab.'}</p><div className={styles.actions}><button type="button" className={styles.secondary} onClick={() => { setConfirm(''); submit.current?.focus(); }}>{active ? 'Keep writing' : 'Keep these responses'}</button><button type="button" className={styles.primary} onClick={() => confirm === 'submit' ? setAttempt(value => settleWritingAttempt({ ...value, submittedAt: Math.min(Date.now(), value.deadline ?? Infinity) })) : reset()}>{confirm === 'submit' ? 'Submit Writing' : 'Clear and restart'}</button></div></section>}
        {!active && <div className={styles.reviewArea}><section className={styles.selfCheck} aria-labelledby="writing-self-check"><p className={styles.eyebrow}>REVIEW WITHOUT AI</p><h2 id="writing-self-check">Check the task, then your writing</h2><div className={styles.checkColumns}>{['task1', 'task2'].map((id, index) => <article key={id}><h3>Task {index + 1}</h3><ul>{mock[id].review.map(point => <li key={point}>{point}</li>)}</ul></article>)}</div><div className={styles.rubric}>{writingRubric.map(criterion => <article key={criterion.id}><h3>{criterion.label}</h3><p>{criterion.detail}</p></article>)}</div></section><section className={styles.feedback} aria-labelledby="writing-feedback-heading"><p className={styles.eyebrow}>OPTIONAL · PROVISIONAL FEEDBACK</p><h2 id="writing-feedback-heading" ref={feedbackHeading} tabIndex={-1}>{feedback ? `Estimated study range: ${band(feedback.estimateRange[0])}–${band(feedback.estimateRange[1])}` : 'Get feedback you can use to revise'}</h2><p>The token cost below and one available checker allowance are used after validated feedback. An AI estimate is not an official IELTS band or an examiner’s judgement. No result is saved as a qualification score.</p><AICost feature="writing" />{!feedbackReady && <p className={styles.status}>Write at least 150 words for Task 1 and 250 words for Task 2 to request an estimate. You can use the self-check rubric now.</p>}{feedbackError && <p role="alert" className={styles.error}>{feedbackError}</p>}{actor === 'guest' ? <div><p>Sign in to request estimated feedback. Your guest responses can be brought into this paper after sign-in only when you confirm.</p><Link className={styles.primary} href={'/login?next=' + encodeURIComponent('/mock-exams/writing/' + mock.id + '#review')} onClick={prepareSignIn}>Sign in for estimated feedback →</Link></div> : !feedback && <button type="button" className={styles.primary} disabled={busy || !feedbackReady} onClick={requestFeedback}>{busy ? 'Reviewing your writing…' : 'Request estimated feedback'}</button>}{feedback && <div className={styles.feedbackResult}><p className={styles.notice}>{feedback.notice}</p>{feedbackStorageFailed && <p className={styles.error} role="status">Feedback could not be saved in this tab. Copy it before leaving; refreshing may lose this result. No automatic repeat request will be made.</p>}{feedback.allowanceWarning && <p className={styles.error} role="status">{feedback.allowanceWarning}</p>}<p>{feedback.overallFeedback}</p>{feedback.tasks.map((result, index) => <article key={result.taskId}><h3>Task {index + 1} · estimated range {band(result.estimateRange[0])}–{band(result.estimateRange[1])}</h3><p>{result.summary}</p><div className={styles.criteria}>{result.criteria.map(criterion => <section key={criterion.id}><h4>{criterion.label}<span>{band(criterion.band)}</span></h4><p>{criterion.feedback}</p><blockquote>{criterion.evidence}</blockquote></section>)}</div><h4>Next steps</h4><ul>{result.nextSteps.map(step => <li key={step}>{step}</li>)}</ul></article>)}</div>}</section><footer className={styles.reviewActions}><Link className={styles.secondary} href="/mock-exams/ielts">IELTS practice centre</Link><Link className={styles.secondary} href="/exam-prep/ielts?subject=focused-international-v1-subject-ielts-academic-writing&view=study">Study Writing skills →</Link><button type="button" className={styles.secondary} disabled={busy} onClick={() => setConfirm('reset')}>Start again</button></footer></div>}
    </div>;
}
