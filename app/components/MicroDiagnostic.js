'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import {
  DIAGNOSTIC_STORAGE_KEY,
  MICRO_DIAGNOSTIC_ITEMS,
  mergeGuestAttempts,
  rankWeakestTopics,
  updateTopicMastery,
} from '../lib/adaptive-engine.mjs';
import { recordTelemetryEvent } from '../lib/adaptive-telemetry.mjs';
import styles from './micro-diagnostic.module.css';

const LETTERS = ['A', 'B', 'C', 'D'];
const REASON_LABELS = {
  time_pressure: 'Slow pacing',
  recurring_errors: 'Recurring errors',
  rushed_errors: 'Rushed guess',
  stale_review: 'Needs recall',
  low_accuracy: 'Concept gap',
};

function makeId() {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  return `guest-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function saveGuestAttempt(attempt) {
  try {
    const raw = window.localStorage.getItem(DIAGNOSTIC_STORAGE_KEY);
    const prev = raw ? JSON.parse(raw) : [];
    const next = mergeGuestAttempts(Array.isArray(prev) ? prev : [], [attempt], null).slice(-60);
    window.localStorage.setItem(DIAGNOSTIC_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Private/blocked storage stays usable in memory.
  }
}

export default function MicroDiagnostic() {
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState(null);
  const [results, setResults] = useState([]);
  const startedAtRef = useRef(Date.now());

  const done = step >= MICRO_DIAGNOSTIC_ITEMS.length;
  const item = done ? null : MICRO_DIAGNOSTIC_ITEMS[step];

  const pick = idx => {
    if (!item || selected !== null) return;
    if (step === 0 && typeof window !== 'undefined') {
      recordTelemetryEvent(window.localStorage, 'diag_started', { track: 'a-level' });
    }
    const elapsedSec = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
    const isCorrect = idx === item.answerIndex;
    const attempt = {
      id: makeId(),
      userId: null,
      sessionId: 'home-micro-diag',
      questionId: item.id,
      topicId: item.topicId,
      topicLabel: item.topicLabel,
      href: item.href,
      submittedAnswer: idx,
      isCorrect,
      score: isCorrect ? 1 : 0,
      maxScore: 1,
      timeSpentSec: elapsedSec,
      targetTimeSec: item.targetTimeSec,
      createdAt: new Date().toISOString(),
    };
    setSelected(idx);
    setResults(prev => [...prev, attempt]);
    saveGuestAttempt(attempt);
  };

  const next = () => {
    if (step + 1 === MICRO_DIAGNOSTIC_ITEMS.length && typeof window !== 'undefined') {
      recordTelemetryEvent(window.localStorage, 'diag_completed', { track: 'a-level' });
    }
    setSelected(null);
    setStep(s => s + 1);
    startedAtRef.current = Date.now();
  };

  const restart = () => {
    setStep(0);
    setSelected(null);
    setResults([]);
    startedAtRef.current = Date.now();
  };

  let weakest = null;
  let totalSec = 0;
  let correctCount = 0;
  if (done) {
    const masteryByTopic = {};
    for (const r of results) {
      totalSec += r.timeSpentSec;
      if (r.isCorrect) correctCount += 1;
      masteryByTopic[r.topicId] = {
        ...updateTopicMastery(masteryByTopic[r.topicId], r, 1),
        topicLabel: r.topicLabel,
        href: r.href,
        examTrack: 'a-level',
      };
    }
    weakest = rankWeakestTopics(Object.values(masteryByTopic), 'a-level')[0] || null;
  }

  return (
    <section className={styles.section} aria-labelledby="micro-diag-title">
      <div className="container">
        <div className={styles.card}>
          <div className={styles.top}>
            <div>
              <span className={styles.badge}>90-second diagnostic · Original FocusED Content</span>
              <h2 id="micro-diag-title" style={{ margin: '0.45rem 0 0', fontSize: '1.25rem' }}>
                Find why you lose marks in AS Physics 9702
              </h2>
            </div>
            <span className={styles.meta}>
              {done ? `${correctCount}/${MICRO_DIAGNOSTIC_ITEMS.length} · ${totalSec}s` : `Q${step + 1} / ${MICRO_DIAGNOSTIC_ITEMS.length} · ${item.topicLabel}`}
            </span>
          </div>

          {!done ? (
            <>
              <p className={styles.prompt}>{item.prompt}</p>
              <div className={styles.options} role="group" aria-label={item.topicLabel}>
                {item.options.map((opt, idx) => {
                  const isChosen = selected === idx;
                  const showCorrect = selected !== null && idx === item.answerIndex;
                  const showWrong = isChosen && idx !== item.answerIndex;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={selected !== null}
                      className={[styles.optBtn, showCorrect ? styles.optCorrect : '', showWrong ? styles.optWrong : ''].filter(Boolean).join(' ')}
                      onClick={() => pick(idx)}
                    >
                      <strong>{LETTERS[idx]}.</strong> {opt}
                    </button>
                  );
                })}
              </div>
              {selected !== null && (
                <>
                  <p className={styles.feedback} role="status">
                    <strong>{selected === item.answerIndex ? 'Correct.' : `Answer: ${LETTERS[item.answerIndex]}.`}</strong>{' '}
                    {item.explanation}
                  </p>
                  <div className={styles.actions}>
                    <button type="button" className="btn btn-primary btn-sm" onClick={next}>
                      {step + 1 === MICRO_DIAGNOSTIC_ITEMS.length ? 'See weak-topic diagnosis →' : 'Next question →'}
                    </button>
                  </div>
                </>
              )}
            </>
          ) : (
            <div className={styles.resultBox} role="status">
              <p style={{ margin: 0, fontWeight: 600 }}>
                {correctCount === MICRO_DIAGNOSTIC_ITEMS.length
                  ? `Strong baseline (${correctCount}/3 in ${totalSec}s). Keep pushing exam-level speed.`
                  : `Weakest topic: ${weakest?.topicLabel || 'Kinematics'} (${REASON_LABELS[weakest?.reasonCode] || 'Concept gap'}).`}
              </p>
              <p className={styles.meta} style={{ margin: 0 }}>
                Saved locally with UUIDs — your diagnostic carries over when you sign in.
              </p>
              <div className={styles.actions}>
                <Link
                  href={weakest?.href || '/mock-exams/physics-9702'}
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    if (typeof window !== 'undefined') {
                      recordTelemetryEvent(window.localStorage, 'remediation_clicked', { topicId: weakest?.topicId || '' });
                    }
                  }}
                >
                  Start targeted 5-question drill →
                </Link>
                <Link href="/exam-prep/past-papers?level=a-level&code=9702" className="btn btn-secondary btn-sm">
                  Past-paper style search
                </Link>
                <button type="button" className="btn btn-ghost btn-sm" onClick={restart}>
                  Retake
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
