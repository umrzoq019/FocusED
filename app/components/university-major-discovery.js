'use client';
import { useMemo, useState } from 'react';
import { MAJOR_INTERESTS, discoverMajorFields } from '../lib/major-discovery.mjs';
import styles from '../university/university.module.css';
export default function MajorDiscovery({ onChoose, disabled }) {
    const [interests, setInterests] = useState([]);
    const matches = useMemo(() => discoverMajorFields(interests).slice(0, 3), [interests]);
    return <details className={styles.majorDiscovery}>
        <summary>Not sure what to study? Explore degree areas</summary>
        <p>Choose activities you enjoy. We show which selections connect to each degree area and a practical way to investigate it. This is an exploration tool; grades, entry eligibility and professional suitability need separate checks.</p>
        <fieldset className={styles.interestChoices}><legend>What would you like to spend time doing?</legend>{MAJOR_INTERESTS.map(item => <label key={item.id}><input type="checkbox" checked={interests.includes(item.id)} onChange={event => setInterests(previous => event.target.checked ? [...previous, item.id] : previous.filter(value => value !== item.id))}/>{item.label}</label>)}</fieldset>
        {matches.length > 0 && <div className={styles.majorResults}>{matches.map(field => <article key={field.name}><h3>{field.name}</h3><p><strong>Connected interests:</strong> {field.reasons.join('; ')}.</p><p>{field.explore}</p><button className="btn btn-secondary btn-sm" disabled={disabled} onClick={() => onChoose(field.name)}>Use {field.name} as my subject</button></article>)}</div>}
    </details>;
}
