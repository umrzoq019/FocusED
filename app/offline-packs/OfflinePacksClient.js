'use client';

import { useEffect, useRef, useState } from 'react';
import {
  formatBytes,
  validatePackManifest,
  verifyPackBytes,
  checkStorageQuota,
  downloadPackStream,
} from '../lib/offline-packs.mjs';
import styles from './offline-packs.module.css';

const CACHE_NAME = 'focused-subject-packs-v1';

export default function OfflinePacksClient() {
  const [packs, setPacks] = useState([]);
  const [cachedIds, setCachedIds] = useState(() => new Set());
  const [quota, setQuota] = useState(null);
  const [activeId, setActiveId] = useState('');
  const [busyAction, setBusyAction] = useState('');
  const [progressById, setProgressById] = useState({});
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const abortRef = useRef(null);
  const intentRef = useRef('');
  const partialRef = useRef(new Map());

  const refreshLocalState = async list => {
    const q = await checkStorageQuota(0);
    setQuota(q);
    if (typeof caches === 'undefined') return;
    const cache = await caches.open(CACHE_NAME);
    const saved = new Set();
    for (const pack of list) {
      const hit = await cache.match(pack.url);
      if (hit) saved.add(pack.id);
    }
    setCachedIds(saved);
  };

  useEffect(() => {
    let active = true;
    fetch('/mock-packs/manifest.json')
      .then(res => {
        if (!res.ok) throw new Error(`Manifest request failed (${res.status}).`);
        return res.json();
      })
      .then(async data => {
        const validated = (Array.isArray(data?.packs) ? data.packs : [])
          .map(validatePackManifest)
          .filter(r => r.valid)
          .map(r => r.pack);
        if (!active) return;
        setPacks(validated);
        await refreshLocalState(validated);
      })
      .catch(err => {
        if (active) setError(err?.message || 'Could not load offline pack manifest.');
      });
    return () => {
      active = false;
      intentRef.current = 'unmount';
      abortRef.current?.abort();
    };
  }, []);

  const clearProgress = packId => {
    setProgressById(prev => {
      if (!(packId in prev)) return prev;
      const next = { ...prev };
      delete next[packId];
      return next;
    });
  };

  const downloadPack = async pack => {
    if (activeId) return;
    setActiveId(pack.id);
    setBusyAction('download');
    setError('');
    setStatus('');

    const prior = partialRef.current.get(pack.id) || null;
    const controller = new AbortController();
    abortRef.current = controller;
    intentRef.current = '';

    setProgressById(prev => ({
      ...prev,
      [pack.id]: {
        state: 'downloading',
        receivedBytes: prior?.receivedBytes || 0,
        totalBytes: prior?.totalBytes || pack.compressedBytes || pack.unpackedBytes,
      },
    }));

    try {
      const q = await checkStorageQuota(pack.unpackedBytes);
      setQuota(q);
      if (!q.enoughSpace) {
        throw new Error(`Not enough browser storage space (need ${pack.unpackedLabel}).`);
      }

      const result = await downloadPackStream(pack.url, {
        signal: controller.signal,
        startByte: prior?.receivedBytes || 0,
        initialChunks: prior?.chunks || [],
        etag: prior?.etag || null,
        expectedBytes: prior?.totalBytes || pack.compressedBytes || pack.unpackedBytes,
        onProgress: ({ receivedBytes, totalBytes }) => {
          setProgressById(prev => ({
            ...prev,
            [pack.id]: {
              state: 'downloading',
              receivedBytes,
              totalBytes: totalBytes || pack.compressedBytes || pack.unpackedBytes,
            },
          }));
        },
      });

      if (intentRef.current === 'unmount') return;

      if (result.aborted) {
        if (intentRef.current === 'pause') {
          partialRef.current.set(pack.id, {
            chunks: result.chunks,
            receivedBytes: result.receivedBytes,
            totalBytes: result.totalBytes || pack.compressedBytes || pack.unpackedBytes,
            etag: result.etag,
          });
          setProgressById(prev => ({
            ...prev,
            [pack.id]: {
              state: 'paused',
              receivedBytes: result.receivedBytes,
              totalBytes: result.totalBytes || pack.compressedBytes || pack.unpackedBytes,
            },
          }));
          setStatus(`Paused "${pack.title}" at ${formatBytes(result.receivedBytes)}.`);
        } else {
          partialRef.current.delete(pack.id);
          clearProgress(pack.id);
          setStatus(`Canceled download for "${pack.title}".`);
        }
        return;
      }

      setBusyAction('verify');
      const verified = await verifyPackBytes(result.bytes, pack.sha256);
      if (!verified) {
        partialRef.current.delete(pack.id);
        clearProgress(pack.id);
        throw new Error('SHA-256 verification failed. Pack was discarded; download again.');
      }

      if (typeof caches === 'undefined') {
        throw new Error('Browser Cache API is unavailable in this context.');
      }
      const cache = await caches.open(CACHE_NAME);
      await cache.put(
        pack.url,
        new Response(result.bytes, { headers: { 'Content-Type': 'application/json' } })
      );

      partialRef.current.delete(pack.id);
      clearProgress(pack.id);
      await refreshLocalState(packs);
      const restartNote = result.restarted ? ' Restarted from 0 B because the server did not support partial resume.' : '';
      setStatus(`Saved "${pack.title}" offline (${formatBytes(result.bytes.byteLength)}, SHA-256 verified).${restartNote}`);
    } catch (err) {
      if (intentRef.current !== 'unmount') {
        partialRef.current.delete(pack.id);
        clearProgress(pack.id);
        setError(err?.message || 'Download failed.');
      }
    } finally {
      abortRef.current = null;
      intentRef.current = '';
      if (activeId !== undefined) {
        setActiveId('');
        setBusyAction('');
      }
    }
  };

  const pausePack = pack => {
    if (activeId !== pack.id || !abortRef.current) return;
    intentRef.current = 'pause';
    abortRef.current.abort();
  };

  const cancelPack = pack => {
    if (activeId === pack.id && abortRef.current) {
      intentRef.current = 'cancel';
      abortRef.current.abort();
      return;
    }
    partialRef.current.delete(pack.id);
    clearProgress(pack.id);
    setError('');
    setStatus(`Cleared paused download for "${pack.title}".`);
  };

  const removePack = async pack => {
    if (activeId) return;
    setActiveId(pack.id);
    setBusyAction('remove');
    setError('');
    setStatus('');
    try {
      if (typeof caches !== 'undefined') {
        const cache = await caches.open(CACHE_NAME);
        await cache.delete(pack.url);
      }
      partialRef.current.delete(pack.id);
      clearProgress(pack.id);
      await refreshLocalState(packs);
      setStatus(`Removed "${pack.title}" from offline storage.`);
    } catch (err) {
      setError(err?.message || 'Could not remove pack.');
    } finally {
      setActiveId('');
      setBusyAction('');
    }
  };

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1>Offline Subject Packs</h1>
        <p className={styles.meta}>
          Download Original FocusED Content packs to your browser with chunked progress, pause/resume, cancel, and SHA-256 verification. Packs stay local in the Cache API (zero Supabase Storage usage).
        </p>
        {quota?.supported && (
          <p className={styles.meta}>
            Browser storage available: {formatBytes(quota.available)} of {formatBytes(quota.quota)}
          </p>
        )}
      </header>

      {error && <p className={styles.error} role="alert">{error}</p>}
      {status && <p className={styles.ok} role="status">{status}</p>}

      {packs.map(pack => {
        const isSaved = cachedIds.has(pack.id);
        const isActive = activeId === pack.id;
        const otherBusy = Boolean(activeId && !isActive);
        const progress = progressById[pack.id] || null;
        const isPaused = progress?.state === 'paused';
        const isDownloading = isActive && busyAction === 'download';
        const isVerifying = isActive && busyAction === 'verify';
        const isRemoving = isActive && busyAction === 'remove';

        const totalForBar = progress
          ? Math.max(progress.totalBytes || 0, progress.receivedBytes, 1)
          : 0;
        const percent = progress
          ? Math.min(100, Math.round((progress.receivedBytes / totalForBar) * 100))
          : 0;

        return (
          <section key={pack.id} className={styles.card}>
            <div className={styles.row}>
              <div>
                <h2>{pack.title}</h2>
                <p className={styles.meta}>
                  v{pack.version} · {pack.kind.toUpperCase()} · Download: {pack.compressedLabel} · Unpacked: {pack.unpackedLabel}
                </p>
                <p className={styles.meta}>sha256: {pack.sha256.slice(0, 16)}…</p>
              </div>
              <div className={styles.actions}>
                {isSaved ? (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={isRemoving || otherBusy}
                    onClick={() => removePack(pack)}
                  >
                    {isRemoving ? 'Removing…' : 'Remove offline copy'}
                  </button>
                ) : isDownloading ? (
                  <>
                    <button type="button" className="btn btn-secondary" onClick={() => pausePack(pack)}>
                      Pause
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={() => cancelPack(pack)}>
                      Cancel
                    </button>
                  </>
                ) : isVerifying ? (
                  <button type="button" className="btn btn-primary" disabled>
                    Verifying SHA-256…
                  </button>
                ) : isPaused ? (
                  <>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={otherBusy}
                      onClick={() => downloadPack(pack)}
                    >
                      Resume ({formatBytes(progress.receivedBytes)})
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={otherBusy}
                      onClick={() => cancelPack(pack)}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={otherBusy}
                    onClick={() => downloadPack(pack)}
                  >
                    Download ({pack.compressedLabel})
                  </button>
                )}
              </div>
            </div>

            {progress && (
              <div className={styles.progressWrap}>
                <div
                  className={styles.progressTrack}
                  role="progressbar"
                  aria-label={`Download progress for ${pack.title}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={percent}
                >
                  <div className={styles.progressFill} style={{ width: `${percent}%` }} />
                </div>
                <p className={styles.progressMeta}>
                  {isPaused ? 'Paused · ' : isVerifying ? 'Verifying · ' : 'Downloading · '}
                  {formatBytes(progress.receivedBytes)} / {formatBytes(totalForBar)} ({percent}%)
                </p>
              </div>
            )}
          </section>
        );
      })}
    </main>
  );
}
