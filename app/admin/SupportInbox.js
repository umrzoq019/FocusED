'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { CONTACT_RECIPIENT } from '../lib/contact.mjs';
import { useLanguage } from '../contexts/LanguageContext';
import { authFetch } from '../lib/api-client';
import styles from './support-inbox.module.css';

const languageLabels = {
 en: ['Contact inbox', 'Refresh', 'Email delivery', 'Sender email', 'New API key (blank preserves saved key)', 'Save integration', 'Message', 'Status', 'Previous', 'Next', 'Authentication providers', 'Configured', 'Awaiting setup', 'Resolve', 'Mark in progress', 'Retry email', 'Remove saved key'],
 uz: ['Aloqa xabarlari', 'Yangilash', 'Email yuborish', 'Yuboruvchi email', 'Yangi API kalit (bo‘sh bo‘lsa saqlanadi)', 'Sozlamani saqlash', 'Xabar', 'Holat', 'Oldingi', 'Keyingi', 'Kirish xizmatlari', 'Sozlangan', 'Sozlanishi kutilmoqda', 'Hal qilindi', 'Jarayonda deb belgilash', 'Emailni qayta yuborish', 'Saqlangan kalitni o‘chirish'],
 ru: ['Входящие обращения', 'Обновить', 'Отправка email', 'Email отправителя', 'Новый API-ключ (пустое поле сохраняет ключ)', 'Сохранить интеграцию', 'Сообщение', 'Статус', 'Назад', 'Далее', 'Способы входа', 'Настроено', 'Ожидает настройки', 'Решено', 'В работе', 'Повторить email', 'Удалить сохранённый ключ'],
 ko: ['문의 수신함', '새로고침', '이메일 전송', '발신 이메일', '새 API 키 (비워두면 기존 키 유지)', '연동 저장', '메시지', '상태', '이전', '다음', '로그인 제공업체', '설정됨', '설정 대기', '해결됨', '처리 중으로 표시', '이메일 재시도', '저장된 키 제거'],
 zh: ['联系收件箱', '刷新', '邮件发送', '发件邮箱', '新 API 密钥（留空保留现有密钥）', '保存集成', '消息', '状态', '上一页', '下一页', '登录提供商', '已配置', '等待配置', '已解决', '标记为处理中', '重试邮件', '移除已保存密钥'],
};
export default function SupportInbox() {
    const { user } = useAuth(), { language } = useLanguage();
    const labels = languageLabels[language] || languageLabels.en;
    const [data, setData] = useState(null), [page, setPage] = useState(1), [refresh, setRefresh] = useState(0), [loading, setLoading] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState(''), [notice, setNotice] = useState('');
    const [from, setFrom] = useState(''), [key, setKey] = useState(''), [clearKey, setClearKey] = useState(false);
    const generation = useRef(0), identity = `${user?.id}:${user?.isPrimaryAdmin === true}:${JSON.stringify(user?.adminPermissions)}`;
    useEffect(() => { generation.current++; setData(null); setKey(''); setFrom(''); setPage(1); setError(''); setNotice(''); setBusy(false); return () => { generation.current++; }; }, [identity]);
    useEffect(() => {
        const controller = new AbortController(), expected = generation.current;
        setLoading(true); setError('');
        authFetch(`/api/admin/support?page=${page}`, { signal: controller.signal }).then(async response => {
            const result = await response.json();
            if (!response.ok || !result.success) throw new Error(result.error || 'Support could not be loaded.');
            if (!controller.signal.aborted && expected === generation.current) { setData(result); setFrom(result.from); }
        }).catch(failure => { if (!controller.signal.aborted && expected === generation.current) setError(failure.message); }).finally(() => { if (!controller.signal.aborted && expected === generation.current) setLoading(false); });
        return () => controller.abort();
    }, [identity, page, refresh]);
    const mutate = useCallback(async (method, body) => {
        const expected = generation.current; setBusy(true); setError(''); setNotice('');
        try {
            const response = await authFetch('/api/admin/support', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
            const result = await response.json(); if (!response.ok || !result.success) throw new Error(result.error || 'The support change could not be saved.');
            if (expected !== generation.current) return;
            setKey(''); setClearKey(false); setNotice(result.deliveryStatus && result.deliveryStatus !== 'sent' ? `Saved. Email status: ${result.deliveryStatus}.` : 'Saved successfully.'); setRefresh(value => value + 1);
        } catch (failure) { if (expected === generation.current) setError(failure.message); }
        finally { if (expected === generation.current) setBusy(false); }
    }, []);
    return <section className={styles.panel}>
        <div className={styles.heading}><div><h2>{labels[0]}</h2><p>Recipient: {data?.recipient || CONTACT_RECIPIENT}</p></div><button className="btn btn-outline btn-sm" disabled={busy || loading} onClick={() => setRefresh(value => value + 1)}>{labels[1]}</button></div>
        {error && <p role="alert" className={styles.error}>{error}</p>}{notice && <p role="status" className={styles.status}>{notice}</p>}
        {loading && !data && <p role="status">Loading…</p>}
        {data && <>
            <div className={styles.integrations}>
                <div><h3>{labels[10]}</h3>{data.providers ? <ul>{Object.entries(data.providers.providers).map(([provider, enabled]) => <li key={provider}>{provider}: {labels[enabled ? 11 : 12]}</li>)}<li>Phone: {labels[data.providers.phone ? 11 : 12]}</li></ul> : <p>Provider status could not be checked.</p>}<p>Google and SMS activation require provider credentials in Supabase.</p></div>
                {data.canSettings && <form onSubmit={event => { event.preventDefault(); mutate('POST', { from, key, clearKey }); }} className={styles.form}>
                    <h3>{labels[2]} · Resend</h3><p>{labels[data.emailConfigured ? 11 : 12]}. Secret keys have no browser readback.</p>
                    <label>{labels[3]}<input className="input" type="email" required value={from} onChange={event => setFrom(event.target.value)} disabled={busy} /></label>
                    <label>{labels[4]}<input className="input" type="password" autoComplete="new-password" value={key} onChange={event => setKey(event.target.value)} disabled={busy || clearKey} /></label>
                    {data.hasKey && <label className={styles.check}><input type="checkbox" checked={clearKey} onChange={event => { setClearKey(event.target.checked); setKey(''); }} disabled={busy} />{labels[16]}</label>}
                    <button className="btn btn-primary btn-sm" disabled={busy}>{labels[5]}</button>
                </form>}
            </div>
            {data.canSupport && <><div className={styles.messages}>{data.rows.map(row => <article key={row.id} className={styles.message}>
                <div className={styles.heading}><h3>{row.subject}</h3><span>{row.admin_status}</span></div><p>{row.sender_name} · <a href={`mailto:${row.sender_email}`}>{row.sender_email}</a> · {new Date(row.created_at).toLocaleString(language)}</p>
                <p className={styles.body}>{row.message}</p><small>{labels[7]}: {row.delivery_status} · {row.id}</small>
                <div className={styles.actions}>{row.admin_status !== 'in_progress' && <button className="btn btn-outline btn-sm" disabled={busy} onClick={() => mutate('PATCH', { action: 'status', id: row.id, status: 'in_progress' })}>{labels[14]}</button>}{row.admin_status !== 'resolved' && <button className="btn btn-outline btn-sm" disabled={busy} onClick={() => mutate('PATCH', { action: 'status', id: row.id, status: 'resolved' })}>{labels[13]}</button>}{['queued', 'failed'].includes(row.delivery_status) && <button className="btn btn-outline btn-sm" disabled={busy || !data.emailConfigured} onClick={() => mutate('PATCH', { action: 'deliver', id: row.id })}>{labels[15]}</button>}</div>
            </article>)}{!data.rows.length && <p>No contact messages on this page.</p>}</div><div className={styles.actions}><button className="btn btn-outline btn-sm" disabled={page === 1 || loading || busy} onClick={() => setPage(value => value - 1)}>{labels[8]}</button><span>{page}</span><button className="btn btn-outline btn-sm" disabled={!data.hasMore || loading || busy} onClick={() => setPage(value => value + 1)}>{labels[9]}</button></div></>}
        </>}
    </section>;
}
