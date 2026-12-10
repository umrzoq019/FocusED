'use client';

import { useState } from 'react';
import { parseCambridgeRubric } from '../lib/cambridge-rubric.mjs';
import ExamChecker from './ExamChecker';
import styles from './paper-checker.module.css';

const example = '1(a) | M1 | Sets up the correct equation\n1(a) | A1 | Gives the correct value with its unit | M1\n1(b) | B1 | States the required definition';

export default function CambridgeRubricChecker() {
    const [rubric, setRubric] = useState('');
    const [assessment, setAssessment] = useState(null);
    const [error, setError] = useState('');
    function prepare(event) {
        event.preventDefault();
        try { setAssessment(parseCambridgeRubric(rubric)); setError(''); }
        catch (issue) { setError(issue.message); }
    }

    return <>
        <form className={styles.inputCard} onSubmit={prepare}>
            <h3>Cambridge marking points</h3>
            <p className={styles.hint}>Use a rubric you’re authorised to use. Put each point on its own line. Add the prerequisite code if the rubric makes one point depend on another.</p>
            <label htmlFor="cambridge-rubric">Question part | Mark code | Requirement | Prerequisite</label>
            <textarea id="cambridge-rubric" className="form-input" rows={7} maxLength={20000} value={rubric} placeholder={example} disabled={Boolean(assessment)} onChange={event => setRubric(event.target.value)} />
            {error && <p role="alert" className={styles.error}>{error}</p>}
            {assessment ? <div className={styles.gradingControls}><span>{assessment.totalMarks} marks</span><button type="button" className="btn btn-secondary" onClick={() => setAssessment(null)}>Edit marking points</button></div>
                : <button type="submit" className="btn btn-primary" disabled={!rubric.trim()}>Prepare answer fields</button>}
        </form>
        {assessment && <ExamChecker assessment={assessment} />}
    </>;
}
