'use client';
import { useRef, useState, useEffect } from 'react';
import { apiRequest } from './api-client';

export function useTutor() {
    const [messages, setMessages] = useState([]);
    const [status, setStatus] = useState('ready');
    const [error, setError] = useState('');
    const busy = useRef(false), alive = useRef(true);
    useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
    const sendMessage = async message => {
        if (busy.current || !message.content?.trim()) return;
        busy.current = true; setError(''); setStatus('submitted');
        const next = [...messages, { id: crypto.randomUUID(), role:'user', content:message.content.trim() }];
        setMessages(next);
        try {
            const data = await apiRequest('/api/chat', { messages: next.slice(-20).map(({role,content})=>({role,content})) });
            if (alive.current) setMessages([...next, {id:crypto.randomUUID(),role:'assistant',content:data.response}]);
        } catch (issue) { if (alive.current) { setMessages(messages); setError(issue.message); } throw issue; }
        finally { busy.current = false; if (alive.current) setStatus('ready'); }
    };
    return { messages, sendMessage, status, error };
}
