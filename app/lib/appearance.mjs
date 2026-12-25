export const THEME_OPTIONS = ['system', 'light', 'dark', 'dark-blue', 'purple', 'ink'];
export const LANGUAGE_OPTIONS = [
    { value: 'en', label: 'English' }, { value: 'uz', label: 'Oʻzbek' },
    { value: 'ru', label: 'Русский' }, { value: 'ko', label: '한국어' }, { value: 'zh', label: '简体中文' },
];
export function validTheme(value) { return THEME_OPTIONS.includes(value) ? value : 'system'; }
export function validLanguage(value) { return LANGUAGE_OPTIONS.some(option => option.value === value) ? value : 'en'; }
// Inline before first paint; storage-blocked browsers still follow system preference.
export const THEME_BOOTSTRAP = "(function(){var t='system',l='en';try{t=localStorage.getItem('focused_theme')||t;l=localStorage.getItem('focused_lang')||l}catch(e){}if(!['system','light','dark','dark-blue','purple','ink'].includes(t))t='system';if(!['en','uz','ru','ko','zh'].includes(l))l='en';var r=t==='system'?(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):t;document.documentElement.dataset.theme=r;document.documentElement.dataset.themePreference=t;document.documentElement.style.colorScheme=(r==='light'||r==='ink')?'light':'dark';document.documentElement.lang=l})()";
