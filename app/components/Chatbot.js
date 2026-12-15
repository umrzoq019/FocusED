'use client';
import { useLanguage } from '../contexts/LanguageContext';
import AICost from './AICost';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

import { useTutor } from '../lib/useTutor';
import { useAuth } from '../contexts/AuthContext';
import { ProductIcon } from './AppIcons';
import { FOCUSED_AI_MODE_COPY, openingQuestion } from '../lib/focused-ai.mjs';
import { FOCUSED_AI_EVENT, localStudyRecord, markFocusedAIListening } from '../lib/focused-ai-client.mjs';

const ASK_AI = { en: 'Ask FocusED AI', uz: 'FocusED AI’dan so‘rang', ru: 'Спросить FocusED AI', ko: 'FocusED AI에게 묻기', zh: '问 FocusED AI' };
const PANEL = {
    en: { close: 'Close FocusED AI', message: 'Message FocusED AI', placeholder: 'Ask about a topic, a question or your plan…', send: 'Send to FocusED AI', hello: 'Ask about any topic, paste a question, or choose a mode above. On practice questions, use “Ask FocusED AI” to bring the question here.', about: 'About', clear: 'Remove', thinking: 'Thinking…', perMessage: 'per message', mode: 'Mode' },
    uz: { close: 'FocusED AI’ni yopish', message: 'FocusED AI’ga xabar', placeholder: 'Mavzu, savol yoki rejangiz haqida so‘rang…', send: 'FocusED AI’ga yuborish', hello: 'Istalgan mavzu haqida so‘rang, savolni joylang yoki yuqoridan rejimni tanlang. Mashq savollarida “FocusED AI’dan so‘rang” tugmasi savolni shu yerga olib keladi.', about: 'Savol', clear: 'Olib tashlash', thinking: 'O‘ylayapti…', perMessage: 'har xabar', mode: 'Rejim' },
    ru: { close: 'Закрыть FocusED AI', message: 'Сообщение FocusED AI', placeholder: 'Спросите о теме, вопросе или плане…', send: 'Отправить FocusED AI', hello: 'Спросите о любой теме, вставьте вопрос или выберите режим выше. В практике кнопка «Спросить FocusED AI» переносит вопрос сюда.', about: 'Вопрос', clear: 'Убрать', thinking: 'Думаю…', perMessage: 'за сообщение', mode: 'Режим' },
    ko: { close: 'FocusED AI 닫기', message: 'FocusED AI에게 메시지', placeholder: '주제, 문제 또는 계획에 대해 물어보세요…', send: 'FocusED AI에게 보내기', hello: '어떤 주제든 묻거나 문제를 붙여 넣거나 위에서 모드를 고르세요. 연습 문제에서 “FocusED AI에게 묻기”를 누르면 문제가 여기로 옵니다.', about: '문제', clear: '제거', thinking: '생각 중…', perMessage: '메시지당', mode: '모드' },
    zh: { close: '关闭 FocusED AI', message: '给 FocusED AI 发消息', placeholder: '询问主题、题目或学习计划…', send: '发送给 FocusED AI', hello: '询问任何主题、粘贴题目，或在上方选择模式。练习题中的“问 FocusED AI”会把题目带到这里。', about: '题目', clear: '移除', thinking: '思考中…', perMessage: '每条消息', mode: '模式' },
};
const MODES = ['tutor', 'explain', 'hint', 'grader', 'coach'];

