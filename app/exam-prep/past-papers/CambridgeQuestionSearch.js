'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { cambridgeLevels, cambridgeStatuses, readCambridgeProgress, searchCambridgeQuestions } from '../../lib/cambridge-topical-search.mjs';
import DualLibraryToggle from '../../components/DualLibraryToggle';
import styles from './search.module.css';

const translations = {
    en: {
        title: 'Cambridge topical question finder', back: 'Exam preparation',
        intro: 'Find selected questions by topic, syllabus code or year. Open the publisher’s PDF at the question page.',
        query: 'Topic or keyword', level: 'Level', code: 'Syllabus code', paper: 'Paper', year: 'Year', difficulty: 'Difficulty', status: 'Progress',
        all: 'All', easy: 'Easy', medium: 'Medium', hard: 'Hard', unattempted: 'Unattempted', wrong: 'Wrong', mastered: 'Mastered',
        scheme: 'Open mark scheme', question: 'Open question', empty: 'No questions match these filters.', clear: 'Clear filters',
        saved: 'Progress is saved in this browser. FocusED assigns the difficulty labels.',
    },
    uz: {
        title: 'Cambridge savollarini mavzu bo‘yicha toping', back: 'Imtihonga tayyorgarlik',
        intro: 'Savollarni mavzu, dastur kodi yoki yil bo‘yicha toping. Nashriyot PDF fayli kerakli sahifada ochiladi.',
        query: 'Mavzu yoki kalit so‘z', level: 'Daraja', code: 'Dastur kodi', paper: 'Variant', year: 'Yil', difficulty: 'Qiyinlik', status: 'Natija',
        all: 'Barchasi', easy: 'Oson', medium: 'O‘rtacha', hard: 'Qiyin', unattempted: 'Hali yechilmagan', wrong: 'Xato', mastered: 'O‘zlashtirilgan',
        scheme: 'Baholash mezonini ochish', question: 'Savolni ochish', empty: 'Bu filtrlarga mos savol topilmadi.', clear: 'Filtrlarni tozalash',
        saved: 'Natijalar shu brauzerda saqlanadi. Qiyinlik darajalarini FocusED belgilaydi.',
    },
    ru: {
        title: 'Поиск заданий Cambridge по темам', back: 'Подготовка к экзаменам',
        intro: 'Найдите задания по теме, коду программы или году. Откройте PDF издателя на нужной странице.',
        query: 'Тема или ключевое слово', level: 'Уровень', code: 'Код программы', paper: 'Вариант', year: 'Год', difficulty: 'Сложность', status: 'Прогресс',
        all: 'Все', easy: 'Легко', medium: 'Средне', hard: 'Сложно', unattempted: 'Без попытки', wrong: 'Ошибка', mastered: 'Освоено',
        scheme: 'Открыть схему оценивания', question: 'Открыть задание', empty: 'Нет заданий по этим фильтрам.', clear: 'Сбросить фильтры',
        saved: 'Прогресс сохраняется в этом браузере. Сложность определяет FocusED.',
    },
};
const defaults = { query: '', level: '', code: '', paper: '', year: '', difficulty: '', status: '' };

