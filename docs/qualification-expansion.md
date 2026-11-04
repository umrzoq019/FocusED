# Qualification workspaces and content expansion

Latest scope: 20 October 2026. Continue free marketing alongside product quality. Separate qualification study from university admissions and classroom management. The full educational purpose remains, with direct, restrained UI and source-backed content. No paid account, paywall bypass, copied proprietary question bank, credential import or unsupported-browser workaround is part of implementation.

## Verified starting inventory

Native read-only counts on 20 October 2026:

| Area | Subject records | Units | Question-bank records | Materials |
| --- | ---: | ---: | ---: | ---: |
| SAT | 10 | 31 | 32 | 15 |
| IELTS | 6 | 21 | 55 | 28 |
| AP | 19 | 35 | 205 | 75 |
| A level | 15 | 131 | 740 | 120 |
| IGCSE | 7 | 28 | 36 | 12 |

These are raw database records, including legacy subject shells and existing administrator content. They are not a count of complete mocks, active course enrollments or unique lesson-recall prompts. University Hub currently has 30 profiles and 102 sourced fact rows. No claim of 3,000 SAT questions, forty mocks per IELTS skill or 500 university profiles is justified by this inventory.

## Product structure

Each qualification needs its own overview, ordered course/topic study, filtered question bank, timed practice, flashcards and progress. Use a persistent qualification chooser; put university applications and classrooms in separate destinations. Keep a visible back-to-course/topic path and the same sidebar utilities. Show a question or a lesson as the main task, with optional tools alongside it. Avoid tall decorative cards, redundant badges, repeated marketing slogans and dashboards that expose every feature at once.

