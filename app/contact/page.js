'use client';
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { authFetch } from '../lib/api-client';
import { CONTACT_RECIPIENT, contactMailto } from '../lib/contact.mjs';
import styles from './contact.module.css';
import SocialLinks from '../components/SocialLinks';

const copy = {
 en: { queued: 'Saved in the administrator inbox. Automatic email delivery is not connected yet; you can also send directly by email.', direct: 'Open your email app', accepted: 'Saved, and accepted by the email service.', uncertain: 'Saved in the administrator inbox. Email delivery could not be confirmed.', ref: 'Message reference', setup: 'Automatic email delivery is awaiting setup. This form still saves your message for administrators.' },
 uz: { queued: 'Xabar admin pochta qutisiga saqlandi. Avtomatik elektron pochta hali ulanmagan; bevosita email yuborishingiz ham mumkin.', direct: 'Email dasturini ochish', accepted: 'Saqlandi va email xizmati qabul qildi.', uncertain: 'Admin qutisiga saqlandi. Email yuborilgani tasdiqlanmadi.', ref: 'Xabar raqami', setup: 'Avtomatik email sozlanmagan. Ushbu shakl xabaringizni administratorlarga saqlaydi.' },
 ru: { queued: 'Сообщение сохранено для администраторов. Автоматическая отправка email пока не подключена; можно написать напрямую.', direct: 'Открыть почту', accepted: 'Сохранено и принято почтовым сервисом.', uncertain: 'Сохранено для администраторов. Отправка email не подтверждена.', ref: 'Номер сообщения', setup: 'Автоматическая почта ожидает настройки. Форма сохраняет сообщение для администраторов.' },
 ko: { queued: '관리자 수신함에 저장되었습니다. 자동 이메일 전송은 아직 연결되지 않았습니다. 이메일로 직접 보낼 수도 있습니다.', direct: '이메일 앱 열기', accepted: '저장되었으며 이메일 서비스에서 접수했습니다.', uncertain: '관리자 수신함에 저장되었습니다. 이메일 전송을 확인할 수 없습니다.', ref: '메시지 참조 번호', setup: '자동 이메일 전송 설정이 필요합니다. 이 양식은 관리자에게 메시지를 저장합니다.' },
 zh: { queued: '已保存到管理员收件箱。自动邮件发送尚未连接，您也可以直接发送电子邮件。', direct: '打开邮件应用', accepted: '已保存，邮件服务已接受。', uncertain: '已保存到管理员收件箱，尚无法确认邮件发送。', ref: '消息编号', setup: '自动邮件发送尚待配置。此表单仍会为管理员保存消息。' },
};
export default function ContactPage() {
    const { ui, language } = useLanguage(), { user, loading: authLoading } = useAuth();
    const labels = ui.contact, extra = copy[language] || copy.en;
    const [form, setForm] = useState({ name: '', email: '', subject: '', message: '', website: '' }), [requestId, setRequestId] = useState('');
    const [busy, setBusy] = useState(false), [error, setError] = useState(''), [receipt, setReceipt] = useState(null), [emailConfigured, setEmailConfigured] = useState(false);
    const actor = user?.id || 'guest';
    const [formActor, setFormActor] = useState(null);
    const actorRef = useRef(actor); actorRef.current = actor;
    const ready = !authLoading && Boolean(requestId) && formActor === actor;
    const checking = { en: 'Checking your account…', uz: 'Hisobingiz tekshirilmoqda…', ru: 'Проверяем ваш аккаунт…', ko: '계정을 확인하는 중…', zh: '正在检查账户…' }[language] || 'Checking your account…';
    const generation = useRef(0);
    useEffect(() => { setRequestId(crypto.randomUUID()); }, []);
    useEffect(() => { generation.current++; setForm({ name: [user?.firstName, user?.surname].filter(Boolean).join(' '), email: user?.email || '', subject: '', message: '', website: '' }); setFormActor(actor); setReceipt(null); setError(''); setBusy(false); setRequestId(crypto.randomUUID()); return () => { generation.current++; }; }, [actor]);
    useEffect(() => { const controller = new AbortController(); fetch('/api/contact', { signal: controller.signal }).then(response => response.json()).then(result => { if (!controller.signal.aborted) setEmailConfigured(result.emailConfigured === true); }).catch(() => {}); return () => controller.abort(); }, []);
    const change = event => { setForm(current => ({ ...current, [event.target.name]: event.target.value })); setReceipt(null); };
    const submit = async event => {
        event.preventDefault(); if (busy || !ready) return;
        const expected = generation.current, expectedActor = actor;
        setBusy(true); setError('');
        try {
            const options = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, requestId }) };
            const response = await (user ? authFetch('/api/contact', options) : fetch('/api/contact', options));
            const result = await response.json();
            if (expected !== generation.current || expectedActor !== actorRef.current) return;
            if (!response.ok || !result.success) throw new Error(result.error || labels.error);
            setReceipt(result); setRequestId(crypto.randomUUID());
        } catch (failure) { if (expected === generation.current && expectedActor === actorRef.current) setError(failure.message || labels.error); }
        finally { if (expected === generation.current && expectedActor === actorRef.current) setBusy(false); }
    };
    return <div className={styles.page}>
        <header><span className={styles.eyebrow}>{labels.eyebrow}</span><h1>{labels.title}</h1><p>{labels.description}</p></header>
        <div className={styles.grid}>
            <form onSubmit={submit} className={styles.form}>
                {!ready && <p role="status" className={styles.status}>{checking}</p>}
                {!emailConfigured && <p className={styles.status}>{extra.setup}</p>}
                {ready && error && <p role="alert" className={styles.error}>{error}</p>}
                {ready && receipt && <p role="status" className={styles.status}>{receipt.deliveryStatus === 'sent' ? extra.accepted : ['uncertain', 'failed', 'sending'].includes(receipt.deliveryStatus) ? extra.uncertain : extra.queued}<br /><small>{extra.ref}: {receipt.id}</small></p>}
                {[['name', labels.name, 'text', 100], ['email', labels.email, 'email', 254], ['subject', labels.subject, 'text', 160]].map(([name, label, type, max]) => <label key={name} htmlFor={`contact-${name}`}>{label}<input className="form-input" style={{ minHeight: 44, fontSize: 16 }} id={`contact-${name}`} name={name} type={type} value={ready ? form[name] : ''} onChange={change} maxLength={max} autoComplete={name === 'name' ? 'name' : name === 'email' ? 'email' : 'off'} required disabled={busy || !ready} /></label>)}
                <label htmlFor="contact-message">{labels.message}<textarea className="form-input" style={{ fontSize: 16 }} id="contact-message" name="message" rows={7} minLength={10} maxLength={8000} value={ready ? form.message : ''} onChange={change} required disabled={busy || !ready} /></label>
                <div className={styles.honeypot} aria-hidden="true"><label htmlFor="contact-website">Website<input id="contact-website" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={change} /></label></div>
                <button className="btn btn-primary" disabled={busy || !ready || Boolean(receipt)}>{busy ? labels.sending : ready && receipt ? labels.success : labels.send}</button>
            </form>
            <aside className={styles.aside}><h2>{labels.mailbox}</h2><a href={`mailto:${CONTACT_RECIPIENT}`} className={styles.address}>{CONTACT_RECIPIENT}</a><p>{labels.help}</p><a className="btn btn-outline" href={contactMailto(ready ? form : {})}>{extra.direct} ↗</a><SocialLinks /></aside>
        </div>
    </div>;
}
