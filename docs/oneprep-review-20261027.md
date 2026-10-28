# OnePrep review for FocusED · 27 October 2026

## Evidence boundaries

This is a product-organization and interaction review, not a question-bank import. Only official OnePrep public pages and a bounded set of owner-authorized signed-in UI observations are used. No proprietary lesson/question collection, account exports, credentials, personal grades, essays or profile details are included. The old `oneprep.xyz` public address redirects to `www.oneprep.com`.

The public review was followed on 28 October by a bounded inspection in the user's signed-in internal browser. SAT and ACT bank entry, AP Calculus AB unit navigation and lesson steps, and the College review entry were observed without submitting answers, uploading documents or running a prediction. Public marketing previews are not proof that every described feature works in a real account. Question counts, prediction accuracy, outcomes and learning claims are not independently audited.

The signed-in SAT Math bank groups skills under domains and places completion counts and first-attempt accuracy beside each skill; difficulty, completion, order and additional filters are above the list. ACT presents separate English, Math, Reading and Science banks. AP Calculus AB expands units into ordered subtopics, while a lesson progressively reveals short explanations and provides a flashcard before continuing. The College review starts with choosing a university or whole-profile review and then presents an applicant-evidence section. Its generated odds are not a validated basis for FocusED admissions predictions.

## What is actually observed