Reference behavior: [OnePrep's official help center](https://www.oneprep.com/help-center) describes skill-filtered question practice, one question at a time, qualification-specific preparation and separate classroom/college tools. Its [Math and Desmos course](https://www.oneprep.com/course/sat-math-walkthrough-videos) sequences topic lessons with practice sets and worked reasoning. These are functional references, not permission to copy content, branding or assets. TopCoach's original domain now redirects to https://topcoachuni.com/; the current site did not expose enough readable content in this check for a detailed UI claim.

## Expansion acceptance criteria

### SAT: more than 3,000 reviewed practice questions

Build a stable, paginated bank mapped to both Mathematics and Reading and Writing domains/skills. Every item needs provenance, an answer, a complete explanation, defensible distractors, skill, difficulty, review state and a report-error path. Count only reviewed published items toward the requested total. Parameter variants must be identified as variants; they cannot be presented as independently authored or official past-paper questions. Preserve all existing administrator rows during additive imports.

The SAT workspace needs topic drills, keyboard-friendly single-question practice, mark for review, structured numeric answers, saved attempts, post-session error analysis and properly timed modules. Adaptive routing/scoring must be described accurately and cannot be presented as a validated official score predictor without calibration evidence.

Use the official Desmos integration under its [current API documentation](https://www.desmos.com/api/v1.12/docs/index.html?lang=en), with a legitimate production key if using that API. Demo keys are not production credentials. A normal Desmos calculator also differs from a particular test-day configuration; identify the selected version precisely. Do not load calculator code on unrelated routes. No paid license or subscription may be activated without a separate decision.

### IELTS: more than forty complete mocks per skill

The requested inventory means at least 41 complete Reading, Listening, Writing and Speaking sets each, not 41 isolated questions. Distinguish Academic/General Training where relevant and label partial practice honestly. Each set needs source/license, skill, timing, instructions, all sections/tasks, review state and versioned answer/rubric data.

Reading needs original/licensed passages, test-style question types, in-passage highlighting and explanations tied to exact text. Listening needs genuine playable, licensed/original audio with a transcript, checked timing/answers and accessible retry behavior; a text-only activity does not count as a Listening mock. Store audio separately from the application bundle, compress speech appropriately and respect the existing free storage/bandwidth limits. Load audio only for the chosen test.

Writing needs Task 1 visuals where applicable and Task 2 prompts, an editor, word counts, timing and criterion-specific review. Speaking needs Parts 1–3, cue cards/preparation timing, topic generation and optional consent-based recording. Private learner recordings must never become public learning assets. Written/speaking model feedback remains provisional. Assessment scope and current timing must be checked with official IELTS sources before each batch is published.

### University Hub: more than 500 useful institution profiles

Expand to at least 501 deduplicated degree-granting institutions across relevant countries, using stable source identifiers and official websites. [ROR](https://ror.org/registry/) provides openly reusable CC0 names/locations/links through its [API](https://ror.readme.io/docs/api-list); a live education-filter preview returned 30,328 organization records. Its scope is research-organization identity, not university admissions, so education-type membership alone is insufficient to prove degree-granting status or populate admission facts.

Enrich profiles with program-level requirements, official admissions links, tuition/currency/year, scholarships, deadlines, fields/majors, acceptance rates, student–faculty ratios, employability and sustainability information where a trustworthy source actually publishes them. Every numeric fact needs its source, date/edition, units, cohort and definition. Distinguish domestic/international and undergraduate/postgraduate conditions. Preserve unknowns and show useful official links; never estimate missing figures from ranking or reputation. Employment outcomes measured at different time points must not be presented as directly comparable.

Keep matching explainable using verified fields and student preferences; neither admission chance nor employment is guaranteed. Preserve user shortlists/documents and existing administrator edits. New institution discovery should be staged before publication, with duplicate/parent-campus handling and a data-quality report; source-backed profiles are the target, not 500 empty names.

## Verified university staging sources

The U.S. Department of Education's [College Scorecard catalog](https://catalog.data.gov/dataset/college-scorecard) declares public access and CC-BY (no version specified). Its [19 May 2025 institution archive](https://ed-public-download.scorecard.network/downloads/Most-Recent-Cohorts-Institution_05192025.zip) was downloaded once without a key or payment: 24,026,521 bytes. A bounded local audit stages 1,901 eligible candidates, preserves raw fields/missingness and passes seven offline checks plus exact cached reproduction; see [the staging audit](university-staging.md). No Hub profiles were imported. The catalog metadata was updated 12 September 2025 and checked 15 October 2026. A different newer filename returning 200 alone is insufficient to call it the latest verified release.

UNITID plus source operating/degree classifications identify the staged bachelor's-degree institutions; source duplicates/invalid IDs are zero, while reconciliation with existing Hub profiles is still required. Scorecard supplies identity/location/website, degree/program classifications and historical admissions, tuition, completion, debt and earnings fields. Preserve per-field cohorts; [the official documentation](https://collegescorecard.ed.gov/files/InstitutionDataDocumentation.pdf) identifies current missing/privacy markers `NA`/`PS` as well as historical formats. The linked dictionary is a stale February 2022 release; exact May 2025 metric observation periods remain unresolved. Earnings from defined federally aided cohorts are not an employability percentage or promised salary; out-of-state tuition is not automatically an international fee, and historical admission rates do not predict a specific applicant's chance.

For UK enrichment, [HESA's Discover Uni dataset](https://www.hesa.ac.uk/data-and-analysis/discover-uni-dataset) permits reuse under CC BY 4.0 with HESA attribution, license link and modification notice. Its page was updated 30 September 2026; [Discover Uni's source definitions](https://www.discoveruni.gov.uk/about-our-data/) identify C26061, published 1 October 2026. Direct download access returned 403 in this check, so no current ZIP or contents were verified. Resolve normal permitted access before staging; do not bypass that response. Distinguish teaching providers from degree-awarding institutions, outcomes 15 months after completion from separate LEO earnings cohorts, and prior entrants' tariff from admission requirements. The course-cost field links to fees; it is not a normalized fee amount. Neither dataset supplies a universal sustainability score or a worldwide ranking. Retain the existing 30 profiles/102 facts and administrator edits throughout reconciliation.

## Latest delivery

The [free-resource release](free-resource-marketing-release.md) delivers two useful public resources for free discovery and sharing, plus static public preparation shells that retain deep links, account isolation and native RLS. The original materials are also publicly distributed at https://github.com/umrzoq019/focused-study-resources. This batch does not complete the larger question, mock or university targets and imports no new institution rows. Marketing access/ready-to-submit copy is in `marketing/free-distribution-2026-10-20.md`.
