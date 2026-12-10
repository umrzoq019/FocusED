'use client';
import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { clearResults, countResults, describeResult, readResult } from '../lib/practice-history.mjs';
import { clearSkills, countSkills } from '../lib/skill-progress.mjs';
import { clearMistakes, countMistakes } from '../lib/mistake-log.mjs';
import styles from './practice-result.module.css';

const CLEARED = 'focused:practice-results-cleared';
const storageOf = () => { try { return window.localStorage; } catch { return null; } };

/** Last and best result for one module, read after the page loads so the server-rendered page stays the same for everyone. */
export function LastResult({ id }) {
  const { user, loading } = useAuth();
  const actor = loading ? null : user?.id || 'guest';
  const [result, setResult] = useState(null);
  useEffect(() => { const storage = storageOf(); setResult(actor && storage ? readResult(storage, actor, id) : null); }, [actor, id]);
  useEffect(() => { const hide = () => setResult(null); window.addEventListener(CLEARED, hide); return () => window.removeEventListener(CLEARED, hide); }, []);
  if (!result) return null;
  return <span className={styles.last}><span aria-hidden="true">✓ </span>{describeResult(result)}</span>;
}

export function ClearResults() {
  const { user, loading } = useAuth();
  const actor = loading ? null : user?.id || 'guest';
  const [count, setCount] = useState(0), [done, setDone] = useState(false);
  useEffect(() => { const storage = storageOf(); setCount(actor && storage ? countResults(storage, actor) + countSkills(storage, actor) + countMistakes(storage, actor) : 0); }, [actor]);
  if (done) return <p className={styles.note} role="status">Saved results cleared from this device.</p>;
  if (!count) return <p className={styles.note}>Your last and best result for each module, your skills map and the questions you miss are remembered on this device only, once you finish one.</p>;
  return <p className={styles.note}>Your last and best results, your skills map and your saved mistakes are kept on this device only. <button type="button" className={styles.clear} onClick={() => { const storage = storageOf(); if (storage) { clearResults(storage, actor); clearSkills(storage, actor); clearMistakes(storage, actor); } window.dispatchEvent(new Event(CLEARED)); setDone(true); }}>Clear saved results</button></p>;
}
