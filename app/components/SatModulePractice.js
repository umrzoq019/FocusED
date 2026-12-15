'use client';
import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import SelectionHighlightPopup from './SelectionHighlightPopup';
import AskFocusedAI from './AskFocusedAI';
import useExamRoom from '../lib/useExamRoom';
import { supabase } from '../lib/supabase';
import { prepHref } from '../lib/prep-navigation.mjs';
import { SAT_SECTIONS, SAT_CALCULATOR_URL, loadSatModule, satAttemptKey, createSatAttempt, restoreSatAttempt, satSecondsRemaining, satAttemptExpired, closeSatAttempt, satResult, satAnswerCorrect, satNumericValue, satPromptBlocks, satReadingParts, toggleSatElimination } from '../lib/sat-module.mjs';
import { saveResult } from '../lib/practice-history.mjs';
import { recordPracticeRecall } from '../lib/practice-recall.mjs';
import PracticeReportButton from '../mock-exams/report/PracticeReportButton';
import { satReportItems } from '../lib/practice-report.mjs';
import { normalizeDomain, recordSkills } from '../lib/skill-progress.mjs';
import styles from './sat-module.module.css';

const StudyMath = dynamic(() => import('./StudyMath'));
const SatReferenceSheet = dynamic(() => import('./SatReferenceSheet'));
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
    const [menuOpen,setMenuOpen] = useState(false), [directionsOpen,setDirectionsOpen] = useState(false), [referenceOpen,setReferenceOpen] = useState(false), [notesOpen,setNotesOpen] = useState(false), [moreOpen,setMoreOpen] = useState(false), [eliminateMode,setEliminateMode] = useState(false), [immersive,setImmersive] = useState(true);
    const room = useRef(null), menuHeading = useRef(null), referenceButton = useRef(null);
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
    const previousStatus = useRef(null);
    useEffect(() => {
        const status = attempt?.status ?? null;
        if (previousStatus.current === 'active' && status && status !== 'active' && questions?.length) {
            const outcome = satResult(questions, attempt);
            try { saveResult(localStorage, actor || 'guest', 'sat-bank-' + section, { correct: outcome.correct, total: outcome.total, mode: attempt.mode }); } catch { /* storage unavailable */ }
            try { recordSkills(localStorage, actor || 'guest', section === 'math' ? 'math' : 'rw', outcome.byDomain); } catch { /* storage unavailable */ }
            try {
                const byId = attempt.answers;
                const kind = section === 'math' ? 'math' : 'rw';
                recordPracticeRecall(localStorage, actor, questions.filter(question => byId[question.id]?.trim() && !satAnswerCorrect(question, byId[question.id])).map(question => ({
                    kind, questionId: question.id, domain: normalizeDomain(kind, question.unitKey),
                    question: question.prompt, answer: byId[question.id], solution: question.correct + '\n\n' + question.explanation,
                })), attempt.endedAt);
            } catch { /* storage unavailable */ }
        }
        previousStatus.current = status;
    }, [attempt?.status]);
    const active=attempt?.status === 'active', question=questions[attempt?.index || 0];
    useExamRoom(Boolean(active && immersive), 'sat');
    useEffect(() => {
        if (!active || !immersive) return;
        const previous=document.body.style.overflow; document.body.style.overflow='hidden';
        return () => { document.body.style.overflow=previous; };
    },[active,immersive]);
    useEffect(()=>{ if(menuOpen)menuHeading.current?.focus(); },[menuOpen]);
    useEffect(()=>{
        if(!active)return;
        const keydown=event=>{
            if(event.key==='Escape'){setMenuOpen(false);setDirectionsOpen(false);setMoreOpen(false);setNotesOpen(false);setFinish(false);setReset(false);}
            if(event.key!=='Tab' || !immersive)return;
            const scope=room.current?.querySelector('[aria-modal="true"]') || room.current;
            if(!scope)return;
            const nodes=[...scope.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),textarea:not(:disabled),iframe,[tabindex="0"]')].filter(node=>node.getClientRects().length>0);
            const first=nodes[0],last=nodes.at(-1);
            if(!first)return;
            if(!scope.contains(document.activeElement)){event.preventDefault();first.focus();}
            else if(event.shiftKey && document.activeElement===first){event.preventDefault();last.focus();}
            else if(!event.shiftKey && document.activeElement===last){event.preventDefault();first.focus();}
        };
        window.addEventListener('keydown',keydown);return()=>window.removeEventListener('keydown',keydown);
    },[active,immersive]);
    const remaining=attempt ? satSecondsRemaining(attempt,now) : null;
    const update=change => setAttempt(value => {
        if (!value || value.status !== 'active') return value;
        return satAttemptExpired(value) ? closeSatAttempt(value) : change(value);
    });
    const changeAnswer = answer => update(value => ({...value,answers:{...value.answers,[question.id]:answer}}));
    const move = index => { setMenuOpen(false); setFinish(false); setAttempt(value => ({...value,index})); };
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
    const start = mode => { setNow(Date.now()); setAttempt(createSatAttempt(questions,mode)); setFinish(false); setReset(false); setImmersive(true); };
    const discard = () => {
        delete memory[section];
        if (key) { try { localStorage.removeItem(key); } catch { setStorageFailed(true); } }
        setAttempt(null); setReset(false); setFinish(false); setSelection('');
    };
    if (loading) return <p className={styles.notice} role="status">Loading the published {info.label} module…</p>;
    if (error) return <div className={styles.notice} role="alert"><p>{error}</p><button className={styles.button} onClick={() => setRetry(value => value+1)}>Retry module</button></div>;
    if (!attempt) return <div className={styles.intro}>
        <div><span className={styles.eyebrow}>Original FocusED module practice</span><h3>{info.label}: one module</h3><p>{info.count} questions · {info.minutes} minutes in timed mode. Practice the existing SAT domains with multiple-choice{section === 'math' ? ' and student-produced numeric responses' : ' questions'}.</p></div>
        <ul><li>Timed mode runs continuously, including when you leave this tab. Answers close when time expires.</li><li>Mark questions for review, highlight a passage and revisit answers before submitting. Worked explanations appear after submission.</li><li>This is one original, uncalibrated module, not a full adaptive SAT. Results are raw practice marks; no scaled SAT score is predicted.</li></ul>
        {section === 'math' && <p>The Calculator button opens the official Desmos SAT calculator inside this module. You can also <a href={SAT_CALCULATOR_URL} target="_blank" rel="noopener noreferrer">open the official Desmos SAT calculator ↗</a> in a separate tab. Your timer continues while you use it.</p>}
        <div className={styles.actions}><button className={styles.primary} onClick={() => start('timed')}>Start {info.minutes}-minute module</button><button className={styles.button} onClick={() => start('study')}>Start untimed practice</button></div>
        <p className={styles.small}>{key ? 'This attempt resumes for your account on this browser. It is not synced between devices.' : 'Guest attempts stay in this session. Sign in to resume on this browser.'}</p>
    </div>;
    const results = !active ? satResult(questions,attempt) : null;
    const reading = section === 'reading-writing', parts = reading ? satReadingParts(question.prompt) : null;
    const renderPrompt = text => satPromptBlocks(text).map((block,index)=>block.type==='table' ? <div className={styles.tableScroll} key={index}><table><caption>Question data</caption><thead><tr>{block.headers.map((cell,column)=><th key={column} scope="col"><StudyMath text={cell}/></th>)}</tr></thead><tbody>{block.rows.map((row,rowIndex)=><tr key={rowIndex}>{row.map((cell,column)=>column===0?<th key={column} scope="row"><StudyMath text={cell}/></th>:<td key={column}><StudyMath text={cell}/></td>)}</tr>)}</tbody></table></div> : <span key={index}><HighlightedPrompt text={block.text} highlight={attempt.highlights[question.id]}/></span>);
    const answered=Object.values(attempt.answers).filter(value=>value.trim()).length;
    const savedMessage=key && !storageFailed ? 'Saved on this browser' : key ? 'Saving unavailable — keep this tab open' : 'Guest practice';
    return <div ref={room} className={styles.workspace} data-sat-module={section} data-attempt-status={attempt.status} data-exam-view={active && immersive} role={active && immersive ? 'dialog' : undefined} aria-modal={active && immersive || undefined} aria-labelledby="sat-room-title">
        <header className={styles.toolbar}>
            <div className={styles.sectionTitle}><h2 id="sat-room-title">{info.label}</h2><button type="button" className={styles.directionButton} aria-expanded={directionsOpen} onClick={()=>setDirectionsOpen(value=>!value)}>Directions <span aria-hidden="true">⌄</span></button></div>
            <div className={styles.timer} data-urgent={remaining !== null && remaining <= 300}>{active && remaining !== null ? <><span aria-label="Time remaining">{hideClock && remaining > 300 ? 'Timer running' : clock(remaining)}</span><button type="button" className={styles.textButton} onClick={() => setHideClock(value => !value)}>{hideClock ? 'Show timer' : 'Hide timer'}</button></> : <span>{active ? 'Untimed' : 'Answer review'}</span>}</div>
            <div className={styles.examTools}>
                <button type="button" className={styles.toolButton} aria-pressed={notesOpen} onClick={()=>setNotesOpen(value=>!value)}><span aria-hidden="true">▱</span><span>Highlights &amp; notes</span></button>
                {section === 'math' && <><button type="button" ref={referenceButton} className={styles.toolButton} onClick={()=>setReferenceOpen(true)}><span aria-hidden="true">▤</span><span>Reference</span></button><button type="button" ref={calculatorButton} className={styles.toolButton} aria-expanded={calculatorOpen} onClick={() => setCalculatorOpen(value => !value)}><span aria-hidden="true">▦</span><span>Calculator</span></button></>}
                <div className={styles.moreWrap}><button type="button" className={styles.moreButton} aria-label="More exam options" aria-expanded={moreOpen} onClick={()=>setMoreOpen(value=>!value)}>•••</button>{moreOpen && <div className={styles.moreMenu}><button type="button" onClick={()=>{setImmersive(value=>!value);setMoreOpen(false);}}>{immersive ? 'Leave exam view' : 'Enter exam view'}</button><button type="button" onClick={()=>{if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});else room.current?.requestFullscreen?.().catch(()=>{});setMoreOpen(false);}}>Toggle full screen</button><button type="button" onClick={()=>{setReset(true);setMoreOpen(false);}}>Start over</button></div>}</div>
            </div>
        </header>
        {!active && <div className={styles.results} role="status"><h3>{results.correct} / {results.total} correct</h3><p>{results.answered} answered · {results.unanswered} unanswered. {attempt.mode === 'timed' && attempt.endedAt >= attempt.deadline ? 'Time expired; your answers were submitted automatically. ' : ''}Raw practice marks, not a scaled SAT score.</p><dl>{Object.entries(results.byDomain).map(([domain,value]) => <div key={domain}><dt>{domain.replaceAll('-',' ')}</dt><dd>{value.correct}/{value.total}</dd></div>)}</dl><PracticeReportButton actor={actor === 'guest' ? '' : actor} finishedAt={attempt.endedAt} title={`SAT ${info.label} module`} getItems={() => satReportItems(questions, attempt, satAnswerCorrect)} /><p><a href="/mock-exams/sat#skills">See how this changes your skills map →</a></p></div>}
        {storageFailed && <p className={styles.storageWarning} role="status">Your browser could not save this attempt. Keep this tab open so your current answers remain available.</p>}
        <div className={styles.questionStage} data-reading={reading && Boolean(parts.passage)}>
            {reading && parts.passage && <section className={styles.passagePane} aria-label="Reading passage"><div ref={prompt} className={styles.prompt} onMouseUp={selectedText} onKeyUp={selectedText} tabIndex={0}>{renderPrompt(parts.passage)}</div></section>}
            <article className={styles.question}>
                <div className={styles.questionTop}><h3 ref={heading} tabIndex={-1}><span>{attempt.index+1}</span><span className={styles.srOnly}>Question {attempt.index+1} of {questions.length}</span></h3><button className={styles.flagButton} aria-pressed={Boolean(attempt.flags[question.id])} disabled={!active} onClick={() => update(value => ({...value,flags:{...value.flags,[question.id]:!value.flags[question.id]}}))}><svg viewBox="0 0 18 22" width="15" height="19" aria-hidden="true"><path d="M2 1h14v19l-7-5-7 5z" fill={attempt.flags[question.id]?'currentColor':'none'} stroke="currentColor" strokeWidth="2"/></svg>{attempt.flags[question.id] ? 'Marked for review' : 'Mark for review'}</button>{question.format==='choice' && <button type="button" className={styles.eliminateMode} aria-pressed={eliminateMode} onClick={()=>setEliminateMode(value=>!value)} aria-label="Toggle answer eliminator"><span aria-hidden="true">ABC</span><span className={styles.srOnly}>Answer eliminator</span></button>}</div>
                <div className={styles.prompt} ref={!reading || !parts.passage ? prompt : undefined} onMouseUp={!reading || !parts.passage ? selectedText : undefined} onKeyUp={!reading || !parts.passage ? selectedText : undefined} tabIndex={!reading || !parts.passage ? 0 : undefined}>{renderPrompt(reading ? parts.question : question.prompt)}</div>
                {notesOpen && <section className={styles.annotations} aria-label="Highlights and notes"><div className={styles.actions}><button className={styles.textButton} disabled={!active || !selection} onClick={highlightSelection}>Highlight selection</button>{attempt.highlights[question.id] && <button className={styles.textButton} disabled={!active} onClick={() => update(value => ({...value,highlights:{...value.highlights,[question.id]:''}}))}>Clear highlight</button>}</div><p>Select a phrase in the {reading ? 'passage' : 'question'} to highlight it.</p><label htmlFor="sat-question-note">Notes for this question</label><textarea id="sat-question-note" rows={3} maxLength={10000} value={attempt.notes?.[question.id] || ''} disabled={!active} onChange={event=>{const note=event.target.value;update(value=>({...value,notes:{...value.notes,[question.id]:note}}));}}/></section>}
                {question.format === 'choice' ? <fieldset className={styles.choices}><legend className={styles.srOnly}>Your answer</legend>{question.choices.map((choice,index) => { const letter=String.fromCharCode(65+index), excluded=Boolean(attempt.eliminated?.[question.id]?.includes(letter)); return <div className={styles.choiceRow} key={letter}><label data-selected={attempt.answers[question.id] === letter} data-excluded={excluded}><input type="radio" name={`sat-${question.id}`} value={letter} checked={attempt.answers[question.id] === letter} disabled={!active || excluded} onChange={() => changeAnswer(letter)}/><b aria-hidden="true">{letter}</b><span><span className={styles.srOnly}>{letter}. </span><StudyMath text={choice}/></span></label>{eliminateMode && active && <button type="button" className={styles.eliminateOption} aria-label={`${excluded?'Restore':'Eliminate'} option ${letter}`} aria-pressed={excluded} onClick={()=>update(value=>toggleSatElimination(value,question,letter))}>{excluded ? '↶' : '×'}</button>}</div>; })}</fieldset> : <div className={styles.numeric}><label htmlFor={`answer-${question.id}`}>Enter your answer</label><input id={`answer-${question.id}`} type="text" inputMode="text" autoComplete="off" maxLength={20} disabled={!active} value={attempt.answers[question.id] || ''} onChange={event => changeAnswer(event.target.value)} aria-describedby="sat-numeric-help"/><p id="sat-numeric-help">Enter a number, decimal or fraction (for example 7, 0.5 or 1/2). Do not enter units or an equation.</p>{Boolean(attempt.answers[question.id]?.trim()) && satNumericValue(attempt.answers[question.id]) === null && <p role="status">Use a number or a fraction with a nonzero denominator.</p>}</div>}
                {active && attempt.answers[question.id] && <button className={styles.textButton} onClick={() => changeAnswer('')}>Clear answer</button>}
                {!active && <section className={styles.solution}><h4>{satAnswerCorrect(question,attempt.answers[question.id] || '') ? 'Correct' : attempt.answers[question.id]?.trim() ? 'Review your answer' : 'Not answered'} · {question.skill}</h4><p><strong>Answer: <StudyMath text={question.correct}/></strong>{question.format === 'choice' && <> — <StudyMath text={question.choices[question.correct.charCodeAt(0)-65]}/></>}</p><p><StudyMath text={question.explanation}/></p><a href={prepHref('sat',`focused-international-v1-subject-${question.subjectKey}`,question.unitId,'study')}>Study this domain</a><AskFocusedAI context={{ exam: 'SAT', subject: info.label, topic: question.skill, label: `Question ${attempt.index+1}`, passage: reading ? parts.passage : '', prompt: reading ? parts.question : question.prompt, options: question.format === 'choice' ? question.choices.map((choice,index) => `${String.fromCharCode(65+index)}. ${choice}`) : [], selected: attempt.answers[question.id] || '', correct: question.correct, explanation: question.explanation }} /></section>}
            </article>
        </div>
        <footer className={styles.examFooter}><div className={styles.identity}><strong>FocusED SAT practice</strong><span title={key ? 'This attempt is saved only on this browser, separated by account.' : 'Guest answers stay in this session.'}>{savedMessage}</span></div><div className={styles.navigatorAnchor}><button type="button" className={styles.questionMenuButton} aria-expanded={menuOpen} aria-controls="sat-question-menu" onClick={()=>setMenuOpen(value=>!value)}>Question {attempt.index+1} of {questions.length} <span aria-hidden="true">⌃</span></button>{menuOpen && <section id="sat-question-menu" className={styles.navigator} aria-label="Module questions"><div className={styles.menuHeading}><h3 ref={menuHeading} tabIndex={-1}>{info.label}: question menu</h3><button type="button" aria-label="Close question menu" onClick={()=>setMenuOpen(false)}>×</button></div><p>{answered} answered · {Object.values(attempt.flags).filter(Boolean).length} marked for review</p><div>{questions.map((item,index) => <button type="button" className={styles.number} data-current={index === attempt.index} data-answered={Boolean(attempt.answers[item.id]?.trim())} key={item.id} onClick={() => move(index)} aria-current={index === attempt.index ? 'step' : undefined} aria-label={`Question ${index+1}${attempt.answers[item.id]?.trim() ? ', answered' : ', unanswered'}${attempt.flags[item.id] ? ', marked for review' : ''}`}>{index+1}{attempt.flags[item.id] && <span aria-hidden="true">⚑</span>}</button>)}</div><p>Filled: answered · ⚑: marked for review</p>{active && <button type="button" className={styles.primary} onClick={()=>{setMenuOpen(false);setFinish(true);}}>Review and submit</button>}</section>}</div><div className={styles.footerActions}><button className={styles.button} disabled={attempt.index === 0} onClick={() => move(attempt.index-1)}>Back</button>{attempt.index < questions.length-1 ? <button className={styles.primary} onClick={() => move(attempt.index+1)}>Next</button> : active ? <button className={styles.primary} onClick={()=>setFinish(true)}>Review and submit</button> : <button className={styles.button} onClick={()=>setReset(true)}>Start over</button>}</div></footer>
        {directionsOpen && <div className={styles.overlay}><section className={styles.confirm} role="dialog" aria-modal="true" aria-labelledby="sat-directions-title"><h3 id="sat-directions-title">{info.label}: directions</h3><p>{reading ? 'Read each passage and question, then select the best answer. Each question has one correct choice.' : 'Solve each question. Select one choice or enter a student-produced answer. You may use the integrated calculator throughout this Math module.'}</p><p>You can mark questions for review and return to any question in this module before submitting. Your timer continues while using tools.</p><p>This is one original FocusED module, rather than a complete adaptive SAT. Results are raw practice marks.</p><button type="button" className={styles.primary} onClick={()=>setDirectionsOpen(false)}>Close directions</button></section></div>}
        {finish && active && <div className={styles.overlay}><section className={styles.confirm} role="dialog" aria-modal="true" aria-labelledby="sat-submit-title"><h3 id="sat-submit-title" ref={finishHeading} tabIndex={-1}>Check your work before submitting</h3><p>{questions.length-answered} unanswered · {Object.values(attempt.flags).filter(Boolean).length} marked for review. Submitting closes all answers and opens the worked explanations.</p><div className={styles.actions}><button type="button" className={styles.button} onClick={()=>{setFinish(false);setMenuOpen(true);}}>Review question menu</button><button type="button" className={styles.button} onClick={()=>setFinish(false)}>Keep working</button><button type="button" className={styles.primary} onClick={()=>{setAttempt(value=>closeSatAttempt(value));setFinish(false);setCalculatorOpen(false);}}>Submit module</button></div></section></div>}
        {reset && <div className={styles.overlay}><section className={styles.confirm} role="dialog" aria-modal="true" aria-label="Confirm attempt reset"><h3>Start a new attempt?</h3><p>Your current answers, notes and review will be cleared.</p><div className={styles.actions}><button className={styles.button} onClick={discard}>Clear this attempt</button><button className={styles.button} onClick={() => setReset(false)}>Keep this attempt</button></div></section></div>}
        {active && popupSelection && <SelectionHighlightPopup selection={popupSelection} onHighlight={highlightSelection} onDismiss={() => setPopupSelection(null)}/>}
        {referenceOpen && <SatReferenceSheet onClose={()=>{setReferenceOpen(false);referenceButton.current?.focus();}}/>}
        {section === 'math' && <EmbeddedDesmos open={calculatorOpen} onClose={() => setCalculatorOpen(false)} returnFocusRef={calculatorButton}/>}
    </div>;
}

export default function SatModulePractice({ actor='guest', section }) {
    const [selected,setSelected] = useState('reading-writing');
    const memory=useRef({actor,attempts:{}});
    if(memory.current.actor!==actor)memory.current={actor,attempts:{}};
    const current=Object.hasOwn(SAT_SECTIONS,section) ? section : selected;
    return <section className={styles.shell} aria-label="SAT module practice"><div className={styles.heading} data-exam-outer-chrome><span className={styles.eyebrow}>Exam environment</span><h2>Practice a SAT module</h2><p>Work in a focused question view, then review every answer and its method.</p></div>{!section && <div className={styles.actions} data-exam-outer-chrome aria-label="Choose SAT section">{Object.entries(SAT_SECTIONS).map(([value,info]) => <button key={value} className={styles.button} aria-pressed={current === value} onClick={() => setSelected(value)}>{info.label}</button>)}</div>}<Module key={`${actor}:${current}`} actor={actor} section={current} memory={memory.current.attempts}/></section>;
}
