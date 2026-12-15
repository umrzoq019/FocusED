// The interface language as an Intl locale, so dates and times follow the language the
// student picked rather than the browser's own (a Russian browser used to show Russian
// dates in the English interface). LanguageContext keeps <html lang> in step.
const TAGS = { en: 'en-GB', uz: 'uz-Latn-UZ', ru: 'ru-RU', ko: 'ko-KR', zh: 'zh-CN' };

export function localeTag(language = 'en') {
    return TAGS[String(language).slice(0, 2)] || TAGS.en;
}

export function uiLocale() {
    if (typeof document === 'undefined') return TAGS.en;
    return localeTag(document.documentElement.lang || 'en');
}
