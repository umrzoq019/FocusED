'use client';
import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import SelectionHighlightPopup from './SelectionHighlightPopup';
import { supabase } from '../lib/supabase';
import { prepHref } from '../lib/prep-navigation.mjs';
import { SAT_SECTIONS, SAT_CALCULATOR_URL, loadSatModule, satAttemptKey, createSatAttempt, restoreSatAttempt, satSecondsRemaining, satAttemptExpired, closeSatAttempt, satResult, satAnswerCorrect, satNumericValue, satPromptBlocks } from '../lib/sat-module.mjs';
import styles from './sat-module.module.css';

const StudyMath = dynamic(() => import('./StudyMath'));
const EmbeddedDesmos = dynamic(() => import('./EmbeddedDesmos'), { ssr: false });
const clock = seconds => `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
function HighlightedPrompt({ text, highlight }) {
    const index = highlight ? text.indexOf(highlight) : -1;
    return index < 0 ? <StudyMath text={text}/> : <><StudyMath text={text.slice(0,index)}/><mark><StudyMath text={highlight}/></mark><StudyMath text={text.slice(index+highlight.length)}/></>;
}
function Module({ actor, section, memory }) {
    const info = SAT_SECTIONS[section], key = satAttemptKey(actor,section);
    const [questions,setQuestions] = useState([]), [error,setError] = useState(''), [retry,setRetry] = useState(0), [loading,setLoading] = useState(true);
    const [attempt,setAttempt] = useState(null), [now,setNow] = useState(0), [storageFailed,setStorageFailed] = useState(false);
    const [finish,setFinish] = useState(false), [reset,setReset] = useState(false), [hideClock,setHideClock] = useState(false), [selection,setSelection] = useState('');
    const [calculatorOpen,setCalculatorOpen] = useState(false), [popupSelection,setPopupSelection] = useState(null);
    const calculatorButton = useRef(null);
    const heading = useRef(null), prompt = useRef(null), finishHeading = useRef(null);
    useEffect(() => {
        const controller = new AbortController();
        setLoading(true); setError(''); setQuestions([]); setAttempt(null);
        loadSatModule(supabase,section,controller.signal).then(items => {
            if (controller.signal.aborted) return;
            let restored=restoreSatAttempt(memory[section],items);
            if (key) { try { restored=restoreSatAttempt(localStorage.getItem(key),items) || restored; } catch { setStorageFailed(true); } }
            setQuestions(items); setAttempt(restored); setNow(Date.now()); setLoading(false);
        }).catch(failure => { if (!controller.signal.aborted) { setError(failure.message); setLoading(false); } });
        return () => controller.abort();
    },[key,section,retry,memory]);
    useEffect(() => {
        if (!attempt) return;
        const raw=JSON.stringify(attempt);memory[section]=raw;
        if(key) { try { localStorage.setItem(key,raw); } catch { setStorageFailed(true); } }
    },[attempt,key,memory,section]);
    useEffect(() => {
        if (attempt?.status !== 'active' || attempt.mode !== 'timed') return;
        const tick=() => {
            const time=Date.now(); setNow(time);
            setAttempt(value => satAttemptExpired(value,time) ? closeSatAttempt(value,time) : value);
        };
        tick(); const timer=setInterval(tick,500);
        return () => clearInterval(timer);
    },[attempt?.startedAt,attempt?.status,attempt?.mode]);
    useEffect(() => { setSelection(''); setPopupSelection(null); heading.current?.focus(); },[attempt?.index,attempt?.startedAt]);
    useEffect(() => { if(finish)finishHeading.current?.focus(); },[finish]);
    const active=attempt?.status === 'active', question=questions[attempt?.index || 0];
    const remaining=attempt ? satSecondsRemaining(attempt,now) : null;
    const update=change => setAttempt(value => {
        if (!value || value.status !== 'active') return value;
        return satAttemptExpired(value) ? closeSatAttempt(value) : change(value);
    });
    const changeAnswer = answer => update(value => ({...value,answers:{...value.answers,[question.id]:answer}}));
    const move = index => { setFinish(false); setAttempt(value => ({...value,index})); };
    const selectedText = () => {
        const selected=window.getSelection();
        const text=selected?.toString() || '';
        const valid = selected?.rangeCount && selected?.anchorNode && selected?.focusNode && prompt.current?.contains(selected.anchorNode) && prompt.current?.contains(selected.focusNode) && text.trim().length > 1 && text.length <= 500 && question?.prompt.includes(text);
        setSelection(valid ? text : '');
        const rect = valid ? selected.getRangeAt(0).getBoundingClientRect() : null;
        setPopupSelection(valid ? { text, anchor: { left: rect.left, top: rect.top, bottom: rect.bottom, width: rect.width } } : null);
    };
    const highlightSelection = () => { if (!selection) return; update(value => ({...value,highlights:{...value.highlights,[question.id]:selection}})); window.getSelection()?.removeAllRanges(); setSelection(''); setPopupSelection(null); };
    useEffect(() => {
        if (!popupSelection) return;
        const clear = () => setPopupSelection(null);
        const pointer = event => { if (!event.target.closest?.('[data-selection-popup]') && !prompt.current?.contains(event.target)) clear(); };
        const keyboard = event => { if (event.key === 'Escape') clear(); };
        document.addEventListener('scroll', clear, true); document.addEventListener('pointerdown', pointer); document.addEventListener('keydown', keyboard);
        return () => { document.removeEventListener('scroll', clear, true); document.removeEventListener('pointerdown', pointer); document.removeEventListener('keydown', keyboard); };
    }, [popupSelection]);
    const start = mode => { setNow(Date.now()); setAttempt(createSatAttempt(questions,mode)); setFinish(false); setReset(false); };
    const discard = () => {
        delete memory[section];
        if (key) { try { localStorage.removeItem(key); } catch { setStorageFailed(true); } }
        setAttempt(null); setReset(false); setFinish(false); setSelection('');
    };
    if (loading) return <p className={styles.notice} role="status">Loading the published {info.label} module…</p>;
    if (error) return <div className={styles.notice} role="alert"><p>{error}</p><button className={styles.button} onClick={() => setRetry(value => value+1)}>Retry module</button></div>;
    if (!attempt) return <div className={styles.intro}>
        <div><span className={styles.eyebrow}>Original FocusED module practice</span><h3>{info.label}: one module</h3><p>{info.count} questions · {info.minutes} minutes in timed mode. Practise the existing SAT domains with multiple-choice{section === 'math' ? ' and student-produced numeric responses' : ' questions'}.</p></div>
        <ul><li>Timed mode runs continuously, including when you leave this tab. Answers close when time expires.</li><li>Mark questions for review, highlight a passage and revisit answers before submitting. Worked explanations appear after submission.</li><li>This is one original, uncalibrated module, not a full adaptive SAT. Results are raw practice marks; no scaled SAT score is predicted.</li></ul>
        {section === 'math' && <p>The Calculator button opens the official Desmos SAT calculator inside this module. You can also <a href={SAT_CALCULATOR_URL} target="_blank" rel="noopener noreferrer">open the official Desmos SAT calculator ↗</a> in a separate tab. Your timer continues while you use it.</p>}
        <div className={styles.actions}><button className={styles.primary} onClick={() => start('timed')}>Start {info.minutes}-minute module</button><button className={styles.button} onClick={() => start('study')}>Start untimed practice</button></div>
        <p className={styles.small}>{key ? 'This attempt resumes for your account on this browser. It is not synced between devices.' : 'Guest attempts stay in this session. Sign in to resume on this browser.'}</p>
    </div>;
    const results = !active ? satResult(questions,attempt) : null;
    return <div className={styles.workspace} data-sat-module={section} data-attempt-status={attempt.status}>
        <header className={styles.toolbar}><div><strong>{info.label}</strong><span>{active ? attempt.mode === 'timed' ? 'Timed module' : 'Untimed practice' : 'Module review'} · Original FocusED questions</span></div>
            {active && remaining !== null && <div className={styles.timer} data-urgent={remaining <= 300}><span aria-label="Time remaining">{hideClock && remaining > 300 ? 'Timer running' : clock(remaining)}</span><button className={styles.textButton} onClick={() => setHideClock(value => !value)}>{hideClock ? 'Show timer' : 'Hide timer'}</button></div>}
            {section === 'math' && <><button type="button" ref={calculatorButton} className={styles.button} aria-expanded={calculatorOpen} onClick={() => setCalculatorOpen(value => !value)}>Calculator</button><a className={styles.textButton} href={SAT_CALCULATOR_URL} target="_blank" rel="noopener noreferrer">Desmos calculator ↗</a></>}
        </header>
        {!active && <div className={styles.results} role="status"><h3>{results.correct} / {results.total} correct</h3><p>{results.answered} answered · {results.unanswered} unanswered. {attempt.mode === 'timed' && attempt.endedAt >= attempt.deadline ? 'Time expired; your answers were submitted automatically. ' : ''}Raw practice marks, not a scaled SAT score.</p><dl>{Object.entries(results.byDomain).map(([domain,value]) => <div key={domain}><dt>{domain.replaceAll('-',' ')}</dt><dd>{value.correct}/{value.total}</dd></div>)}</dl></div>}
        <div className={styles.columns}>
            <aside className={styles.navigator} aria-label="Module questions"><p>Question navigator</p><div>{questions.map((item,index) => <button className={styles.number} data-current={index === attempt.index} data-answered={Boolean(attempt.answers[item.id]?.trim())} key={item.id} onClick={() => move(index)} aria-current={index === attempt.index ? 'step' : undefined} aria-label={`Question ${index+1}${attempt.answers[item.id]?.trim() ? ', answered' : ', unanswered'}${attempt.flags[item.id] ? ', marked for review' : ''}`}>{index+1}{attempt.flags[item.id] && <span aria-hidden="true">•</span>}</button>)}</div><p className={styles.small}>Filled: answered · Dot: marked for review</p><p>{Object.values(attempt.answers).filter(value => value.trim()).length}/{questions.length} answered</p></aside>
            <article className={styles.question}>
                <div className={styles.questionTop}><h3 ref={heading} tabIndex={-1}>Question {attempt.index+1} of {questions.length}</h3><button className={styles.button} aria-pressed={Boolean(attempt.flags[question.id])} disabled={!active} onClick={() => update(value => ({...value,flags:{...value.flags,[question.id]:!value.flags[question.id]}}))}>{attempt.flags[question.id] ? 'Marked for review' : 'Mark for review'}</button></div>
                <div className={styles.prompt} ref={prompt} onMouseUp={selectedText} onKeyUp={selectedText} tabIndex={0}>{satPromptBlocks(question.prompt).map((block,index)=>block.type==='table' ? <div className={styles.tableScroll} key={index}><table><caption>Question data</caption><thead><tr>{block.headers.map((cell,column)=><th key={column} scope="col"><StudyMath text={cell}/></th>)}</tr></thead><tbody>{block.rows.map((row,rowIndex)=><tr key={rowIndex}>{row.map((cell,column)=>column===0?<th key={column} scope="row"><StudyMath text={cell}/></th>:<td key={column}><StudyMath text={cell}/></td>)}</tr>)}</tbody></table></div> : <span key={index}><HighlightedPrompt text={block.text} highlight={attempt.highlights[question.id]}/></span>)}</div>
                <div className={styles.highlightTools}><button className={styles.textButton} disabled={!active || !selection} onClick={highlightSelection}>Highlight selection</button>{attempt.highlights[question.id] && <button className={styles.textButton} disabled={!active} onClick={() => update(value => ({...value,highlights:{...value.highlights,[question.id]:''}}))}>Clear highlight</button>}<span>Select up to 500 characters in the passage to highlight one phrase.</span></div>
                {question.format === 'choice' ? <fieldset className={styles.choices}><legend>Your answer</legend>{question.choices.map((choice,index) => { const letter=String.fromCharCode(65+index); return <label key={letter} data-selected={attempt.answers[question.id] === letter}><input type="radio" name={`sat-${question.id}`} value={letter} checked={attempt.answers[question.id] === letter} disabled={!active} onChange={() => changeAnswer(letter)}/><b>{letter}</b><span><StudyMath text={choice}/></span></label>; })}</fieldset> : <div className={styles.numeric}><label htmlFor={`answer-${question.id}`}>Your numeric answer</label><input id={`answer-${question.id}`} type="text" inputMode="text" autoComplete="off" maxLength={20} disabled={!active} value={attempt.answers[question.id] || ''} onChange={event => changeAnswer(event.target.value)} aria-describedby="sat-numeric-help"/><p id="sat-numeric-help">Enter a number, decimal or fraction (for example 7, 0.5 or 1/2). Do not enter units or an equation.</p>{Boolean(attempt.answers[question.id]?.trim()) && satNumericValue(attempt.answers[question.id]) === null && <p role="status">Use a number or a fraction with a nonzero denominator.</p>}</div>}
                {active && attempt.answers[question.id] && <button className={styles.textButton} onClick={() => changeAnswer('')}>Clear answer</button>}
                {!active && <section className={styles.solution}><h4>{satAnswerCorrect(question,attempt.answers[question.id] || '') ? 'Correct' : attempt.answers[question.id]?.trim() ? 'Review your answer' : 'Not answered'} · {question.skill}</h4><p><strong>Answer: <StudyMath text={question.correct}/></strong>{question.format === 'choice' && <> — <StudyMath text={question.choices[question.correct.charCodeAt(0)-65]}/></>}</p><p><StudyMath text={question.explanation}/></p><a href={prepHref('sat',`focused-international-v1-subject-${question.subjectKey}`,question.unitId,'study')}>Study this domain</a></section>}
                <footer className={styles.actions}><button className={styles.button} disabled={attempt.index === 0} onClick={() => move(attempt.index-1)}>Previous</button>{attempt.index < questions.length-1 && <button className={styles.primary} onClick={() => move(attempt.index+1)}>Next question</button>}{active && <button className={styles.button} onClick={() => setFinish(true)}>Review and submit</button>}</footer>
            </article>
        </div>
        {finish && active && <section className={styles.confirm} role="region" aria-label="Confirm module submission"><h4 ref={finishHeading} tabIndex={-1}>Ready to submit?</h4><p>{questions.length-Object.values(attempt.answers).filter(value => value.trim()).length} unanswered · {Object.values(attempt.flags).filter(Boolean).length} marked for review. Submitting closes all answers and opens the worked explanations.</p><div className={styles.actions}><button className={styles.primary} onClick={() => { setAttempt(value => closeSatAttempt(value)); setFinish(false); }}>Submit module</button><button className={styles.button} onClick={() => setFinish(false)}>Keep working</button></div></section>}
        <div className={styles.bottom}><p className={styles.small}>{key && !storageFailed ? 'Saved for your account on this browser; not synced between devices.' : key ? 'Browser storage is unavailable. Keep this session open to retain your attempt.' : 'Guest attempt: retained only in this session.'}</p><button className={styles.textButton} onClick={() => setReset(true)}>Start over</button></div>
        {reset && <section className={styles.confirm} aria-label="Confirm attempt reset"><p>Start over and remove this saved attempt? Your current answers and review will be cleared.</p><div className={styles.actions}><button className={styles.button} onClick={discard}>Clear this attempt</button><button className={styles.button} onClick={() => setReset(false)}>Keep this attempt</button></div></section>}
        {active && popupSelection && <SelectionHighlightPopup selection={popupSelection} onHighlight={highlightSelection} onDismiss={() => setPopupSelection(null)}/>}
        {section === 'math' && <EmbeddedDesmos open={calculatorOpen} onClose={() => setCalculatorOpen(false)} returnFocusRef={calculatorButton}/>}
        <p className={styles.small}>For full official adaptive practice and a representative score report, use <a href="https://satsuite.collegeboard.org/practice/practice-tests/bluebook" target="_blank" rel="noopener noreferrer">College Board Bluebook ↗</a>. FocusED is independent of College Board and Desmos.</p>
    </div>;
}

export default function SatModulePractice({ actor='guest', section }) {
    const [selected,setSelected] = useState('reading-writing');
    const memory=useRef({actor,attempts:{}});
    if(memory.current.actor!==actor)memory.current={actor,attempts:{}};
    const current=Object.hasOwn(SAT_SECTIONS,section) ? section : selected;
    return <section className={styles.shell} aria-label="SAT module practice"><div className={styles.heading}><span className={styles.eyebrow}>Exam environment</span><h2>Practise a SAT module</h2><p>Work in a focused question view, then review every answer and its method.</p></div>{!section && <div className={styles.actions} aria-label="Choose SAT section">{Object.entries(SAT_SECTIONS).map(([value,info]) => <button key={value} className={styles.button} aria-pressed={current === value} onClick={() => setSelected(value)}>{info.label}</button>)}</div>}<Module key={`${actor}:${current}`} actor={actor} section={current} memory={memory.current.attempts}/></section>;
}
