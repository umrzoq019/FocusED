import Link from 'next/link';
import { helpRoles, helpQuestions, helpSections, helpUpdated } from '../../content/help-guide.mjs';
import { publicPageMetadata } from '../lib/public-site.mjs';
import styles from './help.module.css';

export const metadata = publicPageMetadata({
    title: 'Help',
    description: 'How to find your way around FocusED: quick starts for learners, teachers and parents, the sidebar, lessons, exam rooms and answers to common questions.',
    path: '/help',
});

// Inline markup: **bold** and [label](href). Only site paths and https links become links.
function Inline({ text }) {
    return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).filter(Boolean).map((part, index) => {
        const bold = part.match(/^\*\*([^*]+)\*\*$/);
        if (bold) return <strong key={index}>{bold[1]}</strong>;
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (!link) return part;
        const [, label, href] = link;
        if (href.startsWith('/')) return <Link key={index} href={href}>{label}</Link>;
        if (href.startsWith('https://')) return <a key={index} href={href} target="_blank" rel="noopener noreferrer">{label}</a>;
        return label;
    });
}

function Block({ block }) {
    if (block.type === 'p') return <p><Inline text={block.text} /></p>;
    if (block.type === 'ul') return <ul>{block.items.map(item => <li key={item}><Inline text={item} /></li>)}</ul>;
    if (block.type === 'dl') return <dl>{block.items.map(([term, text]) => <div key={term}><dt>{term}</dt><dd><Inline text={text} /></dd></div>)}</dl>;
    if (block.type === 'table') return <div className={styles.tableWrap} tabIndex={0} role="region" aria-label={'Table: ' + block.head.join(', ')}><table><thead><tr>{block.head.map(cell => <th key={cell} scope="col">{cell}</th>)}</tr></thead><tbody>{block.rows.map(row => <tr key={row[0]}>{row.map((cell, index) => index === 0 ? <th key={cell} scope="row">{cell}</th> : <td key={cell}>{cell}</td>)}</tr>)}</tbody></table></div>;
    return null;
}

export default function HelpPage() {
    return <article className={styles.page} lang="en">
        <header>
            <p className={styles.eyebrow}>FocusED · Help</p>
            <h1>Find your way around FocusED</h1>
            <p className={styles.summary}>Start with the three steps for your role, then jump to the part of the platform you are using. This page describes what FocusED does today, including what it does not do.</p>
            <p className={styles.updated}>Updated {helpUpdated} · English</p>
        </header>
        <div className={styles.layout}>
            <nav className={styles.toc} aria-label="On this page">
                <h2>On this page</h2>
                <ol>
                    <li><a href="#start">Quick start by role</a></li>
                    {helpSections.map(section => <li key={section.id}><a href={'#' + section.id}>{section.title}</a></li>)}
                    <li><a href="#questions">Common questions</a></li>
                </ol>
            </nav>
            <div className={styles.content}>
                <section id="start" aria-labelledby="start-title">
                    <h2 id="start-title">Quick start by role</h2>
                    <div className={styles.roles}>
                        {helpRoles.map(role => <div key={role.id} className={styles.role}><h3>{role.title}</h3><ol>{role.steps.map(step => <li key={step}><Inline text={step} /></li>)}</ol></div>)}
                    </div>
                </section>
                {helpSections.map(section => <section key={section.id} id={section.id} aria-labelledby={section.id + '-title'}>
                    <h2 id={section.id + '-title'}>{section.title}</h2>
                    {section.blocks.map((block, index) => <Block key={index} block={block} />)}
                </section>)}
                <section id="questions" aria-labelledby="questions-title">
                    <h2 id="questions-title">Common questions</h2>
                    <div className={styles.questions}>{helpQuestions.map(item => <details key={item.q}><summary>{item.q}</summary><p><Inline text={item.a} /></p></details>)}</div>
                    <p className={styles.still}>Still stuck? <Link href="/contact">Contact the team</Link> with the page you were on and what you expected to happen.</p>
                </section>
            </div>
        </div>
    </article>;
}