export default function CambridgeQuestionSearch({ rows, initialLevel, initialCode }) {
    const { user, loading } = useAuth();
    const { language } = useLanguage();
    const copy = translations[language] || translations.en;
    const key = 'focused:cambridge-topic:v1:' + encodeURIComponent(user?.id || 'guest');
    const [filters, setFilters] = useState({ ...defaults, level: initialLevel, code: initialCode });
    const [saved, setSaved] = useState({ key: '', progress: {} });
    const [temporary, setTemporary] = useState(false);
    const valid = !loading && saved.key === key;
    const progress = valid ? saved.progress : {};
    const matches = useMemo(() => searchCambridgeQuestions(rows, filters, progress), [rows, filters, progress]);
    const codes = useMemo(() => [...new Map(rows.map(row => [row.code, row.title.replace(/^(IGCSE|AS|A Level) /, '')]))]
        .sort(([a], [b]) => a.localeCompare(b)).map(([code, subject]) => [code, code + ' · ' + subject]), [rows]);
    const papers = useMemo(() => [...new Set(searchCambridgeQuestions(rows, { code: filters.code, level: filters.level }).map(row => row.paper))].sort(),
        [rows, filters.code, filters.level]);
    useEffect(() => {
        if (loading) return;
        const sync = () => {
            try { setSaved({ key, progress: readCambridgeProgress(localStorage, key, rows) }); }
            catch { setSaved({ key, progress: {} }); setTemporary(true); }
        };
        setTemporary(false);
        sync();
        const onStorage = event => { if (event.key === key) sync(); };
        window.addEventListener('storage', onStorage);
        return () => window.removeEventListener('storage', onStorage);
    }, [key, loading, rows]);

    const update = (field, value) => setFilters(current => ({
        ...current, [field]: value,
        ...(field === 'code' || field === 'level' ? { paper: '' } : {}),
    }));
    function setProgress(id, status) {
        if (!valid) return;
        const next = { ...progress };
        if (status === 'unattempted') delete next[id];
        else next[id] = status;
        try { localStorage.setItem(key, JSON.stringify(next)); }
        catch { setTemporary(true); }
        setSaved({ key, progress: next });
    }

    return <div className={styles.page}>
        <Link href="/exam-prep">← {copy.back}</Link>
        <header><h1>{copy.title}</h1><p>{copy.intro}</p></header>
        <DualLibraryToggle active="paper" />
        <div className={styles.filters}>
            <label className={styles.query}>{copy.query}<input className="form-input" type="search" value={filters.query} maxLength={140} onChange={event => update('query', event.target.value)}/></label>
            {[
                ['level', cambridgeLevels],
                ['code', codes],
                ['paper', papers.map(paper => [paper, paper])],
                ['year', [...new Set(rows.map(row => row.year))].sort((a, b) => b - a).map(year => [year, year])],
                ['difficulty', ['easy', 'medium', 'hard'].map(value => [value, copy[value]])],
                ['status', cambridgeStatuses.map(value => [value, copy[value]])],
            ].map(([field, options]) => <label key={field}>{copy[field]}<select className="form-input" value={filters[field]} onChange={event => update(field, event.target.value)}>
                <option value="">{copy.all}</option>{options.map(([value, name]) => <option value={value} key={value}>{name}</option>)}
            </select></label>)}
        </div>
        <div className={styles.summary}><p role="status">{matches.length} / {rows.length}</p><button type="button" className="btn btn-ghost btn-sm" onClick={() => setFilters(defaults)}>{copy.clear}</button></div>
        <p className={styles.note}>{temporary ? ({
            en: 'Browser storage is unavailable. Progress will last for this visit.',
            uz: 'Brauzer xotirasi mavjud emas. Natijalar shu tashrif davomida saqlanadi.',
            ru: 'Хранилище браузера недоступно. Прогресс сохранится до конца этого сеанса.',
        })[language] || 'Progress will last for this visit.' : copy.saved}</p>
        {!matches.length ? <p>{copy.empty}</p> : <ul className={styles.cards}>{matches.map(row => <li key={row.id} className={styles.card}>
            <span className={styles.note}>{row.code}/{row.paper} · {row.session} {row.year} · Q{row.number} · {copy[row.difficulty]}</span>
            <h2 lang="en">{row.topic}</h2>
            <div className={styles.actions}>
                <a className="btn btn-primary btn-sm" href={row.url} target="_blank" rel="noopener noreferrer">{copy.question} ↗</a>
                {row.schemeUrl && <a className="btn btn-secondary btn-sm" href={row.schemeUrl} target="_blank" rel="noopener noreferrer">{copy.scheme} ↗</a>}
                <label className={styles.status}>{copy.status}<select aria-label={copy.status + ' · ' + row.topic} value={progress[row.id] || 'unattempted'} disabled={!valid} onChange={event => setProgress(row.id, event.target.value)}>
                    {cambridgeStatuses.map(status => <option key={status} value={status}>{copy[status]}</option>)}
                </select></label>
            </div>
        </li>)}</ul>}
    </div>;
}
