'use client';

import { useLanguage } from '../../contexts/LanguageContext';
import { assessmentLanguage } from '../../lib/uzbekistan-assessments.mjs';
import { assessmentCopy } from './copy.mjs';
import styles from './assessment.module.css';

export function useAssessmentLanguage() {
    const { language, changeLanguage } = useLanguage();
    const locale = assessmentLanguage(language);
    return { locale, changeLanguage, copy: assessmentCopy[locale] };
}

export default function AssessmentHeader({ title, description, children }) {
    const { locale, changeLanguage, copy } = useAssessmentLanguage();
    return <header className={styles.header}>
        <div className={styles.topline}>
            {children}
            <label className={styles.language}>{copy.language}
                <select value={locale} onChange={event => changeLanguage(event.target.value)}>
                    <option value="en">English</option>
                    <option value="uz">O‘zbekcha</option>
                    <option value="ru">Русский</option>
                </select>
            </label>
        </div>
        <h1>{title}</h1>
        <p>{description}</p>
    </header>;
}
