'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { authFetch } from '../../lib/api-client';
import { ANSWER_KEY_MAX_CHARS, answerKeyToCsv } from '../../lib/ai-answer-key.mjs';
import styles from './report.module.css';

const SKILL_LABEL = { knowledge: 'Knowledge', application: 'Application', reasoning: 'Reasoning' };

export default function AiAnswerKey({ onUse }) {
    const { user, loading } = useAuth();
    const [questions, setQuestions] = useState('');
    const [subject, setSubject] = useState('');
    const [topics, setTopics] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [items, setItems] = useState(null);

    const allowed = user && (user.role === 'teacher' || user.role === 'admin');
    const suggest = async event => {
        event.preventDefault();
        setBusy(true); setError(''); setItems(null);
        try {
            const response = await authFetch('/api/mock-answer-key', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ questions, subject, topics }) });
            const result = await response.json().catch(() => ({}));
            if (!response.ok || result.success === false) throw new Error(result.error || 'The AI could not prepare an answer key. Please try again.');
            setItems(result.items);
        } catch (failure) { setError(failure.message || 'The AI could not prepare an answer key. Please try again.'); }
        finally { setBusy(false); }
    };
    const doubts = items ? items.filter(item => item.confidence !== 'high').length : 0;

    return <details className={styles.ai}>
        <summary>No answer key yet? Let AI suggest one</summary>
        <div className={styles.aiBody}>
            {loading ? <p className={styles.hint}>Checking your account…</p>
                : !allowed ? <p className={styles.hint}>AI answer keys are for teacher accounts. <Link href="/login">Sign in</Link> or <Link href="/register">create a teacher account</Link>. Everything else on this page works without one.</p>
                : <form onSubmit={suggest}>
                    <p className={styles.hint}>Paste the questions with their options, up to {ANSWER_KEY_MAX_CHARS.toLocaleString('en-US')} characters. The AI suggests the answer, topic, subtopic and skill for each one. It uses 2 AI credits.</p>
                    <label htmlFor="ai-questions">Questions</label>
                    <textarea id="ai-questions" value={questions} onChange={event => setQuestions(event.target.value)} rows={8} maxLength={ANSWER_KEY_MAX_CHARS} required placeholder={'1. Solve 3x + 5 = 20.\nA) 3  B) 5  C) 15  D) 25\n\n2. What is the sum of the angles in a triangle?'} />
                    <div className={styles.fields} style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', marginTop: 12 }}>
                        <label>Subject or level (optional)<input value={subject} onChange={event => setSubject(event.target.value)} maxLength={120} placeholder="Digital SAT Math" autoComplete="off" /></label>
                        <label>Topic names to use (optional)<input value={topics} onChange={event => setTopics(event.target.value)} maxLength={300} placeholder="Algebra, Geometry, Statistics" autoComplete="off" /></label>
                    </div>
                    <div className={styles.row} style={{ marginTop: 12 }}><button type="submit" className={styles.primary} disabled={busy || !questions.trim()}>{busy ? 'Working… this can take a minute' : 'Suggest answer key'}</button></div>
                </form>}
            {error && <p className={styles.problems} role="alert" style={{ marginTop: 14, listStyle: 'none', padding: '12px 16px' }}>{error}</p>}
            {items && <div className={styles.aiResult} aria-live="polite">
                <p className={styles.aiWarning}><strong>Check every answer before you use it.</strong> AI can be wrong, especially on ambiguous questions or ones that need a diagram. {doubts ? `${doubts} of ${items.length} are marked “Check this one”.` : `All ${items.length} were marked high confidence, but still look them over.`}</p>
                <div className={styles.tableScroll}><table className={styles.topicTable}>
                    <thead><tr><th scope="col">Q</th><th scope="col">Answer</th><th scope="col">Topic and subtopic</th><th scope="col">Skill</th><th scope="col">Why</th></tr></thead>
                    <tbody>{items.map(item => <tr key={item.label}>
                        <th scope="row">{item.label}</th>
                        <td><strong>{item.answer}</strong>{item.alternatives.length > 0 && <small className={styles.parentTopic}>also {item.alternatives.join(', ')}</small>}{item.confidence !== 'high' && <span className={styles.badge}>Check this one</span>}</td>
                        <td>{item.topic}{item.subtopic && <small className={styles.parentTopic}>{item.subtopic}</small>}</td>
                        <td>{SKILL_LABEL[item.skill] || '—'}</td>
                        <td className={styles.why}>{item.explanation || '—'}</td>
                    </tr>)}</tbody>
                </table></div>
                <div className={styles.row} style={{ marginTop: 14 }}>
                    <button type="button" className={styles.primary} onClick={() => { onUse(answerKeyToCsv(items)); setItems(null); }}>Use this key</button>
                    <button type="button" className={styles.ghost} onClick={() => setItems(null)}>Discard</button>
                </div>
                <p className={styles.hint}>After you use it, the key appears in the box below where you can edit any row.</p>
            </div>}
        </div>
    </details>;
}
