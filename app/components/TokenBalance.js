'use client';
import { uiLocale } from '../lib/ui-locale.mjs';
import Link from 'next/link';
import { useAuth } from '../contexts/AuthContext';
import { useAICredits } from '../contexts/AICreditsContext';
import TokenIcon from './TokenIcon';
import styles from './ai-tokens.module.css';

export default function TokenBalance({ compact = false, className = '' }) {
    const { user } = useAuth();
    const { balance, unlimited, status, refresh } = useAICredits();
    if (!user) return null;
    const label = status === 'ready' ? unlimited ? 'Unlimited AI tokens' : `${balance.toLocaleString(uiLocale())} AI tokens available` : status === 'error' ? 'AI token balance unavailable. Retry.' : 'Loading AI token balance';
    if (status === 'error') return <button data-ai-token-balance type="button" onClick={refresh} className={`${styles.balance} ${compact ? styles.compact : ''} ${className}`} title={label} aria-label={label}><TokenIcon /><span>{compact ? 'Retry' : 'Retry balance'}</span></button>;
    return <Link data-ai-token-balance href="/premium" className={`${styles.balance} ${compact ? styles.compact : ''} ${className}`} title={label} aria-label={label}>
        <TokenIcon /><span className={styles.amount}>{status === 'ready' ? unlimited ? '∞' : balance.toLocaleString('en', compact ? { notation: 'compact', maximumFractionDigits: 1 } : undefined) : '…'}</span><span className={styles.balanceLabel}>{unlimited ? 'AI included' : 'AI tokens'}</span>
    </Link>;
}
