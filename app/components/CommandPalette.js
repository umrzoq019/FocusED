'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { COMMAND_ITEMS, filterCommandItems } from '../lib/command-items.mjs';
import styles from './command-palette.module.css';

export default function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  const results = useMemo(() => filterCommandItems(COMMAND_ITEMS, query), [query]);

  useEffect(() => {
    const onKeyDown = event => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen(prev => {
          const next = !prev;
          if (next) {
            setQuery('');
            setActiveIndex(0);
          }
          return next;
        });
      } else if (event.key === 'Escape' && open) {
        event.preventDefault();
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const navigate = item => {
    if (!item?.href) return;
    setOpen(false);
    router.push(item.href);
  };

  const onInputKeyDown = event => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (results.length) setActiveIndex(prev => (prev + 1) % results.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (results.length) setActiveIndex(prev => (prev - 1 + results.length) % results.length);
    } else if (event.key === 'Enter' && results[activeIndex]) {
      event.preventDefault();
      navigate(results[activeIndex]);
    }
  };

  return (
    <div
      className={styles.backdrop}
      onMouseDown={event => {
        if (event.target === event.currentTarget) setOpen(false);
      }}
    >
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-label="Quick jump search"
      >
        <div className={styles.inputRow}>
          <input
            ref={inputRef}
            className={styles.input}
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            onKeyDown={onInputKeyDown}
            placeholder="Jump to exam, topic bank, past papers, mistake log..."
            aria-label="Search FocusED"
          />
          <span className={styles.kbd}>ESC</span>
        </div>

        <ul className={styles.list} role="listbox">
          {results.length === 0 ? (
            <li className={styles.empty}>No matching pages for "{query}".</li>
          ) : (
            results.map((item, idx) => (
              <li key={item.id} role="option" aria-selected={idx === activeIndex}>
                <button
                  type="button"
                  className={`${styles.item} ${idx === activeIndex ? styles.itemActive : ''}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => navigate(item)}
                >
                  <div>
                    <div className={styles.itemTitle}>{item.title}</div>
                    <div className={styles.itemSub}>{item.subtitle}</div>
                  </div>
                  <span className={styles.group}>{item.group}</span>
                </button>
              </li>
            ))
          )}
        </ul>

        <div className={styles.footer}>
          <span>↑↓ navigate</span>
          <span>↵ open</span>
          <span>⌘K / Ctrl+K toggle</span>
        </div>
      </div>
    </div>
  );
}
