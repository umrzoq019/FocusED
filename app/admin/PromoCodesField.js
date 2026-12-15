'use client';
import { uiLocale } from '../lib/ui-locale.mjs';
import { useState } from 'react';
import styles from './admin.module.css';

export default function PromoCodesField({ value, onChange, disabled }) {
    const [code, setCode] = useState('');
    const [type, setType] = useState('credits');
    const [amount, setAmount] = useState('50');
    const [limit, setLimit] = useState('100');
    const [expiry, setExpiry] = useState('');
    const [error, setError] = useState('');
    const [editIndex, setEditIndex] = useState(null);
    let codes;
    try { codes = JSON.parse(value || '[]'); if (!Array.isArray(codes) || codes.some(promo => !promo || typeof promo !== 'object' || Array.isArray(promo))) throw new Error(); }
    catch { return <div className={`${styles.field} ${styles.fullField}`}><label htmlFor="admin-promo-json">Repair promocode data</label><p className={styles.help}>Saved promocodes contain invalid data. Enter a JSON array of promocode objects to continue.</p><textarea id="admin-promo-json" value={value} onChange={e => onChange(e.target.value)} disabled={disabled} rows={6} /></div>; }
    const add = () => {
        const nextCode = code.trim().toUpperCase();
        if (!/^[A-Z0-9_-]{3,80}$/.test(nextCode)) return setError('Use 3–80 letters, numbers, hyphens, or underscores.');
        if (codes.some((p, i) => i !== editIndex && p.code?.toUpperCase() === nextCode)) return setError('This code already exists.');
        if (type === 'credits' && (!Number.isInteger(Number(amount)) || Number(amount) < 1)) return setError('Credits must be a positive whole number.');
        if (!Number.isInteger(Number(limit)) || Number(limit) < 0) return setError('The redemption limit must be a nonnegative whole number.');
        const expiresAt = expiry ? new Date(expiry) : null;
        if (expiresAt && (Number.isNaN(expiresAt.getTime()) || (editIndex == null && expiresAt <= new Date()))) return setError('Choose an expiry time in the future.');
        const edited = { ...(editIndex == null ? { id: crypto.randomUUID(), createdAt: new Date().toISOString(), usedBy: [] } : codes[editIndex]), code: nextCode, type, amount: type === 'credits' ? Number(amount) : null, maxUses: Number(limit) || null, expiresAt: expiresAt?.toISOString() || null };
        onChange(JSON.stringify(editIndex == null ? [...codes, edited] : codes.map((p, i) => i === editIndex ? edited : p), null, 2));
        setCode(''); setError(''); setEditIndex(null);
    };
    const edit = (promo, index) => {
        setEditIndex(index); setCode(promo.code || ''); setType(promo.type || 'credits'); setAmount(String(promo.amount ?? 50)); setLimit(String(promo.maxUses || 0)); setError('');
        const date = promo.expiresAt ? new Date(promo.expiresAt) : null;
        setExpiry(date && !Number.isNaN(date.getTime()) ? new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '');
    };
    return <div className={styles.fullField}>
        <h3 className={styles.promoHeading}>Promotional codes</h3><p className={styles.help}>Create credits or premium access codes. Changes apply when you save this setting.</p>
        {error && <div className={styles.error} role="alert">{error}</div>}
        {codes.length ? <div className={styles.tableWrap}><table className={styles.table}><thead><tr><th>Code</th><th>Benefit & redemptions</th><th>Actions</th></tr></thead><tbody>{codes.map((promo, index) => <tr key={promo.id || index}><td><strong>{promo.code}</strong><small>{promo.expiresAt ? `Expires ${new Date(promo.expiresAt).toLocaleString(uiLocale())}` : 'No expiry'}</small></td><td>{promo.type === 'credits' ? `${promo.amount} credits` : 'Premium access'}<small>{promo.usedBy?.length || 0} used · {promo.maxUses || 'Unlimited'} allowed</small></td><td><div className={styles.rowActions}><button type="button" className={styles.button} disabled={disabled} onClick={() => edit(promo, index)}>Edit</button><button type="button" className={styles.deleteButton} disabled={disabled} onClick={() => { onChange(JSON.stringify(codes.filter((_, i) => i !== index), null, 2)); setEditIndex(null); setCode(''); }}>Remove</button></div></td></tr>)}</tbody></table></div> : <p className={styles.help}>No promotional codes yet.</p>}
        <div className={`${styles.formGrid} ${styles.promoForm}`}>
            <div className={styles.field}><label htmlFor="admin-promo-code">{editIndex == null ? 'New code' : 'Edit code'}</label><input id="admin-promo-code" value={code} onChange={e => setCode(e.target.value.toUpperCase())} placeholder="FOCUSED2026" disabled={disabled} /></div>
            <div className={styles.field}><label htmlFor="admin-promo-type">Benefit</label><select id="admin-promo-type" value={type} onChange={e => setType(e.target.value)} disabled={disabled}><option value="credits">AI credits</option><option value="premium">Premium access</option></select></div>
            {type === 'credits' && <div className={styles.field}><label htmlFor="admin-promo-amount">Credits</label><input id="admin-promo-amount" type="number" min={1} step={1} value={amount} onChange={e => setAmount(e.target.value)} disabled={disabled} /></div>}
            <div className={styles.field}><label htmlFor="admin-promo-limit">Maximum redemptions</label><input id="admin-promo-limit" type="number" min={0} step={1} value={limit} onChange={e => setLimit(e.target.value)} disabled={disabled} /><small>Use 0 for unlimited redemptions.</small></div>
            <div className={styles.field}><label htmlFor="admin-promo-expiry">Expires at (optional)</label><input id="admin-promo-expiry" type="datetime-local" value={expiry} onChange={e => setExpiry(e.target.value)} disabled={disabled} /></div>
            <div className={styles.inlineActions}>{editIndex != null && <button type="button" className={styles.textButton} onClick={() => { setEditIndex(null); setCode(''); }} disabled={disabled}>Cancel edit</button>}<button type="button" className={styles.button} onClick={add} disabled={disabled}>{editIndex == null ? 'Add code to draft' : 'Update code in draft'}</button></div>
        </div>
    </div>;
}
