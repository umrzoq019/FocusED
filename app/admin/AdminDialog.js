'use client';
import { useEffect, useRef, useState } from 'react';
import { CMS, labelFor, makeDraft } from './model.mjs';
import PromoCodesField from './PromoCodesField';
import ExamQuestionsField from './ExamQuestionsField';
import styles from './admin.module.css';

export function Dialog({ title, subtitle, children, onClose, busy = false }) {
    const ref = useRef(null);
    useEffect(() => {
        const dialog = ref.current;
        if (!dialog.open) dialog.showModal();
        return () => dialog.close();
    }, []);
    return <dialog ref={ref} className={styles.dialog} onCancel={event => { event.preventDefault(); if (!busy) onClose(); }} onClick={event => { if (event.target === event.currentTarget && !busy) onClose(); }} aria-labelledby="admin-dialog-title">
        <div className={styles.dialogHead}>
            <div><h2 id="admin-dialog-title">{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
            <button type="button" className={styles.iconButton} onClick={onClose} disabled={busy} aria-label="Close dialog">×</button>
        </div>
        {children}
    </dialog>;
}

export function Field({ field: f, value, onChange, collections, disabled = false, draft = {} }) {
    const id = `admin-field-${f.key}`;
    let options = [];
    if (f.type === 'relation') {
        let rows = collections[f.source] || [];
        if (f.roles) rows = rows.filter(row => f.roles.includes(row.role));
        if (f.source === 'prepUnits' && draft.subject_id) rows = rows.filter(row => (row.subjectId ?? row.subject_id) === draft.subject_id);
        options = rows.map(row => {
            let label = labelFor(row);
            if (f.source === 'prepUnits') label = `${labelFor(collections.prepSubjects?.find(s => s.id === (row.subjectId ?? row.subject_id)))} / ${label}`;
            if (f.source === 'courseSubtopics') label = `${labelFor(collections.courses?.find(c => c.id === (row.courseId ?? row.course_id)))} / ${label}`;
            if (f.source === 'users' || f.source === 'teachers') label = `${label} (${row.username || row.role})`;
            return { value: row.id, label };
        });
    } else if (f.type === 'select') options = f.options.map(option => ({ value: option, label: option.replaceAll('_', ' ') }));
    if (f.type === 'boolean') return <label className={styles.checkField} htmlFor={id}><input id={id} type="checkbox" checked={value === true || value === 'true'} onChange={e => onChange(e.target.checked)} disabled={disabled} /><span>{f.label}</span></label>;
    const props = { id, name: f.key, value: value ?? '', onChange: e => onChange(e.target.value), required: f.required, disabled, 'aria-describedby': f.help ? `${id}-help` : undefined };
    return <div className={`${styles.field} ${['textarea', 'json'].includes(f.type) ? styles.fullField : ''}`}>
        <label htmlFor={id}>{f.label}{f.required && <span className={styles.required}> *</span>}</label>
        {['select', 'relation'].includes(f.type) ? <select {...props}><option value="">{f.required ? 'Select…' : 'None'}</option>{value && !options.some(o => o.value === value) && <option value={value}>{value} (current value)</option>}{options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
            : ['textarea', 'json'].includes(f.type) ? <textarea {...props} rows={f.type === 'json' ? 8 : 4} className={f.type === 'json' ? styles.code : ''} spellCheck={f.type !== 'json'} />
                : <input {...props} type={['number', 'url', 'email', 'password', 'datetime-local'].includes(f.type) ? f.type : 'text'} min={f.min} step={f.integer ? 1 : 'any'} autoComplete={f.type === 'password' ? 'new-password' : undefined} />}
        {f.help && <small id={`${id}-help`}>{f.help}</small>}
    </div>;
}

export default function ContentEditor({ table, row, defaults, collections, onSave, onClose, busy, error }) {
    const schema = CMS[table];
    const [draft, setDraft] = useState(() => makeDraft(table, row, defaults));
    const [file, setFile] = useState(null);
    const examEditor = ['summatives', 'exams'].includes(table) && draft.exam_type !== 'manual';
    const change = (key, value) => setDraft(previous => ({ ...previous, [key]: value, ...(key === 'subject_id' ? { unit_id: '' } : {}) }));
    return <Dialog title={`${row ? 'Edit' : 'Add'} ${schema.singular}`} subtitle={row ? `Record: ${row[schema.pk || 'id']}` : 'Changes are visible to learners after a successful save.'} onClose={onClose} busy={busy}>
        <form onSubmit={event => { event.preventDefault(); onSave(draft, file); }}>
            <div className={styles.dialogBody}>
                {error && <div className={styles.error} role="alert">{error}</div>}
                <div className={styles.formGrid}>{schema.fields.filter(f => !examEditor || !['questions', 'mark_scheme'].includes(f.key)).map(f => table === 'system_settings' && draft.key === 'promocodes' && f.key === 'value' ? <PromoCodesField key={f.key} value={draft.value} onChange={value => change('value', value)} disabled={busy} /> : <Field key={f.key} field={file && f.key === schema.upload?.key ? { ...f, required: false } : f} value={draft[f.key]} onChange={value => change(f.key, value)} collections={collections} draft={draft} disabled={busy || Boolean(row && f.immutable)} />)}{examEditor && <ExamQuestionsField questionsValue={draft.questions} schemeValue={draft.mark_scheme} onChange={(questions, markScheme) => setDraft(previous => ({ ...previous, questions, mark_scheme: markScheme }))} onTotal={total => change('total_marks', total)} disabled={busy} />}</div>
                {schema.upload && <div className={styles.uploadBox}>
                    <label htmlFor="admin-resource-upload">Upload a resource (optional)</label>
                    <input id="admin-resource-upload" type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.png,.jpg,.jpeg,.webp" disabled={busy} onChange={event => setFile(event.target.files?.[0] || null)} />
                    <small>A successful upload replaces the {schema.upload.key === 'url' ? 'resource link' : 'lesson content'} with a download link. Maximum 10 MB.</small>
                </div>}
            </div>
            <div className={styles.dialogFoot}><button type="button" className={styles.button} onClick={onClose} disabled={busy}>Cancel</button><button className={styles.primaryButton} type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button></div>
        </form>
    </Dialog>;
}
