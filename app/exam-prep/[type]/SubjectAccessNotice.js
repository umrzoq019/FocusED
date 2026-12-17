'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from './prep.module.css';

const COPY = {
    en: { title: 'You are previewing this unit', guest: 'Sign in and add this subject to My courses to open every lesson and question. The first unit of every subject is free to study in full.', free: limit => `Free accounts study ${limit ? limit + ' subjects' : 'a set number of subjects'} in full: the ones in My courses. The first unit of every subject is always open.`, hidden: (m, q) => [m && `${m} more ${m === 1 ? 'lesson' : 'lessons'}`, q && `${q} more practice ${q === 1 ? 'question' : 'questions'}`].filter(Boolean).join(' and ') + ' in this unit.', add: 'Add to My courses', adding: 'Adding…', signIn: 'Sign in', premium: 'See Premium', added: 'Added. Every unit is now open.' },
    uz: { title: 'Siz ushbu bo‘limning namunasini ko‘ryapsiz', guest: 'Barcha dars va savollarni ochish uchun tizimga kiring va fanni Mening kurslarimga qo‘shing. Har bir fanning birinchi bo‘limi to‘liq bepul.', free: limit => `Bepul hisobda ${limit ? limit + ' ta fan' : 'cheklangan fanlar'} to‘liq ochiq: Mening kurslarimdagilar. Har bir fanning birinchi bo‘limi doim ochiq.`, hidden: (m, q) => [m && `yana ${m} ta dars`, q && `yana ${q} ta savol`].filter(Boolean).join(' va ') + ' bor.', add: 'Mening kurslarimga qo‘shish', adding: 'Qo‘shilmoqda…', signIn: 'Kirish', premium: 'Premium', added: 'Qo‘shildi. Barcha bo‘limlar ochiq.' },
    ru: { title: 'Вы смотрите превью этого раздела', guest: 'Войдите и добавьте предмет в «Мои курсы», чтобы открыть все уроки и вопросы. Первый раздел каждого предмета открыт полностью.', free: limit => `В бесплатном аккаунте полностью открыты ${limit ? limit + ' предмета' : 'несколько предметов'}: те, что в «Моих курсах». Первый раздел каждого предмета открыт всегда.`, hidden: (m, q) => [m && `ещё уроков: ${m}`, q && `ещё вопросов: ${q}`].filter(Boolean).join(', ') + '.', add: 'Добавить в мои курсы', adding: 'Добавляем…', signIn: 'Войти', premium: 'Premium', added: 'Добавлено. Все разделы открыты.' },
};

/** Explains a unit preview and offers the next step: sign in, add the subject to My courses, or Premium. */
export default function SubjectAccessNotice({ access, language, courseId, enroll, hiddenMaterials, hiddenQuestions, signInHref }) {
    const copy = COPY[language] || COPY.en;
    const [limit, setLimit] = useState(null), [busy, setBusy] = useState(false), [message, setMessage] = useState('');
    useEffect(() => {
        let live = true;
        fetch('/api/premium').then(response => response.ok ? response.json() : null).then(plan => { if (live && Number.isInteger(plan?.free_courses)) setLimit(plan.free_courses); }).catch(() => {});
        return () => { live = false; };
    }, []);
    const add = async () => {
        if (!courseId || busy) return;
        setBusy(true); setMessage('');
        try { const result = await enroll(courseId); setMessage(result?.success ? copy.added : result?.error || ''); }
        catch (error) { setMessage(error?.message || 'This subject could not be added.'); }
        finally { setBusy(false); }
    };
    const hidden = hiddenMaterials || hiddenQuestions ? copy.hidden(hiddenMaterials, hiddenQuestions) : '';
    return <aside className={styles.accessNotice} aria-labelledby="access-notice-heading">
        <h2 id="access-notice-heading">{copy.title}</h2>
        <p>{hidden} {access.reason === 'guest' ? copy.guest : copy.free(limit)}</p>
        <div className={styles.accessActions}>
            {access.reason === 'guest' ? <Link className="btn btn-primary" href={signInHref}>{copy.signIn}</Link>
                : courseId && <button type="button" className="btn btn-primary" onClick={add} disabled={busy}>{busy ? copy.adding : copy.add}</button>}
            <Link className="btn btn-outline" href="/premium">{copy.premium}</Link>
        </div>
        {message && <p role="status">{message}</p>}
    </aside>;
}
