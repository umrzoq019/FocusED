'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { claimGuestAttempts, rankWeakestTopics, updateTopicMastery } from '../lib/adaptive-engine.mjs';
import { recordTelemetryEvent } from '../lib/adaptive-telemetry.mjs';

const REASON_LABELS = {
  time_pressure: 'Slow pacing',
  recurring_errors: 'Recurring errors',
  rushed_errors: 'Rushed guess',
  stale_review: 'Needs recall',
  low_accuracy: 'Concept gap',
};

export default function AdaptiveSummaryCard({ userId }) {
  const [weakest, setWeakest] = useState([]);
  const [attemptCount, setAttemptCount] = useState(0);

  useEffect(() => {
    if (!userId || typeof window === 'undefined') return;
    const rows = claimGuestAttempts(window.localStorage, userId);
    if (!rows.length) return;
    const masteryByTopic = {};
    for (const row of rows) {
      masteryByTopic[row.topicId] = {
        ...updateTopicMastery(masteryByTopic[row.topicId], row, 1),
        topicLabel: row.topicLabel || row.topicId,
        href: row.href || '/mock-exams/physics-9702',
        examTrack: 'a-level',
      };
    }
    setAttemptCount(rows.length);
    setWeakest(rankWeakestTopics(Object.values(masteryByTopic), 'a-level'));
  }, [userId]);

  if (!weakest.length) return null;

  const top = weakest[0];
  return (
    <section
      aria-labelledby="adaptive-summary-title"
      style={{
        padding: '1rem 1.2rem',
        borderRadius: 12,
        border: '1px solid var(--border-default)',
        background: 'var(--bg-card)',
        display: 'grid',
        gap: '0.6rem',
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
        <div>
          <p style={{ margin: 0, fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--brand-primary)' }}>
            Diagnostic synced · {attemptCount} {attemptCount === 1 ? 'attempt' : 'attempts'}
          </p>
          <h2 id="adaptive-summary-title" style={{ margin: '0.2rem 0 0', fontSize: '1.05rem', color: 'var(--text-primary)' }}>
            Next weak topic: {top.topicLabel}
          </h2>
        </div>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          {REASON_LABELS[top.reasonCode] || 'Concept gap'} · {top.masteryScore}% mastery
        </span>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
        <Link
          href={top.href}
          className="btn btn-primary btn-sm"
          onClick={() => {
            if (typeof window !== 'undefined') {
              recordTelemetryEvent(window.localStorage, 'remediation_clicked', { topicId: top.topicId, source: 'dashboard' });
            }
          }}
        >
          Practice {top.topicLabel} →
        </Link>
        {weakest.slice(1).map(item => (
          <Link key={item.topicId} href={item.href} className="btn btn-secondary btn-sm">
            {item.topicLabel} ({item.masteryScore}%)
          </Link>
        ))}
      </div>
    </section>
  );
}
