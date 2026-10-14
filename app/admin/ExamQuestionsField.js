'use client';
import styles from './admin.module.css';

export default function ExamQuestionsField({ questionsValue, schemeValue, onChange, disabled, onTotal }) {
    let questions, schemes;
    const record = value => value && typeof value === 'object' && !Array.isArray(value);
    try {
        questions = JSON.parse(questionsValue || '[]'); schemes = JSON.parse(schemeValue || '[]') ?? [];
        if (!Array.isArray(questions) || !Array.isArray(schemes) || questions.some(q => !record(q) || (q.options != null && (!Array.isArray(q.options) || q.options.some(option => typeof option !== 'string'))) || (q.parts != null && (!Array.isArray(q.parts) || q.parts.some(part => !record(part))))) || schemes.some(s => !record(s))) throw new Error();
    } catch {
        return <div className={styles.fullField}><div className={styles.error} role="alert">Question or marking data could not be read. Repair both fields below with valid JSON arrays.</div><div className={styles.formGrid}>
            <div className={`${styles.field} ${styles.fullField}`}><label htmlFor="admin-questions-raw">Question data</label><textarea id="admin-questions-raw" rows={8} value={questionsValue} onChange={e => onChange(e.target.value, schemeValue)} disabled={disabled} /></div>
            <div className={`${styles.field} ${styles.fullField}`}><label htmlFor="admin-mark-scheme-raw">Mark scheme data</label><textarea id="admin-mark-scheme-raw" rows={8} value={schemeValue} onChange={e => onChange(questionsValue, e.target.value)} disabled={disabled} /></div>
        </div></div>;
    }
    const total = questions.reduce((sum, q) => sum + Number(q.marks || 0), 0);
    const write = (nextQuestions, nextSchemes) => onChange(JSON.stringify(nextQuestions, null, 2), JSON.stringify(nextSchemes, null, 2));
    const update = (index, patch) => write(questions.map((q, i) => i === index ? { ...q, ...patch } : q), schemes.map(s => String(s.questionId) === String(questions[index].id ?? index + 1) && Object.hasOwn(patch, 'marks') ? { ...s, totalMarks: patch.marks } : s));
    const updateScheme = (index, patch) => {
        const q = questions[index], id = q.id ?? index + 1;
        const existing = schemes.find(s => String(s.questionId) === String(id));
        const next = { questionId: id, answers: q.answer || '', markAllocation: '', totalMarks: q.marks, ...existing, ...patch };
        write(questions, existing ? schemes.map(s => String(s.questionId) === String(id) ? next : s) : [...schemes, next]);
    };
    const add = () => {
        const id = Math.max(0, ...questions.map(q => Number(q.id) || 0)) + 1;
        write([...questions, { id, type: 'short', text: '', marks: 1, topic: 'General', options: null, parts: null }], [...schemes, { questionId: id, answers: '', markAllocation: '', totalMarks: 1 }]);
    };
    return <div className={styles.fullField}>
        <div className={styles.questionHeader}><div><h3>Questions & marking guidance</h3><p>{questions.length} questions · {total} marks</p></div><button type="button" className={styles.textButton} disabled={disabled || !total} onClick={() => onTotal(total)}>Use {total} as total marks</button></div>
        {!questions.length && <p className={styles.help}>Add questions to build an online exam. Manual assessments can use a separate mark scheme.</p>}
        {questions.map((q, index) => {
            const id = q.id ?? index + 1, key = `admin-question-${index}`, scheme = schemes.find(s => String(s.questionId) === String(id));
            return <details key={id} className={styles.questionCard} open={questions.length <= 3}>
                <summary>Question {index + 1} · {q.topic || 'General'} · {q.marks || 0} marks</summary>
                <div className={styles.questionBody}><div className={styles.formGrid}>
                    <div className={`${styles.field} ${styles.fullField}`}><label htmlFor={`${key}-text`}>Question text</label><textarea id={`${key}-text`} rows={3} value={q.text || q.question || ''} required disabled={disabled} onChange={e => update(index, { text: e.target.value })} /></div>
                    <div className={styles.field}><label htmlFor={`${key}-type`}>Question type</label><select id={`${key}-type`} value={q.type || 'short'} disabled={disabled} onChange={e => update(index, { type: e.target.value })}><option value="short">Short answer</option><option value="mcq">Multiple choice</option><option value="structured">Structured response</option><option value="essay">Essay</option></select></div>
                    <div className={styles.field}><label htmlFor={`${key}-marks`}>Marks</label><input id={`${key}-marks`} type="number" min={1} max={100} step={1} value={q.marks ?? ''} required disabled={disabled} onChange={e => update(index, { marks: Number(e.target.value) })} /></div>
                    <div className={styles.field}><label htmlFor={`${key}-topic`}>Topic</label><input id={`${key}-topic`} value={q.topic || ''} disabled={disabled} onChange={e => update(index, { topic: e.target.value })} /></div>
                    {q.type === 'mcq' && <div className={`${styles.field} ${styles.fullField}`}><label htmlFor={`${key}-options`}>Answer choices</label><textarea id={`${key}-options`} rows={4} value={(q.options || []).join('\n')} required disabled={disabled} onChange={e => update(index, { options: e.target.value.split('\n') })} /><small>One choice per line. Use 2–5 unique choices.</small></div>}
                    <div className={`${styles.field} ${styles.fullField}`}><label htmlFor={`${key}-answer`}>Expected answer / accepted alternatives</label><textarea id={`${key}-answer`} rows={3} value={scheme?.answers || q.answer || ''} required disabled={disabled} onChange={e => updateScheme(index, { answers: e.target.value })} /></div>
                    <div className={`${styles.field} ${styles.fullField}`}><label htmlFor={`${key}-allocation`}>Marking criteria</label><textarea id={`${key}-allocation`} rows={2} value={scheme?.markAllocation || ''} disabled={disabled} onChange={e => updateScheme(index, { markAllocation: e.target.value })} /></div>
                </div>
                {q.type === 'structured' && <div className={styles.parts}><h4>Question parts</h4>{(q.parts || []).map((part, partIndex) => <div className={styles.partRow} key={partIndex}>
                    <div className={styles.field}><label htmlFor={`${key}-part-${partIndex}-label`}>Label</label><input id={`${key}-part-${partIndex}-label`} value={part.label || ''} disabled={disabled} onChange={e => update(index, { parts: q.parts.map((p, i) => i === partIndex ? { ...p, label: e.target.value } : p) })} /></div>
                    <div className={styles.field}><label htmlFor={`${key}-part-${partIndex}-text`}>Part text</label><textarea id={`${key}-part-${partIndex}-text`} value={part.text || ''} rows={2} disabled={disabled} onChange={e => update(index, { parts: q.parts.map((p, i) => i === partIndex ? { ...p, text: e.target.value } : p) })} /></div>
                    <div className={styles.field}><label htmlFor={`${key}-part-${partIndex}-marks`}>Marks</label><input id={`${key}-part-${partIndex}-marks`} type="number" min={1} step={1} value={part.marks || ''} disabled={disabled} onChange={e => update(index, { parts: q.parts.map((p, i) => i === partIndex ? { ...p, marks: Number(e.target.value) } : p) })} /></div>
                    <button type="button" className={styles.deleteButton} disabled={disabled} onClick={() => update(index, { parts: q.parts.filter((_, i) => i !== partIndex) })}>Remove part</button>
                </div>)}<button type="button" className={styles.button} disabled={disabled} onClick={() => update(index, { parts: [...(q.parts || []), { label: `(${String.fromCharCode(97 + (q.parts?.length || 0))})`, text: '', marks: 1 }] })}>+ Add part</button><p className={styles.help}>Part marks must add up to the marks for this question.</p></div>}
                <div className={styles.inlineActions}><button type="button" className={styles.deleteButton} disabled={disabled} onClick={() => write(questions.filter((_, i) => i !== index), schemes.filter(s => String(s.questionId) !== String(id)))}>Remove question</button></div></div>
            </details>;
        })}
        <button type="button" className={styles.button} disabled={disabled || questions.length >= 30} onClick={add}>+ Add question</button>
    </div>;
}
