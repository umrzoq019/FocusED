'use client';
import { useMemo, useState } from 'react';
import { MAX_INPUT_CHARS, REPORT_LANGUAGES, SAMPLE_CENTRE, SAMPLE_KEY, SAMPLE_RESPONSES, SAMPLE_TEST, gradeClass, parseAnswerKey, parseResponses } from '../../lib/mock-report.mjs';
import AiAnswerKey from './AiAnswerKey';
import ReportResults from './ReportResults';
import styles from './report.module.css';

const LANGUAGE_NAMES = { en: 'English', uz: 'Oʻzbekcha', ru: 'Русский' };
const LOCALES = { en: 'en-GB', uz: 'uz-UZ', ru: 'ru-RU' };

const formatDate = (value, language) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return '';
    const date = new Date(value + 'T12:00:00');
    if (Number.isNaN(date.getTime())) return '';
    try { return date.toLocaleDateString(LOCALES[language] || 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); } catch { return value; }
};


export default function ReportTool() {
    const [centre, setCentre] = useState('');
    const [test, setTest] = useState('');
    const [date, setDate] = useState('');
    const [language, setLanguage] = useState('en');
    const [showRank, setShowRank] = useState(true);
    const [keyText, setKeyText] = useState('');
    const [responsesText, setResponsesText] = useState('');
    const [status, setStatus] = useState('');

    const analysis = useMemo(() => {
        const key = parseAnswerKey(keyText);
        const parsed = key.errors.length || !key.questions.length ? null : parseResponses(responsesText, key);
        const graded = parsed && !parsed.errors.length ? gradeClass(key, parsed.students) : [];
        return { key, parsed, graded };
    }, [keyText, responsesText]);
    const { key, parsed, graded } = analysis;
    const dateLabel = formatDate(date, language);
    const loadSample = () => { setCentre(SAMPLE_CENTRE); setTest(SAMPLE_TEST); setKeyText(SAMPLE_KEY); setResponsesText(SAMPLE_RESPONSES); setStatus('Sample data loaded. Replace it with your own key and answers.'); };
    const clearAll = () => { setCentre(''); setTest(''); setDate(''); setKeyText(''); setResponsesText(''); setStatus('Everything on this page was cleared.'); };
    const readFile = async (file, setter) => {
        if (!file) return;
        if (file.size > MAX_INPUT_CHARS) { setStatus('That file is too large. Keep it under 400 KB.'); return; }
        try { setter(await file.text()); setStatus('Loaded ' + file.name + '.'); } catch { setStatus('That file could not be read. Try copying and pasting the cells instead.'); }
    };
    const problems = [...key.errors, ...(parsed?.errors || [])];
    const warnings = parsed?.warnings || [];

    return <div className={styles.tool}>
        <section className={styles.panel} aria-labelledby="setup-heading">
            <div className={styles.panelHead}><div><p className={styles.eyebrow}>STEP 1 · YOUR TEST</p><h2 id="setup-heading">Paste the answer key and the students' answers</h2></div>
                <div className={styles.row}><button type="button" className={styles.secondary} onClick={loadSample}>Try with sample data</button><button type="button" className={styles.ghost} onClick={clearAll}>Clear everything</button></div></div>
            <p className={styles.privacy}><strong>Private by design.</strong> Names and answers stay in this browser tab. FocusED does not upload, store or look at them, and they disappear when you close or refresh the page.</p>
            <div className={styles.fields}>
                <label>Centre or class name (optional)<input value={centre} onChange={event => setCentre(event.target.value)} maxLength={80} autoComplete="off" /></label>
                <label>Test name (optional)<input value={test} onChange={event => setTest(event.target.value)} maxLength={80} autoComplete="off" /></label>
                <label>Test date (optional)<input type="date" value={date} onChange={event => setDate(event.target.value)} /></label>
                <label>Report and message language<select value={language} onChange={event => setLanguage(event.target.value)}>{REPORT_LANGUAGES.map(code => <option key={code} value={code}>{LANGUAGE_NAMES[code]}</option>)}</select></label>
            </div>
            <label className={styles.check}><input type="checkbox" checked={showRank} onChange={event => setShowRank(event.target.checked)} /> Show each student's class rank in their report and parent message</label>
            <AiAnswerKey onUse={csv => { setKeyText(csv); setStatus('AI answer key loaded below. Check it and edit any row, then paste the students’ answers.'); }} />
            <div className={styles.boxes}>
                <div><label htmlFor="key-text">Answer key</label><p className={styles.hint}>Question, answer, topic, subtopic, skill (the last three are optional). Use | between accepted answers. <a href="#format">See the format</a></p>
                    <textarea id="key-text" value={keyText} onChange={event => setKeyText(event.target.value)} spellCheck="false" rows={9} placeholder={'Question,Answer,Topic,Subtopic,Skill\n1,B,Algebra,Linear equations,Knowledge\n2,12,Algebra,Linear equations,Application\n3,0.5|1/2,Geometry,Circles,Reasoning'} />
                    <label className={styles.file}>Upload a CSV or text file<input type="file" accept=".csv,.tsv,.txt,text/csv,text/plain" onChange={event => { readFile(event.target.files?.[0], setKeyText); event.target.value = ''; }} /></label></div>
                <div><label htmlFor="answers-text">Student answers</label><p className={styles.hint}>Name first, then one answer per question. Copy the cells straight from Excel or Google Sheets.</p>
                    <textarea id="answers-text" value={responsesText} onChange={event => setResponsesText(event.target.value)} spellCheck="false" rows={9} placeholder={'Name,1,2,3\nAziza,B,12,0.5\nBekzod,A,12,1/2'} />
                    <label className={styles.file}>Upload a CSV or text file<input type="file" accept=".csv,.tsv,.txt,text/csv,text/plain" onChange={event => { readFile(event.target.files?.[0], setResponsesText); event.target.value = ''; }} /></label></div>
            </div>
            {problems.length > 0 && <ul className={styles.problems} role="alert">{problems.slice(0, 8).map(item => <li key={item}>{item}</li>)}{problems.length > 8 && <li>…and {problems.length - 8} more.</li>}</ul>}
            {warnings.length > 0 && <ul className={styles.warnings} role="status">{warnings.slice(0, 5).map(item => <li key={item}>{item}</li>)}{warnings.length > 5 && <li>…and {warnings.length - 5} more.</li>}</ul>}
            <p className={styles.status} role="status" aria-live="polite">{status}</p>
        </section>

        {graded.length > 0 && <ReportResults graded={graded} keyData={key} centre={centre} test={test} dateLabel={dateLabel} language={language} showRank={showRank} onStatus={setStatus} />}
    </div>;
}
