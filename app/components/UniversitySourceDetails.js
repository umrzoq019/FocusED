import { universityDetailGroups } from '../lib/university-detail.mjs';
import { officialLink } from '../lib/university-workspace.mjs';
import styles from '../university/university.module.css';

const labels = { ranking: 'Published ranking', acceptance_rate: 'Admission rate', applications: 'Applications', offers: 'Offers', enrolled: 'Enrolled', tuition: 'Tuition', total_cost: 'Total attendance cost', international_share: 'International students', student_faculty_ratio: 'Student / faculty', admissions_url: 'Admissions guidance', financial_aid_url: 'Funding guidance' };
const safeUrl = value => { try { return officialLink(value); } catch { return ''; } };

export default function UniversitySourceDetails({ facts, universityId }) {
    const groups = universityDetailGroups(facts, universityId);
    return <>
        <p className={styles.explainer}>Match each record to your qualification, fee status and entry year. Dates below are source snapshots; an application or scholarship deadline may already have passed.</p>
        {groups.map(group => <section key={group.id} className={styles.universityDetailSection} aria-labelledby={`university-sources-${group.id}`}>
            <h3 id={`university-sources-${group.id}`}>{group.title}</h3>
            <div className={styles.detailFacts}>{group.rows.map(fact => <article key={fact.id}>
                <div className={styles.fact}><span>{labels[fact.metric] || fact.metric.replaceAll('_', ' ')}</span><strong>{fact.value_text}</strong><small>{fact.provider} · {fact.period}</small></div>
                {fact.notes && <p>{fact.notes}</p>}
                {safeUrl(fact.source_url) && <a className={styles.sourceLink} href={safeUrl(fact.source_url)} target="_blank" rel="noopener noreferrer">Read official source ↗</a>}
                {Number.isFinite(new Date(fact.verified_at).getTime()) && <small className={styles.sourceChecked}>Checked {new Date(fact.verified_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}</small>}
            </article>)}</div>
        </section>)}
        {!groups.some(group => group.id === 'applying') && <p className={styles.explainer}>Detailed admissions guidance has not been recorded for this university. Use its official website to confirm the programme, accepted qualifications, subject prerequisites and deadlines.</p>}
        {!groups.some(group => group.id === 'funding') && <p className={styles.explainer}>Current international costs and funding have not been recorded. Check programme tuition, accommodation, living costs and aid eligibility directly with the university.</p>}
    </>;
}
