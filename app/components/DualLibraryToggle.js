'use client';

import Link from 'next/link';

export default function DualLibraryToggle({ active = 'topic' }) {
  const pillStyle = isActive => ({
    padding: '7px 14px',
    borderRadius: '999px',
    fontSize: '0.85rem',
    fontWeight: 600,
    textDecoration: 'none',
    border: '1px solid var(--border, rgba(15, 23, 42, 0.14))',
    background: isActive ? 'var(--accent, #2b36d1)' : 'transparent',
    color: isActive ? '#ffffff' : 'inherit',
  });

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', margin: '12px 0 18px' }}>
      <Link href="/question-bank" style={pillStyle(active === 'topic')}>By Topic</Link>
      <Link href="/exam-prep/past-papers" style={pillStyle(active === 'paper')}>By Paper</Link>
      <button
        type="button"
        onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true, ctrlKey: true }))}
        style={{ ...pillStyle(false), cursor: 'pointer', marginLeft: 'auto', opacity: 0.8 }}
      >
        Quick jump · ⌘K
      </button>
    </div>
  );
}
