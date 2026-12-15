'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { IELTS_BANDS, ieltsOverall, ieltsRawToBand, satTotal, satSectionValid, A_LEVEL_GRADES, AS_LEVEL_GRADES, UCAS_TARIFF, ucasPoints, aLevelGrade, YADI_BLOCKS, yadiScore, percentOf } from '../../lib/score-calculators.mjs';
import styles from './calculators.module.css';

const TABS = [
    ['ielts', 'IELTS band', 'Overall band from four skills'],
    ['sat', 'SAT total', '400–1600 from two sections'],
    ['a-level', 'A Level grade', 'Component marks and UCAS points'],
    ['yadi', 'YaDI points', 'Correct answers to points out of 189'],
];

function Meter({ value, max }) {
    return <div className={styles.meter} aria-hidden="true"><span style={{ width: percentOf(value, max) + '%' }} /></div>;
}

function Ielts() {
    const [bands, setBands] = useState({ listening: '', reading: '', writing: '', speaking: '' });
    const [raw, setRaw] = useState({ listening: '', reading: '', readingType: 'academicReading' });
    const result = ieltsOverall([bands.listening, bands.reading, bands.writing, bands.speaking].map(value => value === '' ? NaN : Number(value)));
    const listeningBand = raw.listening === '' ? null : ieltsRawToBand(Number(raw.listening), 'listening');
    const readingBand = raw.reading === '' ? null : ieltsRawToBand(Number(raw.reading), raw.readingType);
    const set = key => event => setBands(current => ({ ...current, [key]: event.target.value }));
    return <div className={styles.tool}>
        <section aria-labelledby="ielts-overall">
            <h2 id="ielts-overall">Overall band</h2>
            <div className={styles.fields}>{['listening', 'reading', 'writing', 'speaking'].map(skill => <label key={skill}>{skill[0].toUpperCase() + skill.slice(1)}<select value={bands[skill]} onChange={set(skill)}><option value="">Band</option>{IELTS_BANDS.map(band => <option key={band} value={band}>{band.toFixed(1)}</option>)}</select></label>)}</div>
            <output className={styles.result} aria-live="polite">{result ? <><strong>{result.overall.toFixed(1)}</strong><span>overall band (average {result.mean.toFixed(3).replace(/0+$/, '').replace(/\.$/, '')})</span><Meter value={result.overall} max={9} /></> : <span>Choose a band for all four skills.</span>}</output>
            <p className={styles.source}>The four bands are averaged and rounded to the nearest half band. An average ending in .25 rounds up to .5, and .75 rounds up to the next whole band.</p>
        </section>
        <section aria-labelledby="ielts-raw">
            <h2 id="ielts-raw">Listening and Reading raw scores</h2>
            <div className={styles.fields}>
                <label>Listening correct (of 40)<input type="number" inputMode="numeric" min="0" max="40" value={raw.listening} onChange={event => setRaw(current => ({ ...current, listening: event.target.value }))} /></label>
                <label>Reading correct (of 40)<input type="number" inputMode="numeric" min="0" max="40" value={raw.reading} onChange={event => setRaw(current => ({ ...current, reading: event.target.value }))} /></label>
                <label>Reading test<select value={raw.readingType} onChange={event => setRaw(current => ({ ...current, readingType: event.target.value }))}><option value="academicReading">Academic</option><option value="generalReading">General Training</option></select></label>
            </div>
            <output className={styles.pair} aria-live="polite">
                <span>Listening: <strong>{listeningBand === null ? '—' : listeningBand.toFixed(1)}</strong></span>
                <span>Reading: <strong>{readingBand === null ? '—' : readingBand.toFixed(1)}</strong></span>
                {(listeningBand !== null || readingBand !== null) && <button type="button" className={styles.link} onClick={() => setBands(current => ({ ...current, ...(listeningBand !== null ? { listening: String(listeningBand) } : {}), ...(readingBand !== null ? { reading: String(readingBand) } : {}) }))}>Use these bands above</button>}
            </output>
            <p className={styles.source}>Approximate. These are the commonly published conversion tables; the official conversion is set for each test version and can differ by half a band.</p>
        </section>
        <p className={styles.next}>Practise next: <Link href="/mock-exams/ielts">IELTS practice tests</Link> or get an estimated Writing band from <Link href="/assistant">FocusED AI</Link>.</p>
    </div>;
}

