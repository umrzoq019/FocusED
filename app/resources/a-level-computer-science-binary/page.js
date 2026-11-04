import Link from 'next/link';
import LessonDiagram from '../../components/LessonDiagram';
import PrintResourceButton from '../PrintResourceButton';
import styles from './binary-worksheet.module.css';
import { BINARY_WORKSHEET as worksheet, BINARY_WORKED_EXAMPLES, BINARY_METHOD_DIAGRAM, BINARY_QUESTIONS, BINARY_LEARNING_RESOURCE } from './binary-worksheet.mjs';

export const metadata = {
    title:'Binary & Two’s Complement Worksheet: 12 Questions | FocusED',
    description:worksheet.description,
    alternates:{canonical:worksheet.url},
    openGraph:{title:worksheet.title,description:worksheet.description,url:worksheet.url,type:'website',images:['/resources/opengraph-image']},
    twitter:{card:'summary_large_image',title:worksheet.title,description:worksheet.description,images:['/resources/opengraph-image']},
};

function Answer({ question }) {
    return <div className={styles.answer}>
        <p className={styles.answerValue}>{question.answer}</p>
        {question.working.map((paragraph,index)=><p key={index}>{paragraph}</p>)}
        <p className={styles.schemeLabel}>Original FocusED self-check scheme · {question.marks} marks</p>
        <ul>{question.scheme.map((criterion,index)=><li key={index}>{criterion}</li>)}</ul>
    </div>;
}

