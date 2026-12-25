'use client';

import { useEffect, useState } from 'react';
import {
  formatBytes,
  validatePackManifest,
  verifyPackBytes,
  checkStorageQuota,
} from '../lib/offline-packs.mjs';
import styles from './offline-packs.module.css';

const CACHE_NAME = 'focused-subject-packs-v1';

export default function OfflinePacksClient() {
  const [packs, setPacks] = useState([]);
  const [cachedIds, setCachedIds] = useState(() => new Set());
  const [quota, setQuota] = useState(null);
  const [busyId, setBusyId] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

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
    return () => { active = false; };
  }, []);

  const downloadPack = async pack => {
    setBusyId(pack.id);
    setError('');
    setStatus('');
    try {
      const q = await checkStorageQuota(pack.unpackedBytes);
      setQuota(q);
      if (!q.enoughSpace) {
        throw new Error(`Not enough browser storage space (need ${pack.unpackedLabel}).`);
      }
      const res = await fetch(pack.url);
      if (!res.ok) throw new Error(`Download failed (${res.status}).`);
      const bytes = await res.arrayBuffer();
      const verified = await verifyPackBytes(bytes, pack.sha256);
      if (!verified) {
        throw new Error('SHA-256 verification failed. Pack was discarded.');
      }
      if (typeof caches === 'undefined') {
        throw new Error('Browser Cache API is unavailable in this context.');
      }
      const cache = await caches.open(CACHE_NAME);
      await cache.put(
        pack.url,
        new Response(bytes, { headers: { 'Content-Type': 'application/json' } })
      );
      await refreshLocalState(packs);
      setStatus(`Saved "${pack.title}" offline (${pack.compressedLabel}, SHA-256 verified).`);
    } catch (err) {
      setError(err?.message || 'Download failed.');
    } finally {
      setBusyId('');
    }
  };

  const removePack = async pack => {
    setBusyId(pack.id);
    setError('');
    setStatus('');
    try {
      if (typeof caches !== 'undefined') {
        const cache = await caches.open(CACHE_NAME);
        await cache.delete(pack.url);
      }
      await refreshLocalState(packs);
      setStatus(`Removed "${pack.title}" from offline storage.`);
    } catch (err) {
      setError(err?.message || 'Could not remove pack.');
    } finally {
      setBusyId('');
    }
  };

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1>Offline Subject Packs</h1>
        <p className={styles.meta}>
          Download Original FocusED Content packs to your browser with SHA-256 verification. Packs stay local in the Cache API (zero Supabase Storage usage).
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
        const busy = busyId === pack.id;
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
              <div className={styles.row}>
                {isSaved ? (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={busy}
                    onClick={() => removePack(pack)}
                  >
                    {busy ? 'Removing…' : 'Remove offline copy'}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={busy}
                    onClick={() => downloadPack(pack)}
                  >
                    {busy ? 'Verifying…' : `Download (${pack.compressedLabel})`}
                  </button>
                )}
              </div>
            </div>
          </section>
        );
      })}
    </main>
  );
}
