'use client';
import AICost from '../components/AICost';

import { useRef, useEffect, useState } from 'react';
import { useTutor } from '../lib/useTutor';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { IconAI } from '../components/AppIcons';

export default function AssistantPage() {
    const { user } = useAuth();
    const { t } = useLanguage();

    // Manage input state locally as AI SDK 6.0+ useChat no longer manages it
    const [input, setInput] = useState('');
    const actor = user?.id || '', owner = useRef(actor), inputOwner = useRef(actor), attempt = useRef(0), sending = useRef(false);
    if (owner.current !== actor) { owner.current = actor; attempt.current++; sending.current = false; }
    useEffect(() => { inputOwner.current = actor; setInput(''); }, [actor]);
    useEffect(() => () => { attempt.current++; }, []);
    const visibleInput = inputOwner.current === actor ? input : '';

    // Destructure available properties from useChat
    const { messages, sendMessage, status, error: tutorError, history, premium, saveNotice, openConversation, newConversation, deleteConversation } = useTutor();

    // Calculate loading state from status
    const isLoading = status === 'submitted' || status === 'streaming';

    const messagesEndRef = useRef(null);

    const handleInputChange = (e) => {
        setInput(e.target.value);
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        if (owner.current !== actor || inputOwner.current !== actor || !input.trim() || isLoading || sending.current) return;
        const messageText = input, version = ++attempt.current;
        const current = () => owner.current === actor && attempt.current === version;
        sending.current = true;

        setInput(''); // Clear input for responsiveness

        try {
            await sendMessage({ role: 'user', content: messageText });
        } catch (error) {
            console.error('Failed to send message:', error);
            if (current()) setInput(messageText);
        } finally { if (current()) sending.current = false; }
    };

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    return (
        <div className="container-fluid" style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - var(--navbar-height))', padding: '0 20px', margin: '0 auto', maxWidth: '1000px' }}>
            <div className="header" style={{ padding: '24px 0', borderBottom: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ background: 'var(--brand-primary-bg)', color: 'var(--brand-primary)', width: '48px', height: '48px', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <IconAI size={28} />
                </div>
                <div>
                    <h1 style={{ fontSize: '1.5rem', margin: 0 }}>{t.aiAssistant || 'AI Assistant'}</h1>
                    <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem' }}>Learn smarter with your personalized AI tutor.</p>
                </div>
            </div>

            <div style={{padding:'12px 0',display:'flex',gap:12,flexWrap:'wrap',alignItems:'center'}}>
                <button className="btn btn-secondary" onClick={newConversation} disabled={isLoading}>New conversation</button>
                <span style={{fontSize:13,color:'var(--text-secondary)'}}>{premium ? 'Your conversations save automatically. Continue from another device.' : 'Free conversations stay in this visit. Premium adds private saved history.'}</span>
                {premium && history.length>0 && <details style={{width:'100%'}}><summary>Saved conversations ({history.length})</summary><ul style={{listStyle:'none',padding:0,maxHeight:180,overflow:'auto'}}>{history.map(chat=><li key={chat.id} style={{display:'flex',gap:12,marginTop:8}}><button className="btn btn-secondary" disabled={isLoading} onClick={()=>openConversation(chat.id)}>{chat.title}</button><button className="btn btn-secondary" disabled={isLoading} aria-label={`Delete ${chat.title}`} onClick={()=>deleteConversation(chat.id)}>Delete</button></li>)}</ul></details>}
                {saveNotice && <p role="status" style={{fontSize:13,margin:0}}>{saveNotice}</p>}
            </div>
            <div className="chat-container" style={{ flex: 1, overflowY: 'auto', padding: '24px 0', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {messages.length === 0 ? (
                    <div className="empty-state" style={{ margin: 'auto', textAlign: 'center', maxWidth: '400px', padding: '40px' }}>
                        <div style={{ background: 'var(--brand-primary-bg)', color: 'var(--brand-primary)', width: '64px', height: '64px', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', opacity: 0.8 }}>
                            <IconAI size={36} />
                        </div>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '12px' }}>How can I help you learn today?</h2>
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '24px' }}>
                            Ask me to explain a difficult concept, summarize your notes, or generate practice questions based on your curriculum.
                        </p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
                            <button className="badge badge-brand" onClick={() => setInput('Explain cellular respiration simply')} style={{ padding: '8px 16px', fontSize: '0.8rem', cursor: 'pointer', border: 'none' }}>
                                Explain cellular respiration
                            </button>
                            <button className="badge badge-brand" onClick={() => setInput('Generate 5 MCQ questions on algebra')} style={{ padding: '8px 16px', fontSize: '0.8rem', cursor: 'pointer', border: 'none' }}>
                                Generate algebra questions
                            </button>
                        </div>
                    </div>
                ) : (
                    messages.map(m => (
                        <div key={m.id} style={{ display: 'flex', gap: '16px', alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%' }}>
                            {m.role !== 'user' && (
                                <div style={{ background: 'var(--brand-gradient)', color: 'white', width: '36px', height: '36px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                    <IconAI size={20} />
                                </div>
                            )}
                            <div style={{
                                background: m.role === 'user' ? 'var(--brand-primary)' : 'var(--bg-card)',
                                color: m.role === 'user' ? 'white' : 'var(--text-primary)',
                                padding: '16px 20px',
                                borderRadius: m.role === 'user' ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                                boxShadow: m.role === 'user' ? 'var(--shadow-brand)' : 'var(--shadow-sm)',
                                border: m.role === 'user' ? 'none' : '1px solid var(--border-light)',
                                lineHeight: 1.6,
                                fontSize: '0.95rem',
                                whiteSpace: 'pre-wrap' // Ensure newlines from parts are preserved
                            }}>
                                {m.parts
                                    ? m.parts.filter(p => p.type === 'text' || p.type === 'reasoning').map(p => p.text).join('')
                                    : m.content}
                            </div>
                            {m.role === 'user' && (
                                <div className="avatar avatar-sm" style={{ background: 'var(--bg-muted)', color: 'var(--text-secondary)', flexShrink: 0 }}>
                                    {user?.firstName ? user.firstName[0] : 'U'}
                                </div>
                            )}
                        </div>
                    ))
                )}
                {status === 'submitted' && (
                    <div style={{ display: 'flex', gap: '16px', alignSelf: 'flex-start' }}>
                        <div style={{ background: 'var(--brand-gradient)', color: 'white', width: '36px', height: '36px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <IconAI size={20} />
                        </div>
                        <div style={{ padding: '16px 20px', background: 'transparent' }}>
                            <div className="spinner" style={{ width: '20px', height: '20px', borderTopColor: 'var(--brand-primary)' }}></div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {tutorError && <div role="alert" style={{color:"var(--color-red)",display:'flex',gap:12,alignItems:'center',flexWrap:'wrap'}}>
                <span>{tutorError}</span>
                {visibleInput.trim() && <button type="button" className="btn btn-outline btn-sm" onClick={handleSubmit} disabled={isLoading}>Retry message</button>}
            </div>}
            <div className="chat-input-wrapper" style={{ padding: '24px 0', background: 'var(--bg-secondary)', position: 'sticky', bottom: 0 }}>
                <form onSubmit={handleSubmit} style={{ position: 'relative', display: 'flex', alignItems: 'center', background: 'var(--bg-card)', border: '1px solid var(--border-light)', borderRadius: '24px', padding: '8px 16px', boxShadow: 'var(--shadow-sm)' }}>
                    <input
                        value={visibleInput}
                        onChange={handleInputChange}
                        aria-label="Your message to the tutor"
                        placeholder="Type your message to FocusED AI..."
                        style={{ flex: 1, padding: '16px 8px', border: 'none', background: 'transparent', outline: 'none', fontSize: '0.95rem', color: 'var(--text-primary)' }}
                        disabled={isLoading}
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !visibleInput.trim()}
                        style={{
                            background: visibleInput.trim() ? 'var(--brand-primary)' : 'var(--bg-muted)',
                            color: visibleInput.trim() ? 'white' : 'var(--text-tertiary)',
                            border: 'none',
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: visibleInput.trim() && !isLoading ? 'pointer' : 'not-allowed',
                            transition: 'all var(--transition-fast)'
                        }}
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="22" y1="2" x2="11" y2="13"></line>
                            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                        </svg>
                    </button>
                </form>
                <div style={{ marginTop: 8 }}><AICost feature="chat" /> <span style={{fontSize:12,color:'var(--text-secondary)'}}>per message</span></div>
                <div style={{ textAlign: 'center', marginTop: '12px', fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                    AI may provide inaccurate info. Always verify important study facts.
                </div>
            </div>
        </div>
    );
}