| Area | Public official evidence | Signed-in observation / remaining limit |
| --- | --- | --- |
| Overall organization | Homepage navigation separates Digital SAT, Enhanced ACT, AP and College. Exam landing pages place a subject-specific question preview next to practice/lesson/planning entry points. Footer resources are grouped by context. [Homepage](https://www.oneprep.com/), [Digital SAT](https://www.oneprep.com/digital-sat) | Root observed a SAT / ACT / AP / College top context switch. The College sidebar contained only college-related destinations rather than the combined learning inventory. |
| SAT | The official SAT page previews a bank organized around Math and Reading & Writing, topic practice, filtering, a timer, review flags, passage highlighting, an explanation area and contextual tutor entry. Lessons and mistake review are separately presented. These are public previews, not a completed timed-session test. [Digital SAT](https://www.oneprep.com/digital-sat), [question bank](https://www.oneprep.com/question-bank) | The signed-in Math bank showed domains, skills, completion, first-try accuracy and filters. Question answering, calculator, timer persistence and review remain untested. |
| ACT | The public bank exposes section → domain → skill nesting, with question counts attached to skills. Its navigation offers a section/topic/difficulty practice entry rather than mixing all questions into one list. [ACT question bank](https://www.oneprep.com/act/question-bank), [Enhanced ACT](https://www.oneprep.com/enhanced-act) | The signed-in entry showed four separate section banks; an actual practice session was not submitted. ACT is an organization reference only: this review does not authorize a new FocusED ACT course, topic inventory or copy of its questions. |
| AP | Public pages organize resources by subject and published course units, with lessons connected to same-unit practice. Lessons are described as short interactive steps; the hub separates bank, guides, lessons and cheatsheets. [AP lessons](https://www.oneprep.com/ap/lessons), [AP hub](https://www.oneprep.com/ap-exams) | The signed-in Calculus AB page expanded units into subtopics; one lesson revealed explanations progressively and offered an embedded flashcard. The completeness of the subject was not audited. |
| College | The official College page connects profile evidence, school discovery, lists, applications and writing tools. The essay screen exposes prompt → feedback type → draft steps. The chance-review screen groups academics, activities, awards, essays and context rather than an undifferentiated chat box. [College](https://www.oneprep.com/college), [essay feedback](https://www.oneprep.com/essay-feedback), [profile review](https://www.oneprep.com/chance-me) | Root observed the signed-in College sidebar: Advisor/Planner; application-profile, review and essay tools; college/profile discovery. The main area offered Profile / Schools / Saved segments, academics/extracurricular sections, and major/scholarship actions. No personal values from those fields are retained. No essay was submitted and no prediction was requested by this agent. |

The useful pattern is a stable relationship between **context → subject → unit → learning action → next action**. The benefit comes from consistent boundaries and resumable work, not from copying wording, graphics, testimonials or a large menu of tools.

## FocusED baseline already present in source

These are code observations, not a claim that the current production deployment has passed this release's verification.

- `workspace-focus.mjs` already defines SAT, IELTS, AS/A Level, AP, IGCSE, Classrooms and University contexts. Course filtering uses explicit administrator course/subject links. Classrooms/University return no learning-course catalog. The release should verify those boundaries throughout direct links and reloads before adding another selector.
- SAT already has an original single-module player: 27 Reading & Writing questions / 32 minutes and 22 Math questions / 35 minutes, review flags, one-phrase highlighting, raw review, numeric responses and an external official Desmos testing-calculator link. It explicitly does not claim full adaptive testing or a scaled score. It must not be marketed as a complete official SAT simulator.
- IELTS Listening source already contains three six-question audio drills, study replay/transcript mode and once-only timed mode. It clearly distinguishes these from a complete 40-question mock. Task 1 chart support and model-answer learning are already separate components. The next improvement should deepen the exam workflow and coverage rather than adding another prose-only lesson page.
- University preparation already has a shortlist, applicant data/documents, essays, a roadmap and bounded public catalog. Matching reports documented preference checks and unknowns rather than inventing an individual admission percentage. The new 31-record admissions batch makes exact route/cycle/source notes visible without overwriting existing profiles.

## Prioritized recommendations with acceptance criteria

### 1. Finish and verify the existing deployment first

Ship the reviewed creator correction, current navigation boundaries and additive content only after local/CI checks and exact staged/live deployment checks pass. Test the real Cambridge 9618 first-three-chapter request and the manual 75-mark request through one disposable native account. A generated 77-mark paper must be corrected to 75 or rejected; a missing third-question stimulus/answer must be corrected or produce a question-specific explanation. Never accept a weaker scope/mark check to make generation appear successful.

Acceptance: the existing production alias serves the expected deployment, corrected papers pass all original validators and independent review, and failed attempts consume no successful assessment allowance/AI credits. Any remaining accounting/finalization risk is recorded explicitly rather than hidden behind a success claim.

### 2. Enforce context as a contract across every learning entry

Use a persistent top/sidebar context switch and a compact, relevant menu. Inside SAT, course browse, lessons, question sets, flashcards, progress and return links must all carry SAT scope. Classrooms and University should expose their own workspaces rather than teaching-course cards. An explicit cross-context deep link should update the context clearly; it must not silently display a mixed catalog.

Acceptance: change context, open courses, reload, use a saved deep link, follow a practice/lesson return link and use browser back. The breadcrumb, highlighted navigation and data all agree. `All learning` is a deliberate catalog choice, never an accidental fallback. Course flashcards remain restricted to enrolled courses even when changing context or calling the data API directly.

### 3. Make subject/unit pages the organizing surface

Prefer a compact syllabus list with official unit order, learner progress, available lesson/question counts and three explicit actions: Study, Practise, and an appropriate assessment action. Each lesson should have one objective, a concise explanation, an original worked example/visual, a short active check and a clear next lesson or matching-unit practice link. A long wall of text should not be the default lesson presentation.

Acceptance: AP Calculus AB/BC and A-Level subjects keep their own qualification/syllabus identity; the learner can open a unit, complete one check, move to same-unit questions and return to the precise lesson. An empty unit says what is missing and offers a useful available action. Count only published, usable items; never inflate inventory through repeated variants or unfinished shells.

### 4. Deepen SAT within a single consistent player

Separate untimed skill practice, a timed module, and a complete mock as distinct modes. Keep passage/figure and answer controls readable with an unobtrusive timer, question navigator, flags and a reliable review screen. Add multiple highlights with remove/clear controls only after keyboard/touch behavior is verified. Render graphs/tables as accessible data/figures, not flattened long prose. Enlarge the reviewed original bank in existing domains, including clear worked solutions and distractor reasoning.

Acceptance: timer survives tab changes/reload and cannot be extended by navigation; answers lock at expiry; flags and unanswered states appear in review; figures remain legible at 390px and with keyboard navigation. Complete mocks need the full intended section/module sequence and break handling. Adaptive routing or scaled-score claims require a validated design and evidence; raw scores must remain raw until then. Embedded Desmos requires appropriate authorized integration, while the existing official external link can remain honest and functional.

### 5. Give IELTS each skill its own realistic workflow

Reading needs paired passage/questions, stable question numbering, multiple question types, word-limit enforcement, flags/highlights and a 60-minute full-test mode only when a complete test is available. Listening needs real audio, clear sound-check/start state, once-only playback restrictions in exam mode, realistic answer review and separate transcript/analysis after submission. Writing Task 1 must show the graph/table/map/process being described; Task 2 should make planning, word count and review visible. Speaking should separate cue-card preparation, response time and feedback from topic generation.

Acceptance: no listening attempt can start without usable audio; interrupted playback retains work and states whether the attempt is valid. Practice and full-mock timing/content are labelled correctly. Writing feedback separates task response/achievement, coherence, vocabulary and grammar, with concrete textual evidence and illustrative level differences. Do not label a short drill as a full mock, a model-generated review as an official band, or a transcript-only page as listening assessment.

### 6. Connect university evidence to actual application work

Keep three understandable destinations: Explore universities, My application, and My shortlist/plan. A university detail should separate programmes/entry route, language/testing, costs, funding, outcomes and source dates. From a chosen university, users should be able to save the intended programme and add an explicitly verified deadline/task to their own roadmap without retyping the institution.

Acceptance: a 2027-entry scholarship is distinguishable from a historical statistic; an expired deadline is visibly expired; international fee status is clear; unknown employability/acceptance figures remain unknown. Matching explains which preferences are supported and which questions remain open. Do not copy admission-odds presentation from a competitor without a defensible model and uncertainty evidence. Never expose another applicant's private profile or documents as a discovery feature.

### 7. Keep feedback and marketing attached to demonstrated usefulness

The useful product story is helping a learner choose an exam, understand a topic, practise with a clear solution and keep the next step organized. Show an actual bounded journey in promotional video, with real UI interactions and readable results. Publish only demonstrated features and counts. Course readiness, licensing, official-exam status and automated-review limits should be accurate in product copy.

Acceptance: each launch claim maps to a live verified route. Existing reels/posts are retained as the user requested; new reels should use substantive interaction, explanation and motion rather than merely cycling still images. No score gain, admission outcome or inventory count is borrowed from OnePrep's marketing.

## Follow-up native inspection checklist

Root can append only the minimal non-personal observations needed to settle these questions:

1. SAT: select one domain/skill and one question; record layout, navigation, answer/review controls and context persistence without copying its text.
2. ACT: inspect one section/domain/skill selection; compare hierarchy/filters, without adding ACT to FocusED's syllabus.
3. AP: choose one existing Calculus subject/unit, open one lesson step and its same-unit practice destination; note where progress and return context appear.
4. College: inspect profile → school discovery/list → application/essay entry boundaries without submitting personal work or running a prediction.

The 28 October inspection covered the entry points above and one AP lesson's progressive steps and flashcard. It did not submit a practice answer, run a college review, test a complete timed exam, or audit every lesson and question. The recommendations are implementation/design judgments grounded in the observed structure, not claims of cloned feature parity.
