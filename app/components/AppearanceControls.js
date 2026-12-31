'use client';
import { useId } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { LANGUAGE_OPTIONS, THEME_OPTIONS } from '../lib/appearance.mjs';
import styles from './public-shell.module.css';

/** Language and theme pickers. `only` shows one of them, for tight places such as the public navigation bar. */
export default function AppearanceControls({ showLabels = false, className = '', compact = false, only = null }) {
    const id = useId();
    const { theme, updateTheme, initialised: themeReady } = useTheme();
    const { language, changeLanguage, ui, initialised: languageReady } = useLanguage();
    const copy = ui.appearance;
    const themeNames = { system: copy.system, light: copy.light, dark: copy.dark, 'dark-blue': copy.blue, purple: copy.purple, ink: copy.ink, serika: copy.serika, vscode: copy.vscode, carbon: copy.carbon, nord: copy.nord, paper: copy.paper };
    return <div className={[styles.appearance, compact && styles.compactAppearance, className].filter(Boolean).join(' ')}>
        {only !== 'theme' && <div className={styles.control}>
            <label className={showLabels ? styles.controlLabel : styles.visuallyHidden} htmlFor={id + '-language'}>{copy.language}</label>
            <div className={styles.selectWrap}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" /><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z" stroke="currentColor" strokeWidth="1.6" /></svg>
                <select id={id + '-language'} disabled={!languageReady} value={language} onChange={event => changeLanguage(event.target.value)}>
                    {LANGUAGE_OPTIONS.map(option => <option key={option.value} value={option.value} lang={option.value}>{option.label}</option>)}
                </select>
            </div>
        </div>}
        {only !== 'language' && <div className={styles.control}>
            <label className={showLabels ? styles.controlLabel : styles.visuallyHidden} htmlFor={id + '-theme'}>{copy.theme}</label>
            <div className={styles.selectWrap}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
                <select id={id + '-theme'} disabled={!themeReady} value={theme} onChange={event => updateTheme(event.target.value)}>
                    {THEME_OPTIONS.map(option => <option key={option} value={option}>{themeNames[option]}</option>)}
                </select>
            </div>
        </div>}
    </div>;
}