function Sat() {
    const [scores, setScores] = useState({ readingWriting: '', math: '', target: '' });
    const set = key => event => setScores(current => ({ ...current, [key]: event.target.value }));
    const result = satTotal(Number(scores.readingWriting), Number(scores.math), scores.target === '' ? NaN : Number(scores.target));
    const invalid = ['readingWriting', 'math'].filter(key => scores[key] !== '' && !satSectionValid(Number(scores[key])));
    return <div className={styles.tool}>
        <section aria-labelledby="sat-total">
            <h2 id="sat-total">Total score</h2>
            <div className={styles.fields}>
                <label>Reading and Writing<input type="number" inputMode="numeric" min="200" max="800" step="10" value={scores.readingWriting} onChange={set('readingWriting')} placeholder="200–800" /></label>
                <label>Math<input type="number" inputMode="numeric" min="200" max="800" step="10" value={scores.math} onChange={set('math')} placeholder="200–800" /></label>
                <label>Target total (optional)<input type="number" inputMode="numeric" min="400" max="1600" step="10" value={scores.target} onChange={set('target')} placeholder="400–1600" /></label>
            </div>
            {invalid.length > 0 && <p role="status" className={styles.warning}>Each section score is between 200 and 800 in steps of 10.</p>}
            <output className={styles.result} aria-live="polite">{result ? <><strong>{result.total}</strong><span>of 1600{result.target ? result.gap ? ` · ${result.gap} points to your target of ${result.target}` : ` · target of ${result.target} reached` : ''}</span><Meter value={result.total - 400} max={1200} /></> : <span>Enter both section scores.</span>}</output>
            {result?.gap > 0 && result.weaker && <p className={styles.hint}>Your {result.weaker === 'math' ? 'Math' : 'Reading and Writing'} score is lower, so most of the gap is likely to close there first.</p>}
            <p className={styles.source}>The digital SAT reports two section scores from 200 to 800; the total is their sum. Raw-to-scaled conversion is adaptive and not published, so FocusED does not convert raw practice marks into SAT scores.</p>
        </section>
        <p className={styles.next}>Practise next: <Link href="/mock-exams/sat">SAT modules and skills map</Link>.</p>
    </div>;
}

function ALevel() {
    const [components, setComponents] = useState([{ name: 'Paper 1', mark: '', max: '75' }, { name: 'Paper 3', mark: '', max: '75' }]);
    const [thresholds, setThresholds] = useState({});
    const [grades, setGrades] = useState(['', '', '']);
    const [as, setAs] = useState(['']);
    const result = aLevelGrade(components.filter(row => row.mark !== '').map(row => ({ mark: Number(row.mark), max: Number(row.max) })), thresholds);
    const ucas = ucasPoints([...grades, ...as]);
    const update = (index, key) => event => setComponents(current => current.map((row, position) => position === index ? { ...row, [key]: event.target.value } : row));
    return <div className={styles.tool}>
        <section aria-labelledby="alevel-grade">
            <h2 id="alevel-grade">Grade from component marks</h2>
            <div className={styles.rows}>
                {components.map((row, index) => <div className={styles.row} key={index}>
                    <label>Component<input value={row.name} maxLength={40} onChange={update(index, 'name')} /></label>
                    <label>Your mark<input type="number" inputMode="numeric" min="0" value={row.mark} onChange={update(index, 'mark')} /></label>
                    <label>Out of<input type="number" inputMode="numeric" min="1" value={row.max} onChange={update(index, 'max')} /></label>
                    {components.length > 1 && <button type="button" className={styles.remove} aria-label={`Remove ${row.name || 'component'}`} onClick={() => setComponents(current => current.filter((_, position) => position !== index))}>×</button>}
                </div>)}
                {components.length < 6 && <button type="button" className={styles.link} onClick={() => setComponents(current => [...current, { name: `Paper ${current.length + 1}`, mark: '', max: '' }])}>Add a component</button>}
            </div>
            <fieldset className={styles.thresholds}>
                <legend>Grade thresholds for the same total (from the published table for your series)</legend>
                {A_LEVEL_GRADES.map(grade => <label key={grade}>{grade}<input type="number" inputMode="numeric" min="0" value={thresholds[grade] ?? ''} onChange={event => setThresholds(current => ({ ...current, [grade]: event.target.value }))} /></label>)}
            </fieldset>
            <output className={styles.result} aria-live="polite">{result ? <><strong>{result.grade || `${result.percent}%`}</strong><span>{result.total} / {result.max} marks ({result.percent}%){result.next ? ` · ${result.next.marksNeeded} more for ${result.next.grade}` : ''}</span><Meter value={result.total} max={result.max} /></> : <span>Enter a mark for at least one component.</span>}</output>
            <p className={styles.source}>Cambridge and other boards set new thresholds for every paper and series, so FocusED does not guess them. Copy them from the board’s grade threshold document, for example Cambridge International’s published grade thresholds.</p>
        </section>
        <section aria-labelledby="alevel-ucas">
            <h2 id="alevel-ucas">UCAS Tariff points</h2>
            <div className={styles.fields}>
                {grades.map((grade, index) => <label key={'a' + index}>A Level {index + 1}<select value={grade} onChange={event => setGrades(current => current.map((value, position) => position === index ? event.target.value : value))}><option value="">—</option>{A_LEVEL_GRADES.map(value => <option key={value} value={value}>{value} ({UCAS_TARIFF[value]})</option>)}</select></label>)}
                {as.map((grade, index) => <label key={'as' + index}>AS Level {index + 1}<select value={grade} onChange={event => setAs(current => current.map((value, position) => position === index ? event.target.value : value))}><option value="">—</option>{AS_LEVEL_GRADES.map(value => <option key={value} value={value}>{value} ({UCAS_TARIFF[value]})</option>)}</select></label>)}
            </div>
            <div className={styles.inlineActions}>{grades.length < 5 && <button type="button" className={styles.link} onClick={() => setGrades(current => [...current, ''])}>Add an A Level</button>}{as.length < 3 && <button type="button" className={styles.link} onClick={() => setAs(current => [...current, ''])}>Add an AS Level</button>}</div>
            <output className={styles.result} aria-live="polite">{ucas.counted ? <><strong>{ucas.points}</strong><span>UCAS Tariff points from {ucas.counted} qualification{ucas.counted === 1 ? '' : 's'}</span></> : <span>Choose at least one grade.</span>}</output>
            <p className={styles.source}>UCAS Tariff values: A* 56, A 48, B 40, C 32, D 24, E 16; AS a 20, b 16, c 12, d 10, e 6. Many universities make grade offers rather than points offers.</p>
        </section>
        <p className={styles.next}>Practise next: <Link href="/exam-prep/a-level">A Level topical questions</Link>.</p>
    </div>;
}

