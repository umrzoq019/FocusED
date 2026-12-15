'use client';
import { useEffect, useMemo, useState } from 'react';
import { TIERS, UNKNOWN, listBalance } from '../lib/list-balance.mjs';
import { countBands, matchBand, parseSat, satFromTestScores } from '../lib/university-match.mjs';
import styles from './list-balance.module.css';

const format = rate => `${Math.round(rate * 10) / 10}%`;
const SAT_KEY = 'focused_uni_sat_v1';
const BAND_LABELS = { reach: 'Reach', target: 'Target', safety: 'Safety' };
const storedSat = () => { try { return parseSat(window.localStorage.getItem(SAT_KEY)); } catch { return null; } };

export default function ListBalance({ shortlist, testScores = [] }) {
    const ids = useMemo(() => [...new Set((shortlist || []).map(row => row.universityId).filter(Boolean))].sort().slice(0, 100), [shortlist]);
    const key = ids.join(',');
    const [state, setState] = useState({ key: '', rates: {}, sat: {}, failed: false });
    const workspaceSat = satFromTestScores(testScores);
    const [savedSat, setSavedSat] = useState(null);
    useEffect(() => { setSavedSat(storedSat()); }, []);
    const sat = savedSat || workspaceSat;
    useEffect(() => {
        if (!key) return undefined;
        const controller = new AbortController();
        fetch('/api/universities/selectivity?ids=' + encodeURIComponent(key), { signal: controller.signal })
            .then(response => response.ok ? response.json() : Promise.reject())
            .then(body => setState({ key, rates: body.rates || {}, sat: body.sat || {}, failed: false }))
            .catch(error => { if (error?.name !== 'AbortError') setState({ key, rates: {}, sat: {}, failed: true }); });
        return () => controller.abort();
    }, [key]);
    const loading = Boolean(key) && state.key !== key;
    const balance = listBalance(shortlist, loading ? {} : state.rates);
    if (!balance.total) return null;
    const placed = balance.items.filter(item => item.rate != null);
    const fits = {};
    if (sat && !loading) for (const item of balance.items) { const range = state.sat[item.universityId]; const fit = range && matchBand(sat, range, item.rate); if (fit) fits[item.id] = { ...fit, range }; }
    const fitCounts = countBands(Object.values(fits));
    const fitTotal = Object.keys(fits).length;
    const groups = [...TIERS, UNKNOWN].map(tier => ({ tier, items: balance.items.filter(item => item.tier.id === tier.id) })).filter(group => group.items.length);

    return <section className={styles.balance} aria-labelledby="list-balance-title">
        <div className={styles.head}>
            <h3 id="list-balance-title">How balanced is your list?</h3>
            <p>Placed by each university’s published admission rate for all applicants. It shows how selective a university is, not your own chance.</p>
        </div>
        <div className={styles.ruler} aria-hidden="true">
            {TIERS.map((tier, index) => <span key={tier.id} className={styles.band} data-tier={tier.id} style={{ flexBasis: `${(Math.min(tier.max, 100) - (TIERS[index - 1]?.max || 0))}%` }} />)}
            {!loading && placed.map(item => <i key={item.id} className={styles.pin} data-tier={item.tier.id} style={{ left: `${Math.min(99, Math.max(1, item.rate))}%` }} title={`${item.name}: ${format(item.rate)}`} />)}
        </div>
        <div className={styles.scale} aria-hidden="true"><span>0%</span><span style={{ left: '10%' }}>10</span><span style={{ left: '25%' }}>25</span><span style={{ left: '50%' }}>50</span><span>100% admitted</span></div>
        {loading ? <p className={styles.advice} role="status">Looking up published admission rates…</p>
            : state.failed ? <p className={styles.advice} role="status">Admission rates could not be loaded right now. Your shortlist is safe; try again later.</p>
            : <p className={styles.advice} data-advice={balance.advice.id}>{balance.advice.text}</p>}
        {!loading && !state.failed && fitTotal > 0 && <p className={styles.satLine}>With your SAT {sat}: {['reach', 'target', 'safety'].map(band => `${fitCounts[band] || 0} ${band}`).join(', ')}, compared with each university’s middle 50% SAT range{balance.items.length > fitTotal ? `. ${balance.items.length - fitTotal} ${balance.items.length - fitTotal === 1 ? 'has' : 'have'} no published SAT range` : ''}. Change your score in Discover.</p>}
        {!loading && <dl className={styles.groups}>
            {groups.map(({ tier, items }) => <div key={tier.id} className={styles.group}>
                <dt><b data-tier={tier.id} />{tier.label} <span>{items.length}</span></dt>
                <dd><small>{tier.note}</small>{items.map(item => <span key={item.id} className={styles.uni}>{item.name}{item.rate != null && <em>{format(item.rate)}{item.period ? `, ${item.period}` : ''}</em>}{fits[item.id] && <span className={styles.fit} data-band={fits[item.id].band} title={fits[item.id].reason}>{BAND_LABELS[fits[item.id].band]} · SAT {fits[item.id].range.low}–{fits[item.id].range.high}</span>}</span>)}</dd>
            </div>)}
        </dl>}
    </section>;
}
