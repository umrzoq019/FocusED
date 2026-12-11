'use client';
import { useLanguage } from '../contexts/LanguageContext';
import AICost from './AICost';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

import { useTutor } from '../lib/useTutor';
import { useAuth } from '../contexts/AuthContext';
import { ProductIcon } from './AppIcons';

const ASK_AI = { en: 'Ask AI', uz: 'AI’dan so‘rang', ru: 'Спросить ИИ', ko: 'AI에게 묻기', zh: '问 AI' };

export default function Chatbot() {
    const { user } = useAuth();
    const { language } = useLanguage();
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState('');
    const actor = user?.id || '', owner = useRef(actor), inputOwner = useRef(actor), attempt = useRef(0), sending = useRef(false);
    if (owner.current !== actor) { owner.current = actor; attempt.current++; sending.current = false; }
    useEffect(() => { inputOwner.current = actor; setInput(''); setIsOpen(false); }, [actor]);
    useEffect(() => () => { attempt.current++; }, []);
    const visibleInput = inputOwner.current === actor ? input : '';
    const { messages, sendMessage, status, error: tutorError } = useTutor();
    const isLoading = status === 'submitted' || status === 'streaming';

    const scrollRef = useRef(null);
    const router = useRouter();

    useEffect(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [messages]);

    const handleInputChange = (e) => setInput(e.target.value);

    const handleSend = async (e) => {
        if (e) e.preventDefault();
        if (owner.current !== actor || inputOwner.current !== actor || !input.trim() || isLoading || sending.current) return;
        const currentInput = input, version = ++attempt.current;
        const current = () => owner.current === actor && attempt.current === version;
        sending.current = true;
        setInput(''); // clear input immediately for quick responsiveness

        try {
            await sendMessage({ role: 'user', content: currentInput });
        } catch (error) {
            console.error('Failed to send:', error);
            if (current()) setInput(currentInput);
        } finally { if (current()) sending.current = false; }
    };

    const parseMarkdown = (text) => {
        const safeUrl = (url) => {
            try { const u = new URL(url); return u.protocol === 'http:' || u.protocol === 'https:'; } catch { return false; }
        };
        const parts = text.split(/(\[.*\]\(.*\))/);
        return parts.map((part, i) => {
            const match = part.match(/\[(.*)\]\((.*)\)/);
            if (match) {
                const href = safeUrl(match[2]) ? match[2] : '#';
                return <button key={i} onClick={() => { if (href !== '#') router.push(href); setIsOpen(false); }} className="chat-link">{match[1]}</button>;
            }
            return part;
        });
    };

    return (
        <div className={`chatbot-container ${isOpen ? 'open' : ''}`}>
            {!isOpen && (
                <button className="chat-toggle" onClick={() => setIsOpen(true)}>
                    <ProductIcon name="ai" size={22} />
                    <span className="chat-label">{ASK_AI[language] || ASK_AI.en}</span>
                </button>
            )}

            {isOpen && (
                <div className="chat-window card animate-scaleIn">
                    <div className="chat-header">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div className="ai-avatar"><ProductIcon name="ai" size={20} /></div>
                            <div>
                                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>FocusED AI</div>
                                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Educational tutor</div>
                            </div>
                        </div>
                        <button className="close-btn" aria-label="Close AI tutor" onClick={() => setIsOpen(false)}>×</button>
                    </div>

                    <div style={{padding:'5px 12px'}}><AICost feature="chat" /> <span style={{fontSize:11,color:'var(--text-secondary)'}}>per message</span></div>
                    <div className="chat-messages" ref={scrollRef}>
                        {messages.length === 0 && (
                            <div className="chat-bubble-wrapper assistant">
                                <div className="chat-bubble assistant">
                                    Hi! I'm your FocusED AI Assistant. How can I help you today?
                                </div>
                            </div>
                        )}
                        {messages.map(m => (
                            <div key={m.id} className={`chat-bubble-wrapper ${m.role === 'assistant' ? 'assistant' : 'user'}`}>
                                <div className={`chat-bubble ${m.role === 'assistant' ? 'assistant' : 'user'}`}>
                                    {parseMarkdown(m.content)}
                                </div>
                            </div>
                        ))}
                        {status === 'submitted' && (
                            <div className="chat-bubble-wrapper assistant">
                                <div className="chat-bubble assistant">
                                    Thinking...
                                </div>
                            </div>
                        )}
                    </div>

                    {tutorError && <p role="alert" style={{padding:12,color:"var(--color-red)"}}>{tutorError}</p>}
                    <div className="chat-input-area">
                        <form onSubmit={handleSend} style={{ display: 'flex', gap: '8px', width: '100%' }}>
                            <input
                                className="form-input"
                                aria-label="Your message to the floating tutor"
                                placeholder="Type a message..."
                                value={visibleInput}
                                onChange={handleInputChange}
                                style={{ flex: 1 }}
                            />
                            <button type="submit" className="btn btn-primary btn-icon" aria-label="Send message to AI tutor" disabled={isLoading}>
                                <ProductIcon name="send" size={18} />
                            </button>
                        </form>
                    </div>
                </div>
            )}

            <style jsx>{`
                .chatbot-container {
                    position: fixed;
                    bottom: 24px;
                    right: 24px;
                    z-index: 1000;
                }
                .chat-toggle {
                    background: var(--brand-gradient);
                    color: white;
                    border: none;
                    padding: 12px 20px;
                    border-radius: var(--radius-full);
                    box-shadow: var(--shadow-lg);
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    transition: transform 0.2s;
                    font-weight: 600;
                }
                .chat-toggle:hover {
                    transform: scale(1.05);
                }
                .chat-icon { font-size: 1.2rem; }
                .chat-window {
                    width: 320px;
                    height: 450px;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    box-shadow: 0 12px 48px rgba(0,0,0,0.15);
                    border: 1px solid var(--border-light);
                }
                .chat-header {
                    padding: 12px 16px;
                    background: var(--bg-primary);
                    border-bottom: 1px solid var(--border-light);
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                }
                .ai-avatar {
                    width: 32px;
                    height: 32px;
                    background: var(--brand-primary-bg);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: var(--brand-primary);
                    font-size: 1rem;
                }
                .close-btn {
                    background: none; border: none; font-size: 1.5rem; 
                    color: var(--text-tertiary); cursor: pointer;
                }
                .chat-messages {
                    flex: 1;
                    padding: 16px;
                    overflow-y: auto;
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                    background: var(--bg-secondary);
                }
                .chat-bubble-wrapper {
                    display: flex;
                    width: 100%;
                }
                .chat-bubble-wrapper.assistant { justify-content: flex-start; }
                .chat-bubble-wrapper.user { justify-content: flex-end; }
                .chat-bubble {
                    max-width: 85%;
                    padding: 8px 12px;
                    border-radius: 12px;
                    font-size: 0.85rem;
                    line-height: 1.4;
                }
                .chat-bubble.assistant { 
                    background: var(--bg-primary); 
                    color: var(--text-primary);
                    border-bottom-left-radius: 2px;
                    border: 1px solid var(--border-light);
                }
                .chat-bubble.user { 
                    background: var(--brand-primary); 
                    color: white;
                    border-bottom-right-radius: 2px;
                }
                .chat-input-area {
                    padding: 12px;
                    background: var(--bg-primary);
                    border-top: 1px solid var(--border-light);
                    display: flex;
                    gap: 8px;
                }
                .chat-link {
                    background: var(--brand-primary-bg);
                    color: var(--brand-primary);
                    border: 1px solid var(--brand-primary-light);
                    padding: 2px 8px;
                    border-radius: 4px;
                    font-size: 0.8rem;
                    cursor: pointer;
                    margin: 4px 0;
                    display: inline-block;
                }
                .chat-link:hover { background: var(--brand-primary-light); color: white; }
            `}</style>
        </div>
    );
}
