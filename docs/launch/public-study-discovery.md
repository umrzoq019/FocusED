# Public study discovery — 17 October 2026

This release gives new visitors a useful learning experience before registration. It supports organic discovery through original public lessons, accurate page metadata and share previews. Social posts and directory submissions are separate publication actions; this document does not claim they were sent.

## Visitor path

1. Search a topic from the homepage or select a sample lesson.
2. Read a complete original explanation and worked examples without an account.
3. Try four untimed checks, review the reasoning and revise an answer.
4. Follow the linked existing preparation topic for more material.
5. Create an account when a saved workspace is useful; the requested destination survives the sign-in/sign-up switch.

The lessons cover linear equations, IELTS reading evidence and rates of change within existing course topics. They do not add certificate subjects, expand the syllabus inventory or reproduce official examination questions. The guides are in English; homepage discovery labels support the platform's five interface languages. Public practice answers are temporary page state, as stated beside the activity.

## Search and sharing implementation

- `/learn` and its three guide URLs are public, server-rendered static pages with real explanatory text and links. They are included in `sitemap.xml`.
- The homepage, preparation library, qualification routes and study guides have distinct descriptions and canonical URLs. Library filter parameters resolve to the canonical unfiltered page.
- `/opengraph-image` serves a generated 1200 × 630 PNG for previews. Open Graph and Twitter metadata use the FocusED name and current product description.
- The homepage contains a WebSite structured-data record. There are no invented reviews, learner totals, accreditation, ranking, score guarantees or course-completion claims.
- Homepage search submits `q` to `/exam-prep`; library links can preserve search, availability and sort state. Topic results link to the actual selected subject and unit.

## First organic campaign

Use each guide as the destination for a separate educational post that teaches one idea, then invites the reader to try the full worked example. A direct lesson link lets a visitor judge the material before signing up. Recommended first topics are balancing both sides of an equation, distinguishing False from Not Given, and reading units in a rate of change.

Use the real public URL only after this release is deployed. Example attribution paths:

- `https://focused-edu.vercel.app/learn/linear-equations?utm_source=telegram&utm_medium=organic&utm_campaign=study_guides`
- `https://focused-edu.vercel.app/learn/reading-evidence?utm_source=instagram&utm_medium=organic&utm_campaign=study_guides`
- `https://focused-edu.vercel.app/learn/rates-of-change?utm_source=teacher_share&utm_medium=referral&utm_campaign=study_guides`

These parameters label links; they do not by themselves install analytics or prove attribution. Do not publish a post that promises a complete IELTS course, a predicted band, or equal speed to another platform.

## Measures for the next iteration

Record a baseline before setting growth targets: public lesson visits by source where an approved analytics tool is available, onward clicks to preparation topics, registration completion, returning learners, and support requests about discovery. Assess LCP, INP and CLS on real mobile traffic; use the usual good thresholds of 2.5 seconds, 200 milliseconds and 0.1 at the 75th percentile as targets. Synthetic measurements and provider request counts are diagnostic evidence, not substitutes for those field measurements.

Khan Academy, Save My Exams, Engnovate and OnePrep are product references. Comparative claims require the same user task, device, network, cache state and time window, plus reviewed content rubrics. This release does not establish performance or content parity.
