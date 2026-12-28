'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  formatBytes,
  validatePackManifest,
  verifyPackBytes,
  checkStorageQuota,
  downloadPackStream,
} from '../lib/offline-packs.mjs';
import styles from './offline-packs.module.css';

const CACHE_NAME = 'focused-subject-packs-v1';
const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

function parsePackPayload(data) {
  if (!data || typeof data !== 'object' || !Array.isArray(data.items)) {
    return null;
  }
  const items = data.items
    .filter(item => item && typeof item.question === 'string' && Array.isArray(item.options) && item.options.length > 0)
    .map((item, idx) => ({
      id: String(item.id || `q-${idx + 1}`),
      topic: item.topic ? String(item.topic) : '',
      question: item.question,
      options: item.options.map(opt => String(opt)),
      answer: String(item.answer || '').trim().toUpperCase(),
      explanation: item.explanation ? String(item.explanation) : '',
    }));
  if (!items.length) return null;
  return {
    origin: data.origin ? String(data.origin) : 'Original FocusED Content',
    subject: data.subject ? String(data.subject) : '',
    items,
  };
}

export default function OfflinePacksClient() {
  const [packs, setPacks] = useState([]);
  const [cachedIds, setCachedIds] = useState(() => new Set());
  const [quota, setQuota] = useState(null);
  const [activeId, setActiveId] = useState('');
  const [busyAction, setBusyAction] = useState('');
  const [progressById, setProgressById] = useState({});
  const [openPackId, setOpenPackId] = useState('');
  const [openedPacks, setOpenedPacks] = useState({});
  const [answersByPack, setAnswersByPack] = useState({});
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const abortRef = useRef(null);
  const intentRef = useRef('');
  const partialRef = useRef(new Map());
  const mountedRef = useRef(true);

  const refreshLocalState = async list => {
    const q = await checkStorageQuota(0);
    if (mountedRef.current) setQuota(q);
    if (typeof caches === 'undefined') return;
    const cache = await caches.open(CACHE_NAME);
    const saved = new Set();
    for (const pack of list) {
      const hit = await cache.match(pack.url);
      if (hit) saved.add(pack.id);
    }
    if (mountedRef.current) setCachedIds(saved);
  };

  useEffect(() => {
    mountedRef.current = true;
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
        if (!mountedRef.current) return;
        setPacks(validated);
        await refreshLocalState(validated);
      })
      .catch(err => {
        if (mountedRef.current) setError(err?.message || 'Could not load offline pack manifest.');
      });
    return () => {
      mountedRef.current = false;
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

  const toggleOpenPack = async pack => {
    if (openPackId === pack.id) {
      setOpenPackId('');
      return;
    }
    setError('');
    if (openedPacks[pack.id]) {
      setOpenPackId(pack.id);
      return;
    }
    try {
      if (typeof caches === 'undefined') {
        throw new Error('Browser Cache API is unavailable in this context.');
      }
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(pack.url);
      if (!cached) {
        throw new Error('Download this pack first to open it offline.');
      }
      const payload = parsePackPayload(await cached.json());
      if (!payload) {
        throw new Error('This pack does not contain readable practice questions.');
      }
      if (!mountedRef.current) return;
      setOpenedPacks(prev => ({ ...prev, [pack.id]: payload }));
      setOpenPackId(pack.id);
    } catch (err) {
      if (mountedRef.current) setError(err?.message || 'Could not open offline pack.');
    }
  };

  const selectAnswer = (packId, itemId, letter) => {
    setAnswersByPack(prev => ({
      ...prev,
      [packId]: {
        ...(prev[packId] || {}),
        [itemId]: letter,
      },
    }));
  };

  const resetPackAnswers = packId => {
    setAnswersByPack(prev => {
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
      if (mountedRef.current) setQuota(q);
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
          if (!mountedRef.current) return;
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

      if (!mountedRef.current || intentRef.current === 'unmount') return;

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
      if (!mountedRef.current) return;
      const restartNote = result.restarted ? ' Restarted from 0 B because the server did not support partial resume.' : '';
      setStatus(`Saved "${pack.title}" offline (${formatBytes(result.bytes.byteLength)}, SHA-256 verified).${restartNote}`);
    } catch (err) {
      if (mountedRef.current && intentRef.current !== 'unmount') {
        partialRef.current.delete(pack.id);
        clearProgress(pack.id);
        setError(err?.message || 'Download failed.');
      }
    } finally {
      abortRef.current = null;
      intentRef.current = '';
      if (mountedRef.current) {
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
      setOpenPackId(prev => (prev === pack.id ? '' : prev));
      setOpenedPacks(prev => {
        if (!(pack.id in prev)) return prev;
        const next = { ...prev };
        delete next[pack.id];
        return next;
      });
      resetPackAnswers(pack.id);
      await refreshLocalState(packs);
      if (mountedRef.current) setStatus(`Removed "${pack.title}" from offline storage.`);
    } catch (err) {
      if (mountedRef.current) setError(err?.message || 'Could not remove pack.');
    } finally {
      if (mountedRef.current) {
        setActiveId('');
        setBusyAction('');
      }
    }
  };

  return (
    <main className={styles.page}>
      <Link href="/resources" className={styles.backLink}>← Back to free resources</Link>
      <header className={styles.header}>
        <h1>Offline Subject Packs</h1>
        <p className={styles.meta}>
          Download Original FocusED Content packs to your browser with chunked progress, pause/resume, cancel, and SHA-256 verification. Saved packs open directly from local Cache API storage (zero Supabase Storage usage).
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
        const isOpen = openPackId === pack.id;
        const payload = openedPacks[pack.id] || null;
        const packAnswers = answersByPack[pack.id] || {};
        const answeredCount = payload ? payload.items.filter(item => Boolean(packAnswers[item.id])).length : 0;
        const correctCount = payload
          ? payload.items.filter(item => packAnswers[item.id] && packAnswers[item.id] === item.answer).length
          : 0;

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
                <h2>
                  {pack.title}
                  {isSaved && <span className={styles.savedBadge}>Saved offline</span>}
                </h2>
                <p className={styles.meta}>
                  v{pack.version} · {pack.kind.toUpperCase()} · Download: {pack.compressedLabel} · Unpacked: {pack.unpackedLabel}
                </p>
                <p className={styles.meta}>sha256: {pack.sha256.slice(0, 16)}…</p>
              </div>
              <div className={styles.actions}>
                {isSaved ? (
                  <>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={isRemoving || otherBusy}
                      aria-expanded={isOpen}
                      onClick={() => toggleOpenPack(pack)}
                    >
                      {isOpen ? 'Close pack' : 'Open offline pack'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={isRemoving || otherBusy}
                      onClick={() => removePack(pack)}
                    >
                      {isRemoving ? 'Removing…' : 'Remove offline copy'}
                    </button>
                  </>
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

            {isOpen && payload && (
              <div className={styles.reader} aria-label={`Offline practice for ${pack.title}`}>
                <div className={styles.readerHeader}>
                  <div className={styles.actions}>
                    <span className={styles.originBadge}>{payload.origin}</span>
                    {payload.subject && <span className={styles.meta}>{payload.subject}</span>}
                  </div>
                  <div className={styles.actions}>
                    <span className={styles.meta} aria-live="polite">
                      {answeredCount}/{payload.items.length} answered · {correctCount} correct
                    </span>
                    {answeredCount > 0 && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => resetPackAnswers(pack.id)}
                      >
                        Reset answers
                      </button>
                    )}
                  </div>
                </div>

                {payload.items.map((item, idx) => {
                  const chosen = packAnswers[item.id] || '';
                  const isCorrect = Boolean(chosen && chosen === item.answer);
                  return (
                    <article key={item.id} className={styles.questionCard}>
                      <div className={styles.questionMeta}>
                        <span>Question {idx + 1} of {payload.items.length}</span>
                        {item.topic && <span>{item.topic}</span>}
                      </div>
                      <p className={styles.questionText}>{item.question}</p>
                      <div className={styles.optionGrid} role="group" aria-label={`Options for question ${idx + 1}`}>
                        {item.options.map((opt, optIdx) => {
                          const letter = OPTION_LETTERS[optIdx] || String(optIdx + 1);
                          const selected = chosen === letter;
                          const revealCorrect = Boolean(chosen && letter === item.answer);
                          const revealWrong = Boolean(selected && letter !== item.answer);
                          return (
                            <button
                              key={letter}
                              type="button"
                              aria-pressed={selected}
                              className={[
                                styles.optionBtn,
                                revealCorrect ? styles.optionCorrect : '',
                                revealWrong ? styles.optionWrong : '',
                              ].filter(Boolean).join(' ')}
                              onClick={() => selectAnswer(pack.id, item.id, letter)}
                            >
                              <strong>{letter}.</strong>
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                      {chosen && (
                        <p className={styles.explanation} role="status">
                          <strong>{isCorrect ? 'Correct.' : `Answer: ${item.answer}.`}</strong>{' '}
                          {item.explanation}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </main>
  );
}
