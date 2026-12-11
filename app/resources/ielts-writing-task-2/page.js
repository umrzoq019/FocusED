import { GUIDE_TITLE,GUIDE_DESCRIPTION,GUIDE_URL,IELTS_PREP_HREF,SOURCES,INTRODUCTION,CRITERIA,WORKFLOW,ORIGINAL_PROMPT,WORKED_PLAN,MODEL_PARAGRAPHS,ANNOTATIONS,MISTAKES,REVISION_CHECKLIST,learningResource,wordCount } from './guide.mjs';
import PrintResourceButton from '../PrintResourceButton';
import styles from './guide.module.css';
import { CONTACT_RECIPIENT } from '../../lib/contact.mjs';

export const dynamic='force-static';
export const metadata={
    title:GUIDE_TITLE,description:GUIDE_DESCRIPTION,alternates:{canonical:GUIDE_URL},
    openGraph:{title:GUIDE_TITLE,description:GUIDE_DESCRIPTION,url:GUIDE_URL,type:'article',siteName:'FocusED',locale:'en_US',images:[{url:'/resources/opengraph-image',width:1200,height:630,alt:'FocusED free study resources'}]},
    twitter:{card:'summary_large_image',title:GUIDE_TITLE,description:GUIDE_DESCRIPTION,images:['/resources/opengraph-image']},robots:{index:true,follow:true},
};
export default function IELTSWritingTaskTwoGuide(){
    const modelWords=wordCount(MODEL_PARAGRAPHS.join(' '));
    return <article className={styles.guide} lang="en" aria-labelledby="ielts-guide-title" data-study-resource="ielts-writing-task-2">
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(learningResource).replace(/</g,'\\u003c')}}/>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb"><a href="/resources">Free study guides</a><span aria-hidden="true">/</span><span>IELTS Writing</span></nav>
        <header className={styles.hero}>
            <p className={styles.eyebrow}>FOCUSED · FREE STUDY GUIDE</p>
            <h1 id="ielts-guide-title">IELTS Writing Task 2: plan, write and revise</h1>
            <p className={styles.deck}>Turn a question into a clear argument, then check the work that supports it.</p>
            <p className={styles.byline}>Original FocusED teaching · Format sources checked <time dateTime="2026-10-20">20 October 2026</time></p>
            <div className={styles.print}><PrintResourceButton/></div>
        </header>
        <div className={styles.body}>
            {INTRODUCTION.map(paragraph=><p key={paragraph}>{paragraph}</p>)}
            <nav className={styles.contents} aria-label="In this guide"><strong>In this guide</strong><a href="#task-requirements">Task requirements</a><a href="#writing-workflow">40-minute workflow</a><a href="#worked-plan">Prompt and worked plan</a><a href="#model-answer">Model and annotation</a><a href="#revision-checklist">Revision checklist</a></nav>
            <section id="task-requirements" aria-labelledby="requirements-title">
                <h2 id="requirements-title">Know what the task asks for</h2>
                <p>For IELTS Academic Writing Task 2, write at least 250 words and allow about 40 minutes within the 60-minute Writing test. Task 2 has twice the weight of Task 1. Submit full, connected sentences, with relevant support for your argument. These format facts come from the <a href={SOURCES[0].href}>official IELTS Academic Writing guide</a>.</p>
                <p>IELTS uses four equally weighted criteria for each task. Use these practical questions to review your work, alongside the <a href={SOURCES[1].href}>official assessment criteria (PDF)</a> and <a href={SOURCES[2].href}>IELTS assessment explanations</a>:</p>
                <dl className={styles.criteria}>{CRITERIA.map(([title,body])=><div key={title}><dt>{title}</dt><dd>{body}</dd></div>)}</dl>
            </section>
            <section id="writing-workflow" aria-labelledby="workflow-title">
                <h2 id="workflow-title">A workable 40-minute routine</h2>
                <p>Practise this allocation, then adjust it after reviewing your own timed attempts. Planning should help you make decisions quickly enough to leave time for writing and checking.</p>
                <ol className={styles.workflow}>{WORKFLOW.map(step=><li key={step.start}><p className={styles.time}>{step.start}–{step.end} minutes</p><h3>{step.title}</h3><p>{step.body}</p></li>)}</ol>
            </section>
            <section id="worked-plan" aria-labelledby="plan-title">
                <h2 id="plan-title">An original prompt and worked plan</h2>
                <figure className={styles.prompt}><figcaption>FocusED practice prompt · Not an official past-paper question</figcaption><blockquote><p>{ORIGINAL_PROMPT}</p></blockquote><p>Write at least 250 words. Try planning before reading on.</p></figure>
                <dl className={styles.plan}>{WORKED_PLAN.map(([title,body])=><div key={title}><dt>{title}</dt><dd>{body}</dd></div>)}</dl>
            </section>
            <section id="model-answer" aria-labelledby="model-title">
                <h2 id="model-title">A complete illustrative response</h2>
                <p className={styles.modelLabel}>{modelWords} words · Original teaching example · Unscored</p>
                <div className={styles.model} aria-label="Original illustrative model essay">{MODEL_PARAGRAPHS.map(paragraph=><p key={paragraph}>{paragraph}</p>)}</div>
                <h3>Read the choices behind the writing</h3>
                <p>These notes explain decisions in this example. They are teaching observations, not an examiner report or a band prediction.</p>
                <dl className={styles.annotations}>{ANNOTATIONS.map(([title,body])=><div key={title}><dt>{title}</dt><dd>{body}</dd></div>)}</dl>
            </section>
            <section aria-labelledby="mistakes-title"><h2 id="mistakes-title">Common mistakes to repair</h2><dl className={styles.annotations}>{MISTAKES.map(([title,body])=><div key={title}><dt>{title}</dt><dd>{body}</dd></div>)}</dl></section>
            <section id="revision-checklist" aria-labelledby="revision-title"><h2 id="revision-title">Your final revision checklist</h2><ul className={styles.checklist}>{REVISION_CHECKLIST.map(item=><li key={item}>{item}</li>)}</ul><p>For your next attempt, write from your own plan with the model closed. Compare the structure afterwards and choose one recurring weakness to practise. Ask a qualified teacher for feedback on a complete timed response when you need an informed assessment.</p></section>
            <aside className={styles.next} aria-labelledby="next-title"><p className={styles.eyebrow}>KEEP PRACTISING</p><h2 id="next-title">Continue with the existing IELTS Writing lessons</h2><p>This guide is free to read and print without an account. FocusED’s IELTS preparation area has the existing Task 2 argument lessons and practice. Creating an account is optional for this guide; saved progress in the wider workspace requires sign-in.</p><a className={styles.cta} href={IELTS_PREP_HREF}>Open IELTS Task 2 preparation →</a><p>Questions about this guide? <a href={'mailto:' + CONTACT_RECIPIENT}>Email FocusED</a> or use the <a href="/contact">contact page</a>.</p></aside>
            <footer className={styles.sources} aria-labelledby="sources-title"><h2 id="sources-title">Official references and authorship</h2><ul>{SOURCES.map(source=><li key={source.key}><a href={source.href}>{source.title}</a></li>)}</ul><p>Official links establish test format and assessment criteria. The workflow, prompt, plan, essay and commentary are original FocusED material. FocusED is an independent learning platform and is not an official IELTS test provider.</p></footer>
        </div>
    </article>;
}
