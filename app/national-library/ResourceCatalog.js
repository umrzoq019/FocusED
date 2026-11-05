'use client';

import { useEffect, useState } from 'react';
import {
    nationalResources, NATIONAL_RESOURCE_CATEGORIES, NATIONAL_LIBRARY_FILTER_KEYS,
    filterNationalResources, parseNationalLibraryFilters,
} from '../../content/uzbek-national-resources.mjs';
import styles from './national-library.module.css';

const defaults = parseNationalLibraryFilters();
const subjects = [...new Set(nationalResources.map(resource => resource.subject))].sort((a, b) => a.localeCompare(b, 'uz'));
const grades = [...new Set(nationalResources.flatMap(resource => resource.grades))].sort((a, b) => a - b);
const years = [...new Set(nationalResources.map(resource => resource.year).filter(Boolean))].sort((a, b) => b - a);

export default function ResourceCatalog() {
    const [filters, setFilters] = useState(defaults);
    const [ready, setReady] = useState(false);
    useEffect(() => {
        const readLocation = () => setFilters(parseNationalLibraryFilters(window.location.search));
        readLocation();
        setReady(true);
        window.addEventListener('popstate', readLocation);
        return () => window.removeEventListener('popstate', readLocation);
    }, []);
    useEffect(() => {
        if (!ready) return;
        const params = new URLSearchParams(window.location.search);
        for (const key of NATIONAL_LIBRARY_FILTER_KEYS) {
            if (filters[key] && !(key === 'sort' && filters[key] === 'newest')) params.set(key, filters[key]);
            else params.delete(key);
        }
        const query = params.toString();
        window.history.replaceState(window.history.state, '', window.location.pathname + (query ? `?${query}` : '') + window.location.hash);
    }, [filters, ready]);
    const change = (key, value) => setFilters(current => ({ ...current, [key]: value }));
    const resources = filterNationalResources(nationalResources, filters);
    const hasFilters = NATIONAL_LIBRARY_FILTER_KEYS.some(key => filters[key] !== defaults[key]);
    return <section id="kutubxona" className={styles.catalog} aria-labelledby="catalog-title">
        <div className={styles.catalogHeading}><div><p className={styles.eyebrow}>Darsliklar va hujjatlar</p><h2 id="catalog-title">O‘zingizga keraklisini toping.</h2></div><span className={styles.total}>{nationalResources.length} ta manba</span></div>
        <div className={styles.categoryTabs} aria-label="Material turi">
            <button type="button" aria-pressed={!filters.category} onClick={() => setFilters(current => ({ ...current, category: '', subject: '', grade: '' }))}>Barchasi <span>{nationalResources.length}</span></button>
            {Object.entries(NATIONAL_RESOURCE_CATEGORIES).map(([value, label]) => <button type="button" key={value} aria-pressed={filters.category === value} onClick={() => setFilters(current => ({ ...current, category: value, subject: '', grade: '' }))}>{label}<span>{nationalResources.filter(resource => resource.category === value).length}</span></button>)}
        </div>
        <form className={styles.filters} onSubmit={event => event.preventDefault()} role="search" aria-label="Kutubxonadan qidirish">
            <label className={styles.searchField}>Kalit so‘z<input name="query" type="search" autoComplete="off" value={filters.query} onChange={event => change('query', event.target.value)} placeholder="Masalan: algebra, ona tili, CEFR…" /></label>
            <label>Fan<select name="subject" value={filters.subject} onChange={event => change('subject', event.target.value)}><option value="">Barcha fanlar</option>{subjects.map(subject => <option value={subject} key={subject}>{subject}</option>)}</select></label>
            <label>Sinf<select name="grade" value={filters.grade} onChange={event => change('grade', event.target.value)}><option value="">Barcha sinflar</option>{grades.map(grade => <option value={grade} key={grade}>{grade}-sinf</option>)}</select></label>
            <label>Nashr / qabul yili<select name="year" value={filters.year} onChange={event => change('year', event.target.value)}><option value="">Barcha yillar</option><option value="2022+">2022 va undan yangi</option>{years.map(year => <option value={year} key={year}>{year}</option>)}<option value="unknown">Nashr yili ko‘rsatilmagan</option></select></label>
            <label>Saralash<select name="sort" value={filters.sort} onChange={event => change('sort', event.target.value)}><option value="newest">Eng yangi avval</option><option value="oldest">Eski nashrlar avval</option><option value="official">Rasmiy manbalar avval</option><option value="subject">Fan bo‘yicha</option><option value="title">Nom bo‘yicha</option></select></label>
        </form>
        <div className={styles.resultsBar}><p role="status" aria-live="polite" aria-atomic="true"><strong>{resources.length}</strong> ta material topildi{filters.year === '2022+' ? ' · Faqat yili tasdiqlangan materiallar' : ''}.</p>{hasFilters && <button type="button" onClick={() => setFilters(defaults)}>Filtrlarni tozalash</button>}</div>
        {resources.length ? <div className={styles.grid}>{resources.map(resource => <article key={resource.id} className={styles.card}>
            <div className={styles.cardTop}><span className={styles.category}>{NATIONAL_RESOURCE_CATEGORIES[resource.category]}</span><span className={resource.sourceType === 'official' ? styles.officialBadge : styles.mirrorBadge}>{resource.sourceType === 'official' ? 'Rasmiy manba' : 'Tashqi nusxa'}</span></div>
            <p className={styles.cardMeta}><span>{resource.yearLabel || 'Nashr yili ko‘rsatilmagan'}</span><span aria-hidden="true"> · </span>{resource.grades.length > 0 && <><span>{resource.grades.join('–')}-sinf</span><span aria-hidden="true"> · </span></>}<span>{resource.format}</span></p>
            <h3><a href={resource.url} target="_blank" rel="noopener noreferrer">{resource.title}</a></h3>
            <p className={styles.summary}>{resource.summary}</p>
            <p className={styles.sourceName}>{resource.sourceName}</p>
            <details className={styles.evidence}><summary>Nashr va manba dalili</summary><p>{resource.yearEvidence}</p><a href={resource.sourceUrl} target="_blank" rel="noopener noreferrer">Manba sahifasi <span aria-hidden="true">↗</span><span className={styles.srOnly}> (yangi oynada)</span></a><p className={styles.checkDate}>Tekshirildi: <time dateTime={resource.checkedAt}>04.11.2026</time></p></details>
            <a className={styles.openResource} href={resource.url} target="_blank" rel="noopener noreferrer">{resource.format === 'PDF' ? 'PDFni ochish' : resource.format === 'JPG' ? 'Namunani ochish' : 'Rasmiy sahifani ochish'}<span aria-hidden="true">↗</span><span className={styles.srOnly}> (yangi oynada)</span></a>
        </article>)}</div> : <div className={styles.empty}><h3>Bu filtrlarga mos material topilmadi.</h3><p>Kalit so‘zni qisqartiring yoki boshqa fan, sinf va yilni tanlang.</p><button type="button" onClick={() => setFilters(defaults)}>Barcha materiallarni ko‘rsatish</button></div>}
        <p className={styles.catalogFootnote}>Bu tanlangan manbalar katalogi. U barcha sinflar yoki imtihon mavzularini to‘liq qamrab olmaydi. Imtihon talablari o‘zgarsa, rasmiy manba sahifasidagi yangilanishni tekshiring.</p>
    </section>;
}
