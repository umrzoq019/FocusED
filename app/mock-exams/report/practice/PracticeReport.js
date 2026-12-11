'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { useLanguage } from '../../../contexts/LanguageContext';
import { createPracticeReport, practiceReportKey, readPracticeReport } from '../../../lib/practice-report.mjs';
import ReportResults from '../ReportResults';
import styles from '../report.module.css';

const labels = {
    en: ['Your practice report', 'My practice attempt', 'Report language', 'Practice results are available in the tab where you finished the mock.', 'Browse practice tests', 'Manual class reports', 'General', 'Opening your result…'],
    uz: ['Mashq hisobotingiz', 'Mashq natijam', 'Hisobot tili', 'Natija testni tugatgan brauzer oynasida ochiladi.', 'Mashq testlari', 'Sinf hisoboti', 'Umumiy', 'Natija ochilmoqda…'],
    ru: ['Ваш отчёт по тренировке', 'Моя тренировка', 'Язык отчёта', 'Результат доступен во вкладке, в которой вы завершили тест.', 'Тренировочные тесты', 'Отчёты для класса', 'Общее', 'Открываем результат…'],
};

export default function PracticeReport() {
    const { user, loading } = useAuth();
    const { language: preferred } = useLanguage();
    const [choice, setChoice] = useState('');
    const language = choice || (Object.hasOwn(labels, preferred) ? preferred : 'en');
    const copy = labels[language];
    const key = practiceReportKey(user?.id || 'guest');
    const [saved, setSaved] = useState({ key: '', snapshot: null });
    const [status, setStatus] = useState('');
    useEffect(() => {
        if (loading) return;
        let snapshot = null;
        try { snapshot = readPracticeReport(sessionStorage.getItem(key)); } catch {}
        setSaved({ key, snapshot });
    }, [loading, key]);
    const ready = !loading && saved.key === key;
    const snapshot = ready ? saved.snapshot : null;
    const report = useMemo(() => snapshot ? createPracticeReport(snapshot, copy[1], copy[6], language) : null, [snapshot, copy, language]);
    return <div className={styles.page} lang={language}>
        <nav className={styles.breadcrumbs}><Link href="/mock-exams">← {copy[4]}</Link><Link href="/mock-exams/report">{copy[5]}</Link></nav>
        <header className={styles.header}><h1>{copy[0]}</h1>{report && <p>{report.title}</p>}</header>
        {!ready ? <p role="status">{copy[7]}</p> : !report ? <p>{copy[3]}</p> : <>
            <div className={styles.fields}><label>{copy[2]}<select value={language} onChange={event => setChoice(event.target.value)}>
                <option value="en">English</option><option value="uz">O‘zbekcha</option><option value="ru">Русский</option>
            </select></label></div>
            <ReportResults graded={report.graded} keyData={report.key} test={report.title} dateLabel={report.date} language={language} shareUrl={report.practiceUrl} showRank={false} personal onStatus={setStatus} />
            <p role="status" aria-live="polite">{status}</p>
        </>}
    </div>;
}
