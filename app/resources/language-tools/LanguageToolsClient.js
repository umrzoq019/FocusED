'use client';

import { useMemo, useState } from 'react';
import { STEM_GLOSSARY, lookupStemTerm } from '../../lib/stem-glossary.mjs';
import { convertUzScript, detectUzScript, normalizeApostrophes } from '../../lib/uz-script.mjs';
import styles from './language-tools.module.css';

const SUBJECTS = ['All', ...Array.from(new Set(STEM_GLOSSARY.map(entry => entry.subject)))];

const SCRIPT_LABELS = {
    latin: 'Standard Latin',
    cyrillic: 'Cyrillic',
    'latin-2027': '2027 Reform (Ö Ğ Ş Ç)',
};

const SAMPLES = [
    { label: 'Latin sample', text: "O‘zbekiston maktablari uchun fizika, kimyo va shahar chiroqlari bo‘yicha boshlang‘ich qo‘llanma." },
    { label: 'Cyrillic sample', text: 'Ўзбекистон мактаблари учун физика, кимё ва шаҳар чироқлари бўйича бошланғич қўлланма.' },
    { label: '2027 reform sample', text: 'Özbekiston maktablari uçun fizika, kimyo va şahar çiroqlari böyiça boşlanğiç qöllanma.' },
];

