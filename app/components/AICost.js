'use client';
import { useAuth } from '../contexts/AuthContext';
import { aiCost } from '../lib/ai-costs.mjs';
import TokenIcon from './TokenIcon';
import styles from './ai-tokens.module.css';

export default function AICost({ feature, difficulty, className = '' }) {
    const { user } = useAuth();
    const included = user?.isPremium || user?.role === 'admin';
    const cost = aiCost(feature, difficulty);
    return <span className={`${styles.cost} ${className}`} title="FocusED AI tokens are platform credits. Tokens are charged after a successful AI response; separate assessment allowances can also apply.">
        <TokenIcon size={19} /><span>{included ? 'AI included' : `${cost} AI ${cost === 1 ? 'token' : 'tokens'}`}</span>
    </span>;
}