const YADI_LABELS = { 'mandatory-native': 'Ona tili va adabiyot (majburiy)', 'mandatory-math': 'Matematika (majburiy)', 'mandatory-history': 'O‘zbekiston tarixi (majburiy)', 'major-1': '1-mutaxassislik fani', 'major-2': '2-mutaxassislik fani' };

function Yadi() {
    const [correct, setCorrect] = useState({});
    const result = yadiScore(Object.fromEntries(YADI_BLOCKS.map(block => [block.key, correct[block.key] === undefined || correct[block.key] === '' ? 0 : Number(correct[block.key])])));
    return <div className={styles.tool} lang="uz">
        <section aria-labelledby="yadi-points">
            <h2 id="yadi-points">Ball hisoblagich</h2>
            <div className={styles.yadi}>{YADI_BLOCKS.map(block => {
                const row = result?.rows.find(item => item.key === block.key);
                return <label key={block.key} className={styles.yadiRow}>
                    <span><strong>{YADI_LABELS[block.key]}</strong><small>{block.questions} ta savol × {block.weight} ball</small></span>
                    <input type="number" inputMode="numeric" min="0" max={block.questions} value={correct[block.key] ?? ''} onChange={event => setCorrect(current => ({ ...current, [block.key]: event.target.value }))} aria-label={`${YADI_LABELS[block.key]}: to‘g‘ri javoblar`} placeholder={`0–${block.questions}`} />
                    <span className={styles.yadiPoints}>{row ? `${row.points} / ${row.max}` : '—'}</span>
                </label>;
            })}</div>
            {!result && <p role="status" className={styles.warning}>To‘g‘ri javoblar soni 0 dan savollar sonigacha bo‘lishi kerak.</p>}
            <output className={styles.result} aria-live="polite">{result && <><strong>{result.total}</strong><span>/ {result.max} ball ({result.percent}%)</span><Meter value={result.total} max={result.max} /></>}</output>
            <p className={styles.source} lang="en">Mandatory blocks: 10 questions each at 1.1 points. First major subject: 30 questions at 3.1 points. Second major: 30 questions at 2.1 points. Maximum 189. Admission pass marks are set each year per programme and are not predicted here.</p>
        </section>
        <p className={styles.next} lang="en">Practise next: <Link href="/exam-prep/dtm">DTM / YaDI preparation</Link>.</p>
    </div>;
}

const PANELS = { ielts: Ielts, sat: Sat, 'a-level': ALevel, yadi: Yadi };

export default function ScoreCalculators() {
    const [tab, setTab] = useState('ielts');
    useEffect(() => {
        const read = () => { const hash = window.location.hash.slice(1); if (Object.hasOwn(PANELS, hash)) setTab(hash); };
        read(); window.addEventListener('hashchange', read);
        return () => window.removeEventListener('hashchange', read);
    }, []);
    const choose = value => { setTab(value); try { window.history.replaceState(null, '', '#' + value); } catch { /* ignore */ } };
    const onKey = event => {
        const index = TABS.findIndex(([value]) => value === tab);
        const next = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? index + 1 : event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? index - 1 : null;
        if (next === null) return;
        event.preventDefault();
        const value = TABS[(next + TABS.length) % TABS.length][0];
        choose(value); document.getElementById('calc-tab-' + value)?.focus();
    };
    const Panel = PANELS[tab];
    return <div className={styles.layout}>
        <div className={styles.tabs} role="tablist" aria-label="Calculators" aria-orientation="vertical" onKeyDown={onKey}>
            {TABS.map(([value, label, detail]) => <button key={value} id={'calc-tab-' + value} type="button" role="tab" aria-selected={tab === value} aria-controls="calc-panel" tabIndex={tab === value ? 0 : -1} onClick={() => choose(value)}><strong>{label}</strong><span>{detail}</span></button>)}
        </div>
        <div id="calc-panel" role="tabpanel" aria-labelledby={'calc-tab-' + tab} className={styles.panel}><Panel key={tab} /></div>
    </div>;
}
