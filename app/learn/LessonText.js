import { Fragment } from 'react';
import 'katex/dist/katex.min.css';
import { splitStudyMath, renderStudyMath } from '../lib/study-math.mjs';
import styles from './learn.module.css';

// Server-render the authored lesson's mathematics. The practice island needs no
// client-side mathematics library to check its short plain-text answers.
export default function LessonText({ text }) {
  return splitStudyMath(text).map((segment, index) => {
    if (segment.type !== 'math') return <Fragment key={index}>{segment.text}</Fragment>;
    const html = renderStudyMath(segment.text, segment.display);
    return html ? <span key={index} className={segment.display ? styles.formula : undefined} dangerouslySetInnerHTML={{ __html: html }} /> : <span key={index}>{segment.raw}</span>;
  });
}
