import { IELTS_WRITING_REFERENCE, writingRubric } from '../../../content/ielts-writing-mocks.mjs';
import { writingRevisionExamples, writingRevisionSteps } from '../../../content/ielts-revision.mjs';
import styles from './writing.module.css';

export default function WritingRevision({ mock }) {
    return <section className={styles.selfCheck} aria-labelledby="writing-self-check">
        <h2 id="writing-self-check">Revise one part of your answer</h2>
        <p className={styles.revisionIntro}>Pick a criterion, apply its revision step to one paragraph, then compare your new wording with the submitted response above.</p>
        <div className={styles.checkColumns}>
            {['task1', 'task2'].map((id, index) => {
                const example = writingRevisionExamples[mock.id]?.[id];
                return <article key={id} className={styles.revisionTask}>
                    <h3>Task {index + 1} · {mock[id].title}</h3>
                    <ul>{mock[id].review.map(point => <li key={point}>{point}</li>)}</ul>
                    {example && <details className={styles.revisionExample}>
                        <summary>See a worked revision</summary>
                        <dl>
                            <dt>Before</dt><dd>{example.before}</dd>
                            <dt>Revised</dt><dd>{example.after}</dd>
                        </dl>
                        <p>{example.why}</p>
                    </details>}
                    {writingRubric.map(criterion => <details className={styles.revisionCriterion} key={criterion.id}>
                        <summary>{criterion.id === 'task' ? id === 'task1' ? 'Task achievement' : 'Task response' : criterion.label}</summary>
                        <p>{writingRevisionSteps[id][criterion.id]}</p>
                    </details>)}
                    <label className={styles.revisionDraft}>Your revised excerpt · Task {index + 1}
                        <textarea rows={4} maxLength={3000} aria-describedby="writing-revision-storage" />
                    </label>
                </article>;
            })}
        </div>
        <p className={styles.revisionIntro} id="writing-revision-storage">Revision notes reset on reload or when you leave this review. Your submitted responses stay separate.</p>
        <a href={IELTS_WRITING_REFERENCE}>Official IELTS Writing assessment criteria</a>
    </section>;
}
