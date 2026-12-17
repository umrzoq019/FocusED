import { THINKING, analyseAttempt, analysisSummary } from '../lib/performance-analysis.mjs';
import styles from './performance-analysis.module.css';

function Bar({ row }) {
    return <li className={styles.row}>
        <span className={styles.name}>{row.label || row.key}</span>
        <span className={styles.track} aria-hidden="true"><span className={styles.fill} data-level={row.pct >= 80 ? 'high' : row.pct >= 50 ? 'mid' : 'low'} style={{ width: Math.max(row.pct, 3) + '%' }} /></span>
        <span className={styles.value}>{row.correct} / {row.total}</span>
    </li>;
}

/** Breakdown of a finished attempt by subtopic and by kind of thinking, with the main weaknesses and what to do. */
export default function PerformanceAnalysis({ exam, attempt }) {
    const analysis = analyseAttempt(exam, attempt);
    if (analysis.total < 3) return null;
    const topicRows = analysis.byTopic.length > 1 ? analysis.byTopic : null;
    return <section className={styles.analysis} aria-labelledby="analysis-heading">
        <h3 id="analysis-heading">Performance analysis</h3>
        <p className={styles.summary}>{analysisSummary(analysis)}</p>
        <div className={styles.grid}>
            {topicRows && <div><h4>By subtopic</h4><p className={styles.hint}>Weakest first.</p><ul className={styles.bars}>{topicRows.map(row => <Bar key={row.key} row={row} />)}</ul></div>}
            <div><h4>By kind of thinking</h4><p className={styles.hint}>What each question asked you to do.</p><ul className={styles.bars}>{analysis.byThinking.map(row => <Bar key={row.key} row={row} />)}</ul></div>
        </div>
        {(analysis.weakTopics.length > 0 || analysis.weakThinking.length > 0) && <div className={styles.actions}>
            <h4>What to work on</h4>
            <ol>
                {analysis.weakTopics.map(row => <li key={'t-' + row.key}><strong>{row.key}</strong>{row.domain && row.domain !== row.key ? <span className={styles.domain}> · {row.domain}</span> : null}: {row.correct} of {row.total}. Questions {analysis.lost.filter(item => item.topic === row.key).map(item => item.number).join(', ')}.</li>)}
                {analysis.weakThinking.map(row => <li key={'k-' + row.key}><strong>{THINKING[row.key].label}</strong> ({row.pct}%): {THINKING[row.key].advice}</li>)}
            </ol>
        </div>}
        {analysis.strengths.length > 0 && <p className={styles.strengths}><strong>Secure:</strong> {analysis.strengths.join(', ')}.</p>}
        {analysis.patterns.length > 0 && <ul className={styles.patterns}>{analysis.patterns.map(item => <li key={item.key}>{item.text}</li>)}</ul>}
        <p className={styles.note}>Each question is tagged with its subtopic and the kind of thinking it needs. Questions without a tag are classified from their wording, so treat small groups as a hint, not a verdict.</p>
    </section>;
}
