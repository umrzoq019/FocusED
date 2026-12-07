import Link from 'next/link';
import { publicPageMetadata } from '../../lib/public-site.mjs';
import ReportTool from './ReportTool';
import styles from './report.module.css';

export const metadata = publicPageMetadata({
    title: 'Mock exam report generator for teachers and centres',
    description: 'Paste an answer key and your students\' answers to grade a class mock test in seconds. Get a class overview, a one-page report for every student with their weakest topics, and a ready Telegram message for parents in English, Uzbek or Russian. Free, no account, nothing uploaded.',
    path: '/mock-exams/report',
});

export default function MockReportPage() {
    return <div className={styles.page} lang="en">
        <nav className={styles.breadcrumbs} aria-label="Mock exam report navigation"><Link href="/mock-exams">← All exam practice</Link><Link href="/help">Help</Link></nav>
        <header className={styles.header}>
            <p className={styles.eyebrow}>FOR TEACHERS AND LEARNING CENTRES</p>
            <h1>Grade a mock test.<br /><span>Send every student a report.</span></h1>
            <p>Run your weekly SAT, IELTS or school mock test the way you already do. Paste the answer key and the students' answers, and get marks, weak topics and subtopics, how well each student knows and applies the material, their rank in the class and a one-page report for each student, ready to print or send to parents on Telegram. Free, with no account.</p>
            <ul className={styles.facts}><li>Runs in your browser</li><li>Nothing is uploaded or saved</li><li>Reports in English, Uzbek and Russian</li></ul>
        </header>
        <ol className={styles.steps} aria-label="How it works">
            <li><h2>Paste your key</h2><p>One row per question: the number, the correct answer, the topic, and optionally a subtopic and a skill. Add accepted alternatives with a | sign.</p></li>
            <li><h2>Paste the answers</h2><p>One row per student, copied from Google Forms, Excel or Sheets. Blank cells count as unanswered.</p></li>
            <li><h2>Share the reports</h2><p>Print or save a one-page report for each student, copy a short parent message, or send it straight to Telegram.</p></li>
        </ol>
        <ReportTool />
        <section id="format" className={styles.format} aria-labelledby="format-heading">
            <h2 id="format-heading">How to format your data</h2>
            <div className={styles.formatGrid}>
                <div><h3>Answer key</h3><pre>{'Question,Answer,Topic,Subtopic,Skill\n1,B,Algebra,Linear equations,Knowledge\n2,12,Algebra,Linear equations,Application\n3,0.5|1/2,Geometry,Circles,Reasoning\n4,colour|color,Vocabulary,Spelling,Knowledge'}</pre>
                    <ul><li>The header row is optional. Topic, subtopic and skill are optional. The topic defaults to General.</li><li>Skill is Knowledge (recall), Application (using it in a new problem) or Reasoning (several steps or analysis). With it, each report says whether a student knows the content but struggles to apply it.</li><li>Numbers match in any form: 0.5, 1/2 and .5 are the same answer.</li><li>Letters and words ignore capitals and extra spaces.</li><li>Name a topic exactly like a Digital SAT domain, such as Algebra or Craft and structure, and the report links to the matching FocusED lesson.</li></ul></div>
                <div><h3>Student answers</h3><pre>{'Name,1,2,3,4\nAziza,B,12,1/2,colour\nBekzod,A,12,0.5,color'}</pre>
                    <ul><li>The first column is the student's name. The heading of every other column is the question number.</li><li>Columns can be in any order if the headings match the key. If they do not match, the tool uses the column order and tells you so.</li><li>Commas, semicolons and tabs all work, so you can paste cells straight from a spreadsheet.</li><li>Up to 200 questions and 300 students at a time.</li></ul></div>
            </div>
        </section>
        <section className={styles.limits} aria-labelledby="limits-heading">
            <h2 id="limits-heading">What this tool does and does not do</h2>
            <ul>
                <li>Ranks and class averages are worked out from the students you paste in, so they describe one class on one test. Each report can hide the rank with one checkbox.</li><li>It marks one test at a time and shows raw marks. It does not convert them to an SAT or IELTS score and does not predict one.</li>
                <li>It marks short answers by comparing them with your key. Essays, Writing and Speaking need a teacher.</li>
                <li>It does not keep results between visits. Download the results file if you want to compare weeks in a spreadsheet.</li>
                <li>Names are typed by you and stay on your device. If you send a message on Telegram, that message goes through Telegram like any other you send.</li>
            </ul>
            <p>Want students to practise on their own after the report? Send them to the <Link href="/mock-exams/sat">SAT practice centre</Link> or the <Link href="/mock-exams/ielts">IELTS Academic centre</Link>. Both are free and need no account.</p>
        </section>
    </div>;
}
