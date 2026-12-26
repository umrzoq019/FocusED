import Link from 'next/link';
import PolicyPage from './PolicyPage';
import { CONTACT_RECIPIENT } from '../lib/contact.mjs';
import { publicPageMetadata } from '../lib/public-site.mjs';

export const metadata = publicPageMetadata({
    title: 'Terms',
    description: 'Responsible use of FocusED learning, classrooms, community and AI features.',
    path: '/terms',
});

export default function TermsPage() {
    return <PolicyPage title="Terms of use" summary="Use FocusED to learn, practice and plan your next steps. These are the expectations for using the platform and sharing work with others.">
        <section><h2>Your account and access</h2><p>Keep your sign-in details private and use only accounts you are entitled to access. Register with an email address you own. Email confirmation is currently not required, and each email can have one active account until that account is deleted from Profile settings. Your role, enrollment and administrator permissions determine which tools and records you can use. Follow the age, consent and eligibility requirements that apply to you and to any connected service; obtain a parent or guardian’s permission where required.</p></section>
        <section><h2>Your work and other people’s rights</h2><p>You keep the rights you hold in your uploaded work. Submit only material you are permitted to share and allow FocusED and its service providers to process it as needed for the features you choose. Respect copyright, privacy and classroom rules. Publisher-hosted official papers remain subject to their publishers’ terms; an official link does not imply a partnership or endorsement.</p></section>
        <section><h2>Academic integrity and community conduct</h2><p>Use practice and feedback to build your own understanding. Do not submit someone else’s work as your own, use the platform to cheat on restricted assessments, impersonate others, harass people, share harmful or unlawful material, expose private information or interfere with accounts and systems. Administrators may review reports and restrict access according to their permissions and platform rules.</p></section>
        <section><h2>AI, marks and university decisions</h2><p>AI can make mistakes. Review generated questions, solutions and citations before relying on them. Subjective AI grades are provisional; a responsible teacher should review final assessment decisions. University suggestions and planning materials are guidance, and current requirements must be checked with the institution. FocusED does not guarantee an exam score, admission offer or other outcome. Read our <Link href="/responsible-ai">responsible AI information</Link> before sharing material with an AI feature.</p></section>
        <section><h2>Availability and questions</h2><p>Content and features can change, and online access depends on the platform and its service providers. Keep a copy of important work. For an access problem, a concern about content or a request concerning your account, use <Link href="/contact">Contact</Link> or email <a href={'mailto:' + CONTACT_RECIPIENT}>{CONTACT_RECIPIENT}</a>. Our <Link href="/privacy">privacy notice</Link> explains how platform data is used.</p></section>
    </PolicyPage>;
}
