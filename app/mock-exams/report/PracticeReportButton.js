'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '../../contexts/LanguageContext';
import { practiceReportKey } from '../../lib/practice-report.mjs';

const labels = {
    en: ['Open my report', 'This browser could not open a report. Keep this result page open.'],
    uz: ['Hisobotimni ochish', 'Brauzer hisobotni ocha olmadi. Natija sahifasini ochiq qoldiring.'],
    ru: ['Открыть мой отчёт', 'Браузер не смог открыть отчёт. Оставьте страницу результатов открытой.'],
};

export default function PracticeReportButton({ actor, title, getItems, finishedAt, assessmentGrade }) {
    const { language } = useLanguage();
    const [error, setError] = useState('');
    const router = useRouter();
    const copy = labels[language] || labels.en;
    function open() {
        if (!actor) return;
        try {
            const items = getItems();
            if (!items.length) throw new Error();
            const openedAt = Date.now();
            sessionStorage.setItem(practiceReportKey(actor), JSON.stringify({ title, items, openedAt, finishedAt: finishedAt ?? openedAt, assessmentGrade }));
            router.push('/mock-exams/report/practice');
        } catch { setError(copy[1]); }
    }
    return <div>
        <button type="button" className="btn btn-primary btn-sm" disabled={!actor} onClick={open}>{copy[0]}</button>
        {error && <p role="alert">{error}</p>}
    </div>;
}
