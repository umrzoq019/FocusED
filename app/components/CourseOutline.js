'use client';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ProductIcon } from './AppIcons';
import { revealOutlineItem } from '../lib/outline-navigation.mjs';
import styles from './course-outline.module.css';

const COPY = {
    en: { title: 'Course outline', units: 'units', lessons: 'lessons', empty: 'Your teacher has not added lessons yet.', loading: 'Loading curriculum…', noLessons: 'No lessons yet', search: 'Find a unit or lesson', noMatch: 'No matching units or lessons.', complete: 'completed' },
    uz: { title: 'Kurs rejasi', units: 'bo‘lim', lessons: 'dars', empty: 'O‘qituvchi hali dars qo‘shmagan.', loading: 'Kurs rejasi yuklanmoqda…', noLessons: 'Hali darslar yo‘q', search: 'Bo‘lim yoki darsni topish', noMatch: 'Mos bo‘lim yoki dars topilmadi.', complete: 'tugallangan' },
    ru: { title: 'План курса', units: 'разделов', lessons: 'уроков', empty: 'Преподаватель ещё не добавил уроки.', loading: 'Загрузка плана…', noLessons: 'Уроков пока нет', search: 'Найти раздел или урок', noMatch: 'Подходящих разделов и уроков нет.', complete: 'завершено' },
    ko: { title: '강좌 목차', units: '단원', lessons: '수업', empty: '선생님이 아직 수업을 추가하지 않았어요.', loading: '목차를 불러오는 중…', noLessons: '아직 수업이 없어요', search: '단원 또는 수업 찾기', noMatch: '일치하는 단원이나 수업이 없어요.', complete: '완료' },
    zh: { title: '课程目录', units: '个单元', lessons: '节课', empty: '教师尚未添加课程。', loading: '正在加载目录…', noLessons: '暂无课程', search: '查找单元或课程', noMatch: '没有匹配的单元或课程。', complete: '已完成' },
};

export default function CourseOutline({ units, lessons, completed, lessonId, onSelect, language = 'en', loading = false, hidden = false }) {
    const copy = COPY[language] || COPY.en;
    const id = useId(), scrollRef = useRef(null), activeRef = useRef(null);
    const [search, setSearch] = useState('');
    const activeUnit = lessons.find(lesson => lesson.id === lessonId)?.subtopicId;
    const [expanded, setExpanded] = useState(() => new Set([activeUnit || units[0]?.id]));
    const groups = useMemo(() => {
        const grouped = new Map(units.map(unit => [unit.id, { unit, lessons: [] }]));
        for (const lesson of lessons) grouped.get(lesson.subtopicId)?.lessons.push(lesson);
        return [...grouped.values()];
    }, [units, lessons]);
    const query = search.trim().toLocaleLowerCase();
    const visible = groups.flatMap(group => {
        if (!query || group.unit.title.toLocaleLowerCase().includes(query)) return [{ ...group, allLessons: group.lessons }];
        const matches = group.lessons.filter(lesson => lesson.title.toLocaleLowerCase().includes(query));
        return matches.length ? [{ ...group, allLessons: group.lessons, lessons: matches }] : [];
    });

    useEffect(() => {
        if (!activeUnit) return;
        setExpanded(previous => previous.has(activeUnit) ? previous : new Set([...previous, activeUnit]));
    }, [activeUnit]);

    useEffect(() => {
        if (hidden) return;
        // Reveal the selected lesson within the outline, without scrolling the
        // document away from the material the learner has just opened.
        revealOutlineItem(scrollRef.current, activeRef.current);
    }, [lessonId, activeUnit, expanded, hidden, query]);

    return <section className={styles.outline} hidden={hidden} id="course-curriculum" aria-labelledby={id + '-title'}>
        <header className={styles.header}><h2 id={id + '-title'}>{copy.title}</h2><p>{units.length} {copy.units} · {lessons.length} {copy.lessons}</p>
            {lessons.length > 8 && <input type="search" className={styles.search} maxLength={200} aria-label={copy.search} placeholder={copy.search} value={search} onChange={event => setSearch(event.target.value)} />}
        </header>
        <nav ref={scrollRef} className={styles.list} aria-label={copy.title} tabIndex={0}>
            {!units.length && <p className={styles.empty} role="status">{loading ? copy.loading : copy.empty}</p>}
            {units.length > 0 && !visible.length && <p className={styles.empty} role="status">{copy.noMatch}</p>}
            {visible.map(({ unit, lessons: items, allLessons }) => {
                const done = allLessons.reduce((count, lesson) => count + Number(completed.has(lesson.id)), 0);
                const open = Boolean(query) || expanded.has(unit.id);
                return <details className={styles.unit} key={unit.id} open={open} onToggle={event => {
                    if (query) return;
                    const nextOpen = event.currentTarget.open;
                    setExpanded(previous => {
                        if (previous.has(unit.id) === nextOpen) return previous;
                        const next = new Set(previous);
                        if (nextOpen) next.add(unit.id); else next.delete(unit.id);
                        return next;
                    });
                }}>
                    <summary><span className={styles.unitTitle}>{unit.title}</span><small aria-label={`${done} / ${allLessons.length} ${copy.complete}`}>{done}/{allLessons.length}</small></summary>
                    {!items.length && <p className={styles.empty}>{copy.noLessons}</p>}
                    {items.map(lesson => <button type="button" ref={lesson.id === lessonId ? activeRef : undefined} className={styles.lesson} key={lesson.id} onClick={() => onSelect(lesson.id)} aria-current={lesson.id === lessonId ? 'step' : undefined}>
                        <ProductIcon name={completed.has(lesson.id) ? 'checkCircle' : 'circle'} size={16}/><span>{lesson.title}</span>
                    </button>)}
                </details>;
            })}
        </nav>
    </section>;
}