export default function LanguageToolsClient() {
    const [glossaryQuery, setGlossaryQuery] = useState('');
    const [targetLang, setTargetLang] = useState('uz');
    const [subjectFilter, setSubjectFilter] = useState('All');

    const [scriptInput, setScriptInput] = useState(SAMPLES[0].text);
    const [scriptTarget, setScriptTarget] = useState('cyrillic');
    const [copyStatus, setCopyStatus] = useState('');

    const glossaryRows = useMemo(() => {
        const base = glossaryQuery.trim()
            ? lookupStemTerm(glossaryQuery, targetLang)
            : STEM_GLOSSARY.map(entry => ({
                en: entry.en,
                subject: entry.subject,
                translation: entry[targetLang === 'ru' ? 'ru' : 'uz'],
                lang: targetLang === 'ru' ? 'ru' : 'uz',
            }));
        return subjectFilter === 'All' ? base : base.filter(row => row.subject === subjectFilter);
    }, [glossaryQuery, targetLang, subjectFilter]);

    const detectedScript = useMemo(() => detectUzScript(scriptInput), [scriptInput]);
    const convertedText = useMemo(() => convertUzScript(scriptInput, scriptTarget), [scriptInput, scriptTarget]);

    async function handleCopy(text, label) {
        if (!text) return;
        try {
            if (!navigator?.clipboard?.writeText) throw new Error('Clipboard unavailable');
            await navigator.clipboard.writeText(text);
            setCopyStatus(`Copied ${label}.`);
        } catch {
            setCopyStatus('Copy unavailable in this browser context. Select the text manually.');
        }
    }

    return (
        <>
            <section className={styles.panel} aria-labelledby="glossary-heading">
                <div className={styles.panelHeader}>
                    <div>
                        <h2 id="glossary-heading">Bilingual STEM glossary</h2>
                        <p className={styles.panelHint}>
                            Search Cambridge, SAT, or AP terminology in English, Uzbek (Latin), or Russian.
                        </p>
                    </div>
                    <span className={styles.detectedPill}>{STEM_GLOSSARY.length} core terms</span>
                </div>

                <div className={styles.controls}>
                    <div className={styles.field}>
                        <label className={styles.label} htmlFor="stem-glossary-search">Search term or subject</label>
                        <input
                            id="stem-glossary-search"
                            type="search"
                            className={styles.input}
                            placeholder="Try velocity, hosila, интеграл, osmosis…"
                            value={glossaryQuery}
                            onChange={event => setGlossaryQuery(event.target.value)}
                        />
                    </div>
                    <div className={styles.field}>
                        <label className={styles.label} htmlFor="stem-glossary-lang">Equivalent language</label>
                        <select
                            id="stem-glossary-lang"
                            className={styles.select}
                            value={targetLang}
                            onChange={event => setTargetLang(event.target.value)}
                        >
                            <option value="uz">Oʻzbek (Latin)</option>
                            <option value="ru">Русский</option>
                        </select>
                    </div>
                </div>

                <div className={styles.chipRow} role="group" aria-label="Filter glossary by subject">
                    {SUBJECTS.map(subject => {
                        const active = subject === subjectFilter;
                        return (
                            <button
                                key={subject}
                                type="button"
                                className={[styles.chip, active && styles.chipActive].filter(Boolean).join(' ')}
                                aria-pressed={active}
                                onClick={() => setSubjectFilter(subject)}
                            >
                                {subject}
                            </button>
                        );
                    })}
                </div>

                <p className={styles.resultMeta} aria-live="polite">
                    Showing {glossaryRows.length} {glossaryRows.length === 1 ? 'term' : 'terms'}.
                </p>

                {glossaryRows.length === 0 ? (
                    <p className={styles.empty}>No matching STEM terms found. Try another keyword or switch subject to All.</p>
                ) : (
                    <div className={styles.tableWrap}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th scope="col">English term</th>
                                    <th scope="col">Subject</th>
                                    <th scope="col">{targetLang === 'ru' ? 'Russian equivalent' : 'Uzbek (Latin) equivalent'}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {glossaryRows.map(row => (
                                    <tr key={`${row.subject}-${row.en}`}>
                                        <td className={styles.termCell}>{row.en}</td>
                                        <td>{row.subject}</td>
                                        <td lang={targetLang === 'ru' ? 'ru' : 'uz'}>{row.translation}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            <section className={styles.panel} aria-labelledby="uz-script-heading">
                <div className={styles.panelHeader}>
                    <div>
                        <h2 id="uz-script-heading">Uzbek script converter</h2>
                        <p className={styles.panelHint}>
                            Normalize apostrophes and transliterate between standard Latin, Cyrillic, and the 2027 alphabet (Ö Ğ Ş Ç).
                        </p>
                    </div>
                    <span className={styles.detectedPill} aria-live="polite">
                        Detected: {SCRIPT_LABELS[detectedScript] || detectedScript}
                    </span>
                </div>

                <div className={styles.chipRow} role="group" aria-label="Load sample Uzbek text">
                    {SAMPLES.map(sample => (
                        <button
                            key={sample.label}
                            type="button"
                            className={styles.chip}
                            onClick={() => {
                                setScriptInput(sample.text);
                                setCopyStatus('');
                            }}
                        >
                            {sample.label}
                        </button>
                    ))}
                </div>

                <div className={styles.field} style={{ marginBottom: '1rem', maxWidth: '300px' }}>
                    <label className={styles.label} htmlFor="uz-script-target">Target script</label>
                    <select
                        id="uz-script-target"
                        className={styles.select}
                        value={scriptTarget}
                        onChange={event => setScriptTarget(event.target.value)}
                    >
                        <option value="latin">Standard Latin (o&apos;, g&apos;, sh, ch)</option>
                        <option value="cyrillic">Cyrillic (ў, қ, ғ, ҳ)</option>
                        <option value="latin-2027">2027 Reform Latin (Ö, Ğ, Ş, Ç)</option>
                    </select>
                </div>

                <div className={styles.converterGrid}>
                    <div className={styles.field}>
                        <label className={styles.label} htmlFor="uz-script-input">Source text</label>
                        <textarea
                            id="uz-script-input"
                            className={styles.textarea}
                            value={scriptInput}
                            onChange={event => setScriptInput(event.target.value)}
                            placeholder="Paste Uzbek text in Latin, Cyrillic, or 2027 alphabet…"
                        />
                    </div>
                    <div className={styles.field}>
                        <label className={styles.label} htmlFor="uz-script-output">Converted output</label>
                        <textarea
                            id="uz-script-output"
                            className={styles.textarea}
                            readOnly
                            value={convertedText}
                        />
                    </div>
                </div>

                <div className={styles.actionRow}>
                    <button type="button" className={styles.buttonPrimary} onClick={() => handleCopy(convertedText, 'converted text')}>
                        Copy output
                    </button>
                    <button
                        type="button"
                        className={styles.button}
                        onClick={() => setScriptInput(prev => normalizeApostrophes(prev))}
                    >
                        Normalize apostrophes
                    </button>
                    <button
                        type="button"
                        className={styles.button}
                        onClick={() => {
                            setScriptInput(convertedText);
                            setCopyStatus('Moved output back to input.');
                        }}
                    >
                        Use output as input
                    </button>
                    <button
                        type="button"
                        className={styles.button}
                        onClick={() => {
                            setScriptInput('');
                            setCopyStatus('');
                        }}
                    >
                        Clear
                    </button>
                    {copyStatus && <span className={styles.status} role="status">{copyStatus}</span>}
                </div>

                <p className={styles.privacyNote}>
                    All conversions run 100% locally in your browser. Nothing you paste is sent to FocusED servers.
                </p>
            </section>
        </>
    );
}
