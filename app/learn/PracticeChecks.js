'use client';
import { useRef, useState } from 'react';
import styles from './learn.module.css';

function StudyRecommendations({ questions, checked, studyPlan }) {
  const areas = new Map();
  for (const question of questions) {
    if (checked[question.id] !== question.answer) areas.set(question.skill, (areas.get(question.skill) || 0) + 1);
  }
  const ordered = [...areas].sort((a, b) => b[1] - a[1]);

  return <section className={styles.studyRecommendations} aria-label="Suggested practice">
    <h4>{ordered.length ? 'What to practise next' : 'Ready for a longer practice set?'}</h4>
    {ordered.length > 0 && <ul>{ordered.map(([skill, count]) => {
      const step = studyPlan.skills[skill];
      return <li key={skill}>
        <strong>{skill}</strong><span>{count} missed</span>
        <a href={step.href}>{step.label}</a>
        {step.practiceHref && <a href={step.practiceHref}>{step.practiceLabel}</a>}
      </li>;
    })}</ul>}
    <a className={styles.textLink} href={studyPlan.next.href}>{studyPlan.next.label} →</a>
  </section>;
}

export default function PracticeChecks({ questions, context, studyPlan }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState({});
  const [error, setError] = useState('');
  const [finished, setFinished] = useState(false);
  const heading = useRef(null);
  const question = questions[index];
  const selected = answers[question.id] || '';
  const result = checked[question.id];
  const completed = Object.keys(checked).length;
  const correct = Object.entries(checked).filter(([id, choice]) => questions.find(item => item.id === id)?.answer === choice).length;
  const chosen = question.choices.find(choice => choice.id === result);
  const move = next => {
    setError('');
    setIndex(next);
    setFinished(false);
    requestAnimationFrame(() => heading.current?.focus());
  };
  const check = event => {
    event.preventDefault();
    if (!selected) { setError('Choose an answer first. You can open the hint for a starting point.'); return; }
    setError('');
    setChecked(previous => ({ ...previous, [question.id]: selected }));
  };
  const review = () => {
    setFinished(true);
    requestAnimationFrame(() => heading.current?.focus());
  };
  const retry = () => { setAnswers({}); setChecked({}); move(0); };

  return <div className={styles.practice}>
    {context && <div className={styles.practicePassage}><h3>Use this passage for all four checks</h3><p>{context}</p></div>}
    <div className={styles.practiceTop}><span>{completed} of {questions.length} checked</span><span>Untimed practice</span></div>
    <progress className={styles.progress} max={questions.length} value={completed} aria-label="Questions checked" />
    <nav className={styles.questionNav} aria-label="Practice questions">{questions.map((item, position) => <button type="button" key={item.id} aria-current={index === position && !finished ? 'step' : undefined} aria-label={'Question ' + (position + 1) + (checked[item.id] ? ', checked' : ', not checked')} onClick={() => move(position)}>{position + 1}{checked[item.id] && <span aria-hidden="true"> ✓</span>}</button>)}</nav>
    {finished ? (
      <div className={styles.practiceSummary} tabIndex={-1} ref={heading}>
        <h3>Practice review</h3>
        <p>You checked all {questions.length} questions. {correct} of {questions.length} answers are correct on your latest checks.</p>
        <p>{correct === questions.length ? 'Try explaining the method without looking, then use it in the next topic.' : 'Review the explanations for the questions you found harder, then give them another try.'}</p>
        {studyPlan && <StudyRecommendations questions={questions} checked={checked} studyPlan={studyPlan} />}
        <div className={styles.practiceActions}>
          <button type="button" className={styles.primaryButton} onClick={() => move(0)}>Review answers</button>
          <button type="button" className={styles.secondaryButton} onClick={retry}>Start again</button>
        </div>
      </div>
    ) : <form onSubmit={check}>
      <h3 className={styles.questionTitle} tabIndex={-1} ref={heading}>Question {index + 1} of {questions.length}</h3>
      {question.passage && <blockquote className={styles.questionPassage}>{question.passage}</blockquote>}
      {question.skill && <p className={styles.practiceSkill}>{question.skill}</p>}
      <fieldset className={styles.choices}><legend>{question.prompt}</legend>{question.choices.map(choice => <label key={choice.id} className={styles.choice} data-selected={selected === choice.id}><input type="radio" name={question.id} value={choice.id} checked={selected === choice.id} onChange={() => { setAnswers(previous => ({ ...previous, [question.id]: choice.id })); setChecked(previous => { const next = { ...previous }; delete next[question.id]; return next; }); setError(''); }} /><span>{choice.text}</span></label>)}</fieldset>
      <details className={styles.hint} key={question.id}><summary>Need a hint?</summary><p>{question.hint}</p></details>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <div aria-live="polite" aria-atomic="true">{chosen && <div className={styles.feedback} data-correct={result === question.answer}><strong>{result === question.answer ? 'That’s right.' : 'Let’s work through it.'}</strong><p>{chosen.feedback}</p>{result !== question.answer && <p><strong>Answer:</strong> {question.choices.find(choice => choice.id === question.answer)?.text}</p>}</div>}</div>
      <div className={styles.practiceActions}><button type="submit" className={styles.primaryButton}>{chosen ? 'Check again' : 'Check answer'}</button>{index > 0 && <button type="button" className={styles.secondaryButton} onClick={() => move(index - 1)}>Previous</button>}{studyPlan && completed === questions.length && index < questions.length - 1 && <button type="button" className={styles.secondaryButton} onClick={review}>See your review</button>}{index < questions.length - 1 ? <button type="button" className={styles.secondaryButton} onClick={() => move(index + 1)}>Next question →</button> : completed === questions.length ? <button type="button" className={styles.secondaryButton} onClick={review}>See your review</button> : <button type="button" className={styles.secondaryButton} onClick={() => move(questions.findIndex(item => !checked[item.id]))}>Go to an unchecked question</button>}</div>
    </form>}
    <p className={styles.practiceNote}>Your answers stay in this page while you practise. They reset when you leave or reload and are not saved to your account.</p>
    <noscript><p>{studyPlan ? 'Enable JavaScript to answer and review the questions.' : 'Enable JavaScript for interactive checks. The lesson and worked answers above remain available to read.'}</p></noscript>
  </div>;
}
