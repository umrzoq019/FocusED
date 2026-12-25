'use client';

import { useEffect, useState } from 'react';
import { deleteVaultFile, formatBytes, getVaultFile, listVaultFiles, saveVaultFile } from '../lib/byo-pdf-vault.mjs';
import { buildWorksheetPdf, inspectPdfPageCount } from '../lib/pdf-splicer.mjs';
import OmrQuickGrader from './OmrQuickGrader';
import styles from './worksheet-maker.module.css';

const KIND_LABEL = { qp: 'Question Paper', ms: 'Mark Scheme', notes: 'Notes' };

export default function WorksheetMaker() {
  const [files, setFiles] = useState([]);
  const [uploadKind, setUploadKind] = useState('qp');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  const [title, setTitle] = useState('My Custom Worksheet');
  const [layout, setLayout] = useState('QMS');
  const [includeCover, setIncludeCover] = useState(true);
  const [includeBubbleSheet, setIncludeBubbleSheet] = useState(false);
  const [bubbleCount, setBubbleCount] = useState(40);
  const [qpId, setQpId] = useState('');
  const [qpRange, setQpRange] = useState('');
  const [msId, setMsId] = useState('');
  const [msRange, setMsRange] = useState('');
  const [queue, setQueue] = useState([]);

  const refresh = async () => {
    try {
      setFiles(await listVaultFiles());
    } catch {
      setError('Could not access browser IndexedDB storage.');
    }
  };

  useEffect(() => { refresh(); }, []);

  const handleUpload = async event => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please choose a valid .pdf file.');
      return;
    }
    setBusy(true); setError(''); setStatus('');
    try {
      const bytes = await file.arrayBuffer();
      const pageCount = await inspectPdfPageCount(bytes.slice(0));
      const saved = await saveVaultFile({ name: file.name, kind: uploadKind, bytes, pageCount });
      await refresh();
      if (uploadKind === 'qp' && !qpId) setQpId(saved.id);
      if (uploadKind === 'ms' && !msId) setMsId(saved.id);
      setStatus(`Saved "${saved.name}" locally (${pageCount} pages).`);
    } catch (err) {
      setError(err.message || 'Could not read that PDF.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async id => {
    setBusy(true); setError(''); setStatus('');
    try {
      await deleteVaultFile(id);
      setQueue(prev => prev.filter(item => item.qpId !== id && item.msId !== id));
      if (qpId === id) setQpId('');
      if (msId === id) setMsId('');
      await refresh();
    } finally {
      setBusy(false);
    }
  };

  const addPair = () => {
    setError('');
    if (!qpId && !msId) {
      setError('Select at least a Question Paper or Mark Scheme PDF.');
      return;
    }
    const qpMeta = files.find(f => f.id === qpId);
    const msMeta = files.find(f => f.id === msId);
    setQueue(prev => [
      ...prev,
      {
        uid: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        qpId: qpId || null,
        qpName: qpMeta?.name || '',
        qpRange: qpRange.trim(),
        msId: msId || null,
        msName: msMeta?.name || '',
        msRange: msRange.trim(),
      },
    ]);
    setQpRange('');
    setMsRange('');
  };

  const buildPdf = async () => {
    if (!queue.length) {
      setError('Add at least one PDF item to the worksheet queue.');
      return;
    }
    setBusy(true); setError(''); setStatus('');
    try {
      const items = [];
      for (const entry of queue) {
        const qpRec = entry.qpId ? await getVaultFile(entry.qpId) : null;
        const msRec = entry.msId ? await getVaultFile(entry.msId) : null;
        items.push({
          qpId: entry.qpId,
          qpBytes: qpRec?.bytes || null,
          qpRange: entry.qpRange,
          msId: entry.msId,
          msBytes: msRec?.bytes || null,
          msRange: entry.msRange,
        });
      }
      const pdfBytes = await buildWorksheetPdf({
        items,
        layout,
        title,
        includeCover,
        includeBubbleSheet,
        bubbleCount,
      });
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'focused-worksheet'}.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setStatus('Worksheet built and downloaded locally.');
    } catch (err) {
      setError(err.message || 'Could not build worksheet PDF.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Worksheet Maker &amp; Local PDF Vault</h1>
        <p>Combine PDFs you legally own into clean question packs (QQ), mark schemes (MS), or interleaved QMS revision packets.</p>
        <div className={styles.privacy}>100% browser-only · Nothing is uploaded to FocusED servers</div>
      </header>

      <section className={styles.card}>
        <h2>1. Local PDF Vault ({files.length})</h2>
        <div className={styles.row}>
          <label className={styles.field}>
            Document type
            <select className="form-input" value={uploadKind} onChange={e => setUploadKind(e.target.value)}>
              <option value="qp">Question Paper</option>
              <option value="ms">Mark Scheme</option>
              <option value="notes">Notes / Handout</option>
            </select>
          </label>
          <label className={styles.field}>
            Add local PDF
            <input className="form-input" type="file" accept="application/pdf" disabled={busy} onChange={handleUpload} />
          </label>
        </div>

        {files.length === 0 ? (
          <p className={styles.empty}>No local PDFs saved yet. Add a PDF you own above.</p>
        ) : (
          <div className={styles.list}>
            {files.map(file => (
              <div key={file.id} className={styles.fileRow}>
                <div>
                  <strong>{file.name}</strong> · <span>{KIND_LABEL[file.kind] || file.kind}</span>
                  <div className={styles.meta}>
                    {file.pageCount} pages · {formatBytes(file.size)} · sha256:{file.sha256.slice(0, 12)}
                  </div>
                </div>
                <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => handleDelete(file.id)}>
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className={styles.card}>
        <h2>2. Add pages to worksheet queue</h2>
        <div className={styles.row}>
          <label className={styles.field}>
            Question Paper
            <select className="form-input" value={qpId} onChange={e => setQpId(e.target.value)}>
              <option value="">None</option>
              {files.map(f => <option key={f.id} value={f.id}>{f.name} ({f.pageCount}p)</option>)}
            </select>
          </label>
          <label className={styles.field}>
            QP pages (blank = all)
            <input className="form-input" placeholder="e.g. 2-4, 7" value={qpRange} onChange={e => setQpRange(e.target.value)} />
          </label>
          <label className={styles.field}>
            Mark Scheme
            <select className="form-input" value={msId} onChange={e => setMsId(e.target.value)}>
              <option value="">None</option>
              {files.map(f => <option key={f.id} value={f.id}>{f.name} ({f.pageCount}p)</option>)}
            </select>
          </label>
          <label className={styles.field}>
            MS pages (blank = all)
            <input className="form-input" placeholder="e.g. 1-2" value={msRange} onChange={e => setMsRange(e.target.value)} />
          </label>
          <button type="button" className="btn btn-secondary" disabled={busy} onClick={addPair}>+ Add</button>
        </div>

        {queue.length > 0 && (
          <div className={styles.list}>
            {queue.map((item, idx) => (
              <div key={item.uid} className={styles.fileRow}>
                <span>
                  <strong>#{idx + 1}</strong>{' '}
                  {item.qpName ? `QP: ${item.qpName} (${item.qpRange || 'all'})` : ''}{' '}
                  {item.msName ? `· MS: ${item.msName} (${item.msRange || 'all'})` : ''}
                </span>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setQueue(prev => prev.filter(q => q.uid !== item.uid))}>
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className={styles.card}>
        <h2>3. Export options</h2>
        <div className={styles.row}>
          <label className={styles.field}>
            Worksheet title
            <input className="form-input" value={title} onChange={e => setTitle(e.target.value)} maxLength={80} />
          </label>
          <label className={styles.field}>
            Layout mode
            <select className="form-input" value={layout} onChange={e => setLayout(e.target.value)}>
              <option value="QMS">QMS (interleaved Q then MS)</option>
              <option value="QQ">QQ (questions only)</option>
              <option value="MS">MS (mark scheme only)</option>
            </select>
          </label>
          {includeBubbleSheet && (
            <label className={styles.field}>
              MCQ bubbles
              <input className="form-input" type="number" min={10} max={80} value={bubbleCount} onChange={e => setBubbleCount(e.target.value)} />
            </label>
          )}
        </div>
        <div className={styles.checks}>
          <label><input type="checkbox" checked={includeCover} onChange={e => setIncludeCover(e.target.checked)} /> Include cover page</label>
          <label><input type="checkbox" checked={includeBubbleSheet} onChange={e => setIncludeBubbleSheet(e.target.checked)} /> Append MCQ bubble sheet</label>
        </div>
        <button type="button" className="btn btn-primary" disabled={busy || !queue.length} onClick={buildPdf}>
          {busy ? 'Building PDF…' : 'Build & Download PDF'}
        </button>
        {error && <p className={styles.error} role="alert">{error}</p>}
        {status && <p className={styles.ok} role="status">{status}</p>}
      </section>
      <OmrQuickGrader />
    </div>
  );
}
