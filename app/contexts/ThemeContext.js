'use client';
import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { validTheme } from '../lib/appearance.mjs';
import '../theme-tokens.css';

const ThemeContext = createContext(null);
export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState('system');
    const [resolvedTheme, setResolvedTheme] = useState('light');
    const [initialised, setInitialised] = useState(false);
    const applyTheme = useCallback((preference) => {
        const resolved = preference === 'system'
            ? (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
            : preference;
        document.documentElement.dataset.theme = resolved;
        document.documentElement.dataset.themePreference = preference;
        document.documentElement.style.colorScheme = (resolved === 'light' || resolved === 'ink') ? 'light' : 'dark';
        setResolvedTheme(resolved);
    }, []);
    useEffect(() => {
        let storedTheme = 'system';
        try { storedTheme = validTheme(localStorage.getItem('focused_theme')); } catch { /* System mode works without storage. */ }
        setTheme(storedTheme);
        applyTheme(storedTheme);
        setInitialised(true);
        const sync = event => {
            if (event.key !== 'focused_theme' && event.key !== null) return;
            const next = validTheme(event.newValue);
            setTheme(next);
            applyTheme(next);
        };
        window.addEventListener('storage', sync);
        return () => window.removeEventListener('storage', sync);
    }, [applyTheme]);
    useEffect(() => {
        if (!initialised) return;
        applyTheme(theme);
        if (theme !== 'system' || !window.matchMedia) return;
        const query = window.matchMedia('(prefers-color-scheme: dark)');
        const sync = () => applyTheme('system');
        query.addEventListener?.('change', sync);
        return () => query.removeEventListener?.('change', sync);
    }, [theme, initialised, applyTheme]);
    const updateTheme = useCallback((newTheme) => {
        const next = validTheme(newTheme);
        setTheme(next);
        applyTheme(next);
        try { localStorage.setItem('focused_theme', next); } catch { /* Keep the tab usable in restricted browsing. */ }
    }, [applyTheme]);
    const value = useMemo(() => ({ theme, resolvedTheme, updateTheme, initialised }), [theme, resolvedTheme, updateTheme, initialised]);
    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) throw new Error('useTheme must be used within ThemeProvider');
    return context;
}
