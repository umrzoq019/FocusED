'use client';
import { useState } from 'react';
import { apiRequest } from '../lib/api-client';
import { ProductIcon } from './AppIcons';

export default function AttachmentList({ attachments = [] }) {
    const [opening, setOpening] = useState(null);
    const [error, setError] = useState('');
    const files = Array.isArray(attachments) ? attachments.filter(file => file?.bucket === 'attachments' && typeof file.path === 'string') : [];
    const open = async file => {
        if (opening) return;
        const preview = window.open('about:blank', '_blank');
        if (preview) preview.opener = null;
        setOpening(file.path); setError('');
        try {
            const result = await apiRequest('/api/attachment-url', { path: file.path });
            if (preview) preview.location.replace(result.url);
            else window.location.assign(result.url);
        } catch (failure) {
            preview?.close(); setError(failure.message || 'The attachment could not be opened. Try again.');
        } finally { setOpening(null); }
    };
    if (!files.length) return null;
    return <div style={{ marginTop: 'var(--space-sm)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {files.map((file, index) => <button key={`${file.path}-${index}`} type="button" className="btn btn-ghost btn-sm" style={{ justifyContent: 'flex-start', whiteSpace: 'normal', textAlign: 'left' }} disabled={Boolean(opening)} onClick={() => open(file)}>
            <ProductIcon name="attachment" size={16} /> {opening === file.path ? 'Opening…' : (file.name || 'Attachment')}
            {Number(file.size) > 0 && <span style={{ fontSize: '0.75rem', opacity: .7 }}> ({Math.ceil(Number(file.size) / 1024)} KB)</span>}
        </button>)}
        {error && <p role="alert" style={{ color: 'var(--color-red)', fontSize: '0.8rem' }}>{error}</p>}
    </div>;
}
