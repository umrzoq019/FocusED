import Link from 'next/link';
import PolicyPage from '../terms/PolicyPage';
import { CONTACT_RECIPIENT } from '../lib/contact.mjs';
import { publicPageMetadata } from '../lib/public-site.mjs';

export const metadata = publicPageMetadata({
    title: 'Responsible AI',
    description: 'How to use FocusED AI assistance thoughtfully, protect your data and review generated results.',
    path: '/responsible-ai',
});

export default function ResponsibleAIPage() {
    return <PolicyPage title="Responsible AI" summary="AI can support learning, drafting and feedback. Your own reasoning, a teacher’s judgment and verified sources remain essential.">
        <section><h2>Development credit and feature providers</h2><p>FocusED was developed with assistance from <a href="https://openai.com/codex/" target="_blank" rel="noopener noreferrer">OpenAI’s Codex</a> and <a href="https://claude.com/claude-code" target="_blank" rel="noopener noreferrer">Anthropic’s Claude Code</a>. These are development credits: they do not mean OpenAI or Anthropic operates, endorses or powers every AI feature in FocusED. The administrator configures the provider used by AI features, and that provider can change.</p></section>
        <section><h2>Check the work</h2><p>AI answers can contain factual, mathematical or marking errors. Check the method and sources, review generated papers before use, and distinguish original practice from official publisher resources. AI feedback and subjective marks are provisional. A teacher should review final grades, and university or admissions decisions should be made by the responsible people using current official information.</p></section>
        <section><h2>Share thoughtfully</h2><p>Prompts, answers and included files may be processed by the configured provider. Avoid sharing passwords, identity documents, private conversations or other sensitive data unless you are entitled to share it and understand the provider’s conditions. Age, consent, regional and data-use requirements vary by service. Google’s Gemini terms include restrictions concerning under-18 applications and personal data in unpaid services; check those terms before submitting material. Ask the FocusED team which provider and service tier are active if this affects your use.</p></section>
        <section><h2>Provider information</h2><p>Review the current <a href="https://openai.com/policies/usage-policies/" target="_blank" rel="noopener noreferrer">OpenAI Usage Policies</a>, <a href="https://openai.com/policies/services-agreement/" target="_blank" rel="noopener noreferrer">OpenAI Services Agreement</a> and <a href="https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance" target="_blank" rel="noopener noreferrer">OpenAI guidance for under-18 API use</a> when an OpenAI service is involved. For Gemini, read <a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noopener noreferrer">Google’s Gemini API terms</a>. Listing these policies is not a claim that FocusED has been certified or endorsed by either provider.</p></section>
        <section><h2>Report a concern</h2><p>If an answer is unsafe, misleading or incorrectly graded, keep the relevant question and context and use <Link href="/contact">Contact</Link> or email <a href={'mailto:' + CONTACT_RECIPIENT}>{CONTACT_RECIPIENT}</a>. Do not include another person’s private information unnecessarily. See the <Link href="/privacy">privacy notice</Link> and <Link href="/terms">terms of use</Link> for the wider platform rules.</p></section>
    </PolicyPage>;
}