export default function BinaryWorksheet() {
    return <div className={styles.page} lang="en" data-study-resource>
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(BINARY_LEARNING_RESOURCE).replace(/</g,'\\u003c')}}/>
        <div className={styles.container}>
            <nav className={styles.breadcrumbs} aria-label="Breadcrumb"><Link href="/">FocusED</Link><span aria-hidden="true">/</span><Link href="/resources">Free resources</Link><span aria-hidden="true">/</span><span aria-current="page">Binary worksheet</span></nav>
            <article>
                <header className={styles.header}>
                    <p className={styles.eyebrow}>Free Computer Science practice · 9618 information representation</p>
                    <h1>Binary and two’s complement worksheet</h1>
                    <p className={styles.standfirst}>A clear method, two worked examples and twelve questions to try yourself. Learn what an eight-bit word means before deciding whether its arithmetic is correct.</p>
                    <ul className={styles.facts} aria-label="Worksheet at a glance"><li>12 questions</li><li>24 marks</li><li>About 30 minutes</li><li>No account needed</li></ul>
                    <p className={styles.scope}>Original FocusED practice for part of Cambridge International AS &amp; A Level Computer Science 9618, section 1.1. This is not an official paper or mark scheme, and it is not accredited or endorsed by Cambridge.</p>
                    <nav className={styles.actions} aria-label="Worksheet sections"><a href="#method">Learn the method</a><a href="#questions">Try the questions</a><a href="#review">Review your work</a></nav>
                    <div className={styles.printAction}><PrintResourceButton>Print worksheet and answer key</PrintResourceButton></div>
                </header>

                <section className={styles.section} id="method" aria-labelledby="method-title">
                    <p className={styles.sectionNumber}>01 / Understand the representation</p>
                    <h2 id="method-title">The bits stay the same. Their interpretation matters.</h2>
                    <p>A bit is 0 or 1. In an unsigned eight-bit word, the leftmost position is worth 128. In eight-bit two’s complement, that same position has weight −128. The remaining seven weights are unchanged. Always state the word length and whether the number is signed.</p>
                    <div className={styles.tableScroll} tabIndex={0} role="region" aria-label="Eight-bit place values">
                        <table className={styles.weights}><caption>Weights from left to right</caption><thead><tr><th scope="col">Format</th>{[7,6,5,4,3,2,1,0].map(position=><th scope="col" key={position}>Bit {position}</th>)}</tr></thead><tbody><tr><th scope="row">Unsigned</th>{[128,64,32,16,8,4,2,1].map(weight=><td key={weight}>{weight}</td>)}</tr><tr><th scope="row">Two’s complement</th>{[-128,64,32,16,8,4,2,1].map(weight=><td key={weight}>{weight}</td>)}</tr></tbody></table>
                    </div>
                    <div className={styles.keyIdea}><h3>Eight bits give 256 patterns.</h3><p>Unsigned values run from 0 to 255. Two’s-complement values run from −128 to +127. A leading 1 means a negative value in this signed format, but the remaining bits are not its ordinary positive magnitude.</p></div>
                    <p>To negate a representable value in a fixed word, invert every bit and add 1, retaining the stated width. Check the result using signed weights. The smallest negative value is the exception: +128 does not fit in eight-bit two’s complement, as question 12 explores.</p>
                    {BINARY_WORKED_EXAMPLES.map(example=><section className={styles.example} key={example.title}><h3>{example.title}</h3>{example.paragraphs.map((paragraph,index)=><p key={index}>{paragraph}</p>)}{example.diagram&&<LessonDiagram diagram={example.diagram}/>} {example.calculation&&<pre className={styles.calculation} aria-label="Eight-bit subtraction working"><code>{example.calculation}</code></pre>}</section>)}
                    <h3>Check overflow against the signed range.</h3>
                    <p>Signed overflow means the exact answer lies outside −128 to +127. When adding two positive operands, a negative stored result signals overflow; when adding two negative operands, a non-negative stored result signals overflow. Adding opposite signs cannot overflow the signed range. A carry out is a separate unsigned-arithmetic observation.</p>
                    <LessonDiagram diagram={BINARY_METHOD_DIAGRAM}/>
                </section>

                <section className={styles.section} id="questions" aria-labelledby="questions-title">
                    <p className={styles.sectionNumber}>02 / Try it independently</p>
                    <h2 id="questions-title">Twelve questions. Keep your working.</h2>
                    <p>Use eight-bit two’s complement whenever the question specifies a signed interpretation. Hexadecimal is labelled explicitly. Write your answer on paper or in your own notes before opening a solution. Each question is worth 2 marks.</p>
                    <p className={styles.printNote}>A printed copy includes writing space and a separate answer key after the questions. Keep the answer pages aside until you have finished.</p>
                    <ol className={styles.questions}>
                        {BINARY_QUESTIONS.map((question,index)=><li className={styles.question} key={question.id} id={`question-${index+1}`}>
                            <div className={styles.questionHeading}><h3><span className={styles.questionNumber}>Q{String(index+1).padStart(2,'0')}</span> {question.title}</h3><span className={styles.marks}>2 marks</span></div>
                            <p>{question.prompt}</p>
                            <div className={styles.writingSpace} aria-hidden="true"><span/><span/><span/></div>
                            <details className={styles.questionAnswer}><summary>Check answer and working for question {index+1}</summary><Answer question={question}/></details>
                        </li>)}
                    </ol>
                </section>

                <section className={styles.section} id="review" aria-labelledby="review-title">
                    <p className={styles.sectionNumber}>03 / Review the reasoning</p>
                    <h2 id="review-title">Use the marks to find your next practice step.</h2>
                    <p>Award each listed mark once, using the stated criterion. A different correct method can earn the corresponding method mark. Add the twelve question scores for a total out of 24. This is a learning check, not a predicted examination grade.</p>
                    <ul className={styles.reviewList}><li><strong>Conversions:</strong> if questions 1–3 were difficult, write every place value and preserve four-bit hexadecimal groups.</li><li><strong>Negative values:</strong> for questions 4–7, 10 and 12, check the word length, sign weight and signed range.</li><li><strong>Overflow:</strong> for questions 8, 9 and 11, compare the exact signed answer with the permitted range before interpreting a carry.</li></ul>
                    <p>Choose one error, explain why it happened, then retry that question without looking. Correct reasoning is more useful than remembering one bit pattern.</p>
                    <div className={styles.nextStep}><h3>Continue the same topic in FocusED</h3><p>The existing 9618 course starts with number systems and information representation, then follows its syllabus sequence.</p><Link className={styles.courseLink} href={worksheet.courseHref}>Open the 9618 data-representation lessons <span aria-hidden="true">→</span></Link></div>
                </section>

                <section className={styles.printAnswers} aria-labelledby="print-answers-title">
                    <h2 id="print-answers-title">Answer key · Binary and two’s complement</h2>
                    <p>Original FocusED self-check scheme. Twelve questions, 2 marks each; total 24 marks. Equivalent correct working is acceptable. This is not an official Cambridge mark scheme.</p>
                    {BINARY_QUESTIONS.map((question,index)=><section className={styles.printAnswer} key={question.id}><h3>Question {index+1} · {question.title}</h3><Answer question={question}/></section>)}
                </section>

                <footer className={styles.resourceFooter}>
                    <h2>Scope and source</h2>
                    <p><a href={worksheet.source} target="_blank" rel="noopener noreferrer">{worksheet.sourceLabel}</a> establishes the relevant syllabus scope: number representations, integer arithmetic and overflow. This focused worksheet does not cover every part of section 1.1 or replace timed official practice. Check the syllabus for your examination year.</p>
                    <p>Questions, explanations and the self-check scheme were written for FocusED. No official examination questions or publisher mark schemes are reproduced.</p>
                    <p>You can print this worksheet for your own study or classroom practice. Keep the FocusED name and source details on shared copies.</p>
                    <p>Found an error or need help? <a href={`mailto:${worksheet.email}`}>{worksheet.email}</a> · <Link href="/contact">Contact FocusED</Link></p>
                    <p className={styles.resourceBrand}><Link href="/">FocusED</Link> · <a href="https://focused-edu.vercel.app/">focused-edu.vercel.app</a></p>
                </footer>
            </article>
        </div>
    </div>;
}
