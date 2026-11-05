'use client';
import { useEffect, useRef, useState } from 'react';
import { canManageClassroom } from '../lib/classroom-controls.mjs';
import { eligibleLessonStudents, initialLessonBoard, LESSON_BOARD_LIMITS, lessonBoardScope, lessonTimer, pickLessonStudent, restoreLessonBoard, saveLessonBoard, timerMilliseconds } from '../lib/lesson-board.mjs';
import styles from './classroom-lesson-board.module.css';

const clock = milliseconds => {
    const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
    return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
};

export default function ClassroomLessonBoard({ classroom, user, onAssessments }) {
    const scope = lessonBoardScope(classroom?.id, user?.id);
    const allowed = canManageClassroom(classroom, user);
    const storageKey = `focused_lesson_board_v1:${scope}`;
    const [saved, setSaved] = useState({ scope: '', board: initialLessonBoard() });
    const [now, setNow] = useState(0);
    const [editing, setEditing] = useState(true);
    const [presenting, setPresenting] = useState(false);
    const [storageUnavailable, setStorageUnavailable] = useState(false);
    const [notice, setNotice] = useState('');
    const [confirmReset, setConfirmReset] = useState(false);
    const [excluded, setExcluded] = useState([]);
    const [picked, setPicked] = useState([]);
    const [chosenId, setChosenId] = useState(null);
    const root = useRef(null);
    const presentButton = useRef(null);
    const loaded = allowed && saved.scope === scope;
    const board = loaded ? saved.board : initialLessonBoard();
    const roster = eligibleLessonStudents(classroom?.students);
    const candidates = eligibleLessonStudents(roster, excluded, picked);
    const included = eligibleLessonStudents(roster, excluded);
    const chosen = included.find(student => (student.userId ?? student.user_id) === chosenId);
    const remaining = timerMilliseconds(board.timer, now);

    useEffect(() => {
        setEditing(true); setPresenting(false); setExcluded([]); setPicked([]); setChosenId(null); setNotice(''); setConfirmReset(false);
        if (!allowed || !scope) { setSaved({ scope: '', board: initialLessonBoard() }); return; }
        let restored = null;
        try { restored = restoreLessonBoard(localStorage.getItem(storageKey), scope, Date.now()); setStorageUnavailable(false); }
        catch { setStorageUnavailable(true); }
        setNow(Date.now()); setSaved({ scope, board: restored || initialLessonBoard() });
    }, [scope, allowed, storageKey]);
    useEffect(() => {
        if (!loaded) return;
        try { localStorage.setItem(storageKey, saveLessonBoard(saved.board, scope, Date.now())); setStorageUnavailable(false); }
        catch { setStorageUnavailable(true); }
    }, [loaded, saved, scope, storageKey]);
    useEffect(() => {
        if (!loaded) return;
        const update = () => {
            const time = Date.now(); setNow(time);
            setSaved(current => {
                if (current.scope !== scope) return current;
                const timer = lessonTimer(current.board.timer, 'tick', { now: time, minutes: current.board.minutes });
                return timer === current.board.timer ? current : { ...current, board: { ...current.board, timer } };
            });
        };
        update();
        const timer = window.setInterval(update, 1000);
        window.addEventListener('focus', update); document.addEventListener('visibilitychange', update);
        return () => { window.clearInterval(timer); window.removeEventListener('focus', update); document.removeEventListener('visibilitychange', update); };
    }, [loaded, scope]);
    useEffect(() => {
        const changed = () => { if (presenting && document.fullscreenElement !== root.current) setPresenting(false); };
        document.addEventListener('fullscreenchange', changed);
        return () => document.removeEventListener('fullscreenchange', changed);
    }, [presenting]);
    useEffect(() => {
        if (!presenting) return;
        const previousFocus = document.activeElement;
        const previousOverflow = document.body?.style.overflow;
        if (document.body) document.body.style.overflow = 'hidden';
        presentButton.current?.focus();
        const keydown = event => {
            if (event.key === 'Escape') {
                event.preventDefault(); setPresenting(false);
                if (document.fullscreenElement === root.current) document.exitFullscreen().catch(() => {});
            }
            if (event.key !== 'Tab') return;
            const focusable = Array.from(root.current?.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), summary, [tabindex="0"]') || []).filter(node => node.getClientRects().length);
            const first = focusable[0], last = focusable.at(-1);
            if (!first) { event.preventDefault(); root.current?.focus(); return; }
            if (!root.current.contains(document.activeElement)) { event.preventDefault(); (event.shiftKey ? last : first).focus(); }
            else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        };
        document.addEventListener('keydown', keydown);
        return () => {
            document.removeEventListener('keydown', keydown);
            if (document.body) document.body.style.overflow = previousOverflow;
            const target = presentButton.current || previousFocus;
            if (target?.isConnected) target.focus();
        };
    }, [presenting]);

    const changeBoard = change => {
        if (!loaded) return;
        setSaved(current => current.scope !== scope ? current : { ...current, board: { ...current.board, ...change } });
    };
    const timerAction = action => {
        if (!loaded) return;
        const time = Date.now(); setNow(time); setConfirmReset(false);
        setSaved(current => current.scope !== scope ? current : { ...current, board: { ...current.board, timer: lessonTimer(current.board.timer, action, { minutes: current.board.minutes, now: time }) } });
    };
    const setMinutes = value => {
        const minutes = Number(value);
        if (board.timer.status === 'running' || !Number.isInteger(minutes) || minutes < 1 || minutes > 120) return;
        changeBoard({ minutes, timer: lessonTimer(board.timer, 'reset', { minutes }) }); setConfirmReset(false);
    };
    const present = async () => {
        if (presenting) {
            setPresenting(false);
            if (document.fullscreenElement === root.current) await document.exitFullscreen().catch(() => {});
            return;
        }
        setPresenting(true); setEditing(false); setNotice('');
        if (root.current?.requestFullscreen) await root.current.requestFullscreen().catch(() => setNotice('Presentation view is open. Browser fullscreen is unavailable.'));
    };
    const pick = () => {
        if (!loaded) return;
        const student = pickLessonStudent(roster, excluded, picked);
        if (!student) return;
        const id = student.userId ?? student.user_id;
        setPicked(current => [...current, id]); setChosenId(id);
    };

    if (!allowed) return null;
    if (!loaded) return <p role="status">Opening your lesson board…</p>;
    return <section ref={root} tabIndex={-1} role={presenting ? 'dialog' : undefined} aria-modal={presenting ? true : undefined} className={`${styles.board} ${presenting ? styles.presenting : ''}`} aria-labelledby="lesson-board-title" data-lesson-board="ready">
        <header className={styles.header}>
            <div><p className={styles.eyebrow}>Teacher tool</p><h2 id="lesson-board-title">{presenting ? classroom.name : 'Lesson board'}</h2><p className={styles.description}>Share your screen to show the task and timer. Student devices do not update automatically.</p></div>
            <div className={styles.actions}>
                {!presenting && <button type="button" className="btn btn-outline btn-sm" aria-expanded={editing} onClick={() => setEditing(value => !value)}>{editing ? 'Hide editor' : 'Edit lesson'}</button>}
                <button ref={presentButton} type="button" className="btn btn-primary btn-sm" onClick={present}>{presenting ? 'Exit presentation' : 'Present board'}</button>
            </div>
        </header>
        {notice && <p role="status" className={styles.notice}>{notice}</p>}
        {!presenting && <p className={styles.storage}>{storageUnavailable ? 'Browser storage is unavailable. Keep this tab open to retain your board.' : 'Your board and timer are saved in this browser for this classroom. Student picks reset when you leave.'}</p>}
        {editing && !presenting && <form className={styles.editor} onSubmit={event => { event.preventDefault(); setEditing(false); }}>
            <label>Learning goal<input className="form-input" value={board.goal} maxLength={LESSON_BOARD_LIMITS.goal} onChange={event => changeBoard({ goal: event.target.value })} placeholder="By the end, we can…" /></label>
            <label className={styles.wide}>Current task<textarea className="form-input" rows={4} value={board.task} maxLength={LESSON_BOARD_LIMITS.task} onChange={event => changeBoard({ task: event.target.value })} placeholder="Write the steps, resources and what students should produce." /></label>
            <label>Success criteria<textarea className="form-input" rows={3} value={board.success} maxLength={LESSON_BOARD_LIMITS.success} onChange={event => changeBoard({ success: event.target.value })} placeholder="A successful response will…" /></label>
            <label>Wrap-up question<textarea className="form-input" rows={3} value={board.reflection} maxLength={LESSON_BOARD_LIMITS.reflection} onChange={event => changeBoard({ reflection: event.target.value })} placeholder="What can we explain or check before leaving?" /></label>
            <div className={`${styles.actions} ${styles.wide}`}><button type="submit" className="btn btn-primary btn-sm">Show lesson</button><span>Use class assessments when you need saved individual responses.</span></div>
        </form>}
        <div className={styles.layout}>
            <div className={styles.lesson}>
                <article className={styles.goal}><p className={styles.eyebrow}>Learning goal</p><h3>{board.goal || 'What are we learning today?'}</h3></article>
                <article className={styles.task}><h3>Current task</h3><p>{board.task || 'Add a clear task in the lesson editor, then present this board to the class.'}</p></article>
                {board.success && <article className={styles.criteria}><h3>Success looks like</h3><p>{board.success}</p></article>}
                {board.reflection && <article className={styles.reflection}><h3>Before we finish</h3><p>{board.reflection}</p><span>Discuss together or answer in your work. This board does not collect responses.</span></article>}
            </div>
            <aside className={styles.tools}>
                <section className={styles.timer} aria-labelledby="lesson-timer-title">
                    <h3 id="lesson-timer-title">Focus time</h3>
                    <p className={styles.clock} aria-label="Focus time remaining" role="timer" data-finished={board.timer.status === 'finished'}>{clock(remaining)}</p>
                    <p className={styles.timerState} role="status">{({ ready: 'Ready when you are', running: 'Time to focus', paused: 'Timer paused', finished: 'Time is up — check your work' })[board.timer.status]}</p>
                    {!presenting && <label className={styles.duration}>Minutes<input className="form-input" type="number" min="1" max="120" step="1" value={board.minutes} disabled={board.timer.status === 'running'} onChange={event => setMinutes(event.target.value)} /></label>}
                    <div className={styles.actions}><button type="button" className="btn btn-primary btn-sm" onClick={() => timerAction(board.timer.status === 'running' ? 'pause' : 'start')}>{board.timer.status === 'running' ? 'Pause timer' : board.timer.status === 'paused' ? 'Resume timer' : board.timer.status === 'finished' ? 'Start timer again' : 'Start timer'}</button><button type="button" className="btn btn-outline btn-sm" onClick={() => board.timer.status === 'running' || board.timer.status === 'paused' ? setConfirmReset(true) : timerAction('reset')}>Reset timer</button></div>
                    {confirmReset && <div className={styles.confirm}><p>Reset the timer to {board.minutes} minutes?</p><div className={styles.actions}><button type="button" className="btn btn-outline btn-sm" onClick={() => timerAction('reset')}>Confirm timer reset</button><button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmReset(false)}>Keep timer</button></div></div>}
                </section>
                <section className={styles.picker} aria-labelledby="lesson-picker-title">
                    <h3 id="lesson-picker-title">Hear from everyone</h3>
                    <div className={styles.chosen} aria-live="polite" aria-atomic="true">{chosen?.name || (included.length ? 'Who will explain their thinking?' : 'Choose students to include.')}</div>
                    <p className={styles.pickerCount}>{candidates.length} of {included.length} students left in this round</p>
                    <div className={styles.actions}><button type="button" className="btn btn-primary btn-sm" disabled={!candidates.length} onClick={pick}>Pick a student</button><button type="button" className="btn btn-outline btn-sm" disabled={!picked.length} onClick={() => { setPicked([]); setChosenId(null); }}>Start a new round</button></div>
                    {!presenting && <details className={styles.roster}><summary>Who is here? ({included.length} included)</summary>{roster.length ? <div>{roster.map(student => {
                        const id = student.userId ?? student.user_id;
                        return <label key={id}><input type="checkbox" checked={!excluded.includes(id)} onChange={event => setExcluded(current => event.target.checked ? current.filter(value => value !== id) : [...current, id])} />{student.name}</label>;
                    })}</div> : <p>No students are enrolled in this classroom yet.</p>}<p>Only included students are picked. Nobody repeats until you start a new round.</p></details>}
                </section>
            </aside>
        </div>
        {!presenting && <footer className={styles.footer}><p>Need to save each student’s understanding?</p><button type="button" className="btn btn-outline btn-sm" onClick={onAssessments}>Open class assessments →</button></footer>}
    </section>;
}