export default function Chatbot({ showToggle = true } = {}) {
    const { user } = useAuth();
    const { language } = useLanguage();
    const copy = PANEL[language] || PANEL.en, modeCopy = FOCUSED_AI_MODE_COPY[language] || FOCUSED_AI_MODE_COPY.en;
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState('');
    const [mode, setMode] = useState('tutor');
    const [context, setContext] = useState(null);
    const actor = user?.id || '', owner = useRef(actor), inputOwner = useRef(actor), attempt = useRef(0), sending = useRef(false);
    if (owner.current !== actor) { owner.current = actor; attempt.current++; sending.current = false; }
    useEffect(() => { inputOwner.current = actor; setInput(''); setIsOpen(false); setContext(null); setMode('tutor'); }, [actor]);
    useEffect(() => () => { attempt.current++; }, []);
    const visibleInput = inputOwner.current === actor ? input : '';
    const { messages, sendMessage, status, error: tutorError, newConversation } = useTutor();
    const isLoading = status === 'submitted' || status === 'streaming';

    const scrollRef = useRef(null);
    const router = useRouter();
    const latest = useRef({});
    latest.current = { mode, context, isLoading };

    useEffect(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [messages]);

    const studyRecord = nextMode => {
        if (nextMode !== 'coach') return undefined;
        try { return localStudyRecord(window.localStorage, actor); } catch { return undefined; }
    };

    const send = async (text, nextMode = latest.current.mode, nextContext = latest.current.context) => {
        if (owner.current !== actor || !text.trim() || latest.current.isLoading || sending.current) return false;
        const version = ++attempt.current;
        const current = () => owner.current === actor && attempt.current === version;
        sending.current = true;
        try {
            await sendMessage({ role: 'user', content: text }, { mode: nextMode, context: nextContext || undefined, studyRecord: studyRecord(nextMode) });
            return true;
        } catch (error) {
            console.error('Failed to send:', error);
            if (current()) setInput(text);
            return false;
        } finally { if (current()) sending.current = false; }
    };

    // Question cards open the panel with their question attached.
    useEffect(() => {
        if (typeof window === 'undefined' || !actor) return undefined;
        const onAsk = event => {
            const detail = event.detail || {};
            const nextMode = MODES.includes(detail.mode) ? detail.mode : 'explain';
            const nextContext = detail.context || null;
            newConversation?.();
            setMode(nextMode); setContext(nextContext); setIsOpen(true);
            const opening = detail.message || openingQuestion(nextMode, nextContext, language);
            setTimeout(() => { send(opening, nextMode, nextContext); }, 0);
        };
        window.addEventListener(FOCUSED_AI_EVENT, onAsk);
        markFocusedAIListening(true);
        return () => { window.removeEventListener(FOCUSED_AI_EVENT, onAsk); markFocusedAIListening(false); };
    }, [actor, language]);

    const handleSend = async (e) => {
        if (e) e.preventDefault();
        if (owner.current !== actor || inputOwner.current !== actor || !input.trim()) return;
        const text = input;
        setInput('');
        await send(text);
    };

    const parseMarkdown = (text) => {
        const safeUrl = (url) => {
            try { const u = new URL(url, 'https://focused-edu.vercel.app'); return u.origin === 'https://focused-edu.vercel.app' || u.protocol === 'https:'; } catch { return false; }
        };
        const parts = String(text || '').split(/(\[[^\]]*\]\([^)]*\))/);
        return parts.map((part, i) => {
            const match = part.match(/^\[([^\]]*)\]\(([^)]*)\)$/);
            if (match) {
                const href = safeUrl(match[2]) ? match[2] : '#';
                return <button key={i} onClick={() => { if (href !== '#') router.push(href); setIsOpen(false); }} className="chat-link">{match[1]}</button>;
            }
            return part;
        });
    };

    if (!showToggle && !isOpen) return null;

    return (
        <div className={`chatbot-container ${isOpen ? 'open' : ''}`}>
            {!isOpen && showToggle && (
                <button className="chat-toggle" onClick={() => setIsOpen(true)}>
                    <ProductIcon name="ai" size={20} />
                    <span className="chat-label">{ASK_AI[language] || ASK_AI.en}</span>
                </button>
            )}

            {isOpen && (
                <section className="chat-window" aria-label="FocusED AI">
                    <header className="chat-header">
                        <div className="chat-title">
                            <span className="ai-avatar"><ProductIcon name="ai" size={18} /></span>
                            <strong>FocusED AI</strong>
                            <span className="chat-cost"><AICost feature="chat" /> {copy.perMessage}</span>
                        </div>
                        <button className="close-btn" aria-label={copy.close} onClick={() => setIsOpen(false)}><ProductIcon name="close" size={18} /></button>
                    </header>
                    <div className="chat-modes" role="radiogroup" aria-label={copy.mode}>
                        {MODES.map(value => <button key={value} type="button" role="radio" aria-checked={mode === value} className={mode === value ? 'on' : ''} onClick={() => setMode(value)}>{modeCopy[value]}</button>)}
                    </div>
                    {context && <div className="chat-context">
                        <span><b>{copy.about}:</b> {[context.exam, context.topic || context.subject, context.label].filter(Boolean).join(' · ') || String(context.prompt || context.task || '').slice(0, 60)}</span>
                        <button type="button" onClick={() => setContext(null)}>{copy.clear}</button>
                    </div>}

                    <div className="chat-messages" ref={scrollRef} aria-live="polite">
                        {messages.length === 0 && <p className="chat-hello">{copy.hello}</p>}
                        {messages.map(m => (
                            <div key={m.id} className={`chat-bubble-wrapper ${m.role === 'assistant' ? 'assistant' : 'user'}`}>
                                <div className={`chat-bubble ${m.role === 'assistant' ? 'assistant' : 'user'}`}>
                                    {parseMarkdown(m.content)}
                                </div>
                            </div>
                        ))}
                        {status === 'submitted' && <div className="chat-bubble-wrapper assistant"><div className="chat-bubble assistant">{copy.thinking}</div></div>}
                    </div>

                    {tutorError && <p role="alert" className="chat-error">{tutorError}</p>}
                    <form className="chat-input-area" onSubmit={handleSend}>
                        <textarea
                            className="form-input"
                            aria-label={copy.message}
                            placeholder={copy.placeholder}
                            value={visibleInput}
                            rows={2}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                        />
                        <button type="submit" className="btn btn-primary btn-icon" aria-label={copy.send} disabled={isLoading}>
                            <ProductIcon name="send" size={18} />
                        </button>
                    </form>
                </section>
            )}

            <style jsx>{`
                .chatbot-container { position: fixed; bottom: 24px; right: 24px; z-index: 1000; }
                .chat-toggle {
                    display: flex; align-items: center; gap: 10px; padding: 12px 20px;
                    background: var(--brand-primary); color: var(--text-on-brand, #fff);
                    border: none; border-radius: 999px; font-weight: 650; cursor: pointer;
                    box-shadow: 0 10px 28px -12px color-mix(in srgb, var(--brand-primary) 70%, transparent);
                }
                .chat-toggle:hover { filter: brightness(1.06); }
                .chat-window {
                    width: min(400px, calc(100vw - 32px)); height: min(600px, calc(100vh - 48px));
                    display: flex; flex-direction: column; overflow: hidden;
                    background: var(--bg-card); border: 1px solid var(--border-light); border-radius: 20px;
                    box-shadow: 0 24px 60px -24px rgba(18, 21, 59, 0.35);
                }
                .chat-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 14px 8px 16px; }
                .chat-title { display: flex; align-items: center; gap: 8px; min-width: 0; }
                .chat-title strong { font-size: 0.975rem; }
                .chat-cost { font-size: 0.75rem; color: var(--text-secondary); display: inline-flex; align-items: center; gap: 4px; }
                .ai-avatar { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 9px; background: var(--brand-primary); color: var(--text-on-brand, #fff); }
                .close-btn { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 10px; border: none; background: transparent; color: var(--text-secondary); cursor: pointer; }
                .close-btn:hover { background: var(--bg-secondary); }
                .chat-modes { display: flex; gap: 6px; padding: 0 14px 10px; overflow-x: auto; scrollbar-width: none; border-bottom: 1px solid var(--border-light); }
                .chat-modes button { flex: none; padding: 5px 11px; border-radius: 999px; border: 1px solid var(--border-light); background: transparent; color: var(--text-secondary); font: inherit; font-size: 0.8rem; font-weight: 550; cursor: pointer; }
                .chat-modes button.on { background: var(--brand-primary-bg); border-color: var(--brand-primary); color: var(--brand-primary); }
                .chat-context { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 10px 14px 0; padding: 8px 12px; border-radius: 12px; background: var(--bg-secondary); font-size: 0.8rem; color: var(--text-secondary); }
                .chat-context span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
                .chat-context b { color: var(--text-primary); font-weight: 650; }
                .chat-context button { flex: none; border: none; background: none; color: var(--brand-primary); font: inherit; font-weight: 600; cursor: pointer; }
                .chat-messages { flex: 1; padding: 14px; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; }
                .chat-hello { margin: 0; padding: 12px 14px; border-radius: 14px; background: var(--bg-secondary); font-size: 0.875rem; line-height: 1.5; color: var(--text-secondary); }
                .chat-bubble-wrapper { display: flex; width: 100%; }
                .chat-bubble-wrapper.assistant { justify-content: flex-start; }
                .chat-bubble-wrapper.user { justify-content: flex-end; }
                .chat-bubble { max-width: 88%; padding: 9px 13px; border-radius: 14px; font-size: 0.9rem; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; }
                .chat-bubble.assistant { background: var(--bg-secondary); color: var(--text-primary); border-bottom-left-radius: 4px; }
                .chat-bubble.user { background: var(--brand-primary); color: var(--text-on-brand, #fff); border-bottom-right-radius: 4px; }
                .chat-error { margin: 0 14px; color: var(--error); font-size: 0.85rem; }
                .chat-input-area { display: flex; align-items: flex-end; gap: 8px; padding: 10px 12px 12px; border-top: 1px solid var(--border-light); }
                .chat-input-area textarea { flex: 1; resize: none; min-height: 44px; max-height: 140px; }
                .chat-link { background: var(--brand-primary-bg); color: var(--brand-primary); border: none; padding: 2px 8px; border-radius: 6px; font-size: 0.85rem; cursor: pointer; margin: 2px 0; }
                @media (max-width: 560px) {
                    .chatbot-container { right: 12px; bottom: 12px; }
                    .chatbot-container.open { inset: 0; right: 0; bottom: 0; }
                    .chatbot-container.open .chat-window { width: 100vw; height: 100dvh; border-radius: 0; border: none; }
                }
                @media (prefers-reduced-motion: reduce) { .chat-toggle { transition: none; } }
            `}</style>
        </div>
    );
}
