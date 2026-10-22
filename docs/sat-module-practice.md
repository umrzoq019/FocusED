# Original SAT module practice — 22 October 2026

## Exact scope

This batch adds 49 original, fully answered questions to the eight existing SAT domains: 27 Reading and Writing questions and 22 Math questions. It creates no subject, syllabus unit or course. The previous baseline has 32 SAT question records; after a successful additive import the expected combined native inventory is 81, subject to any administrator additions. Neither this batch nor the earlier inventory fulfils the requested 3,000+ question target.

One module can run in untimed study mode or timed mode: 32 minutes for Reading and Writing, 35 minutes for Math. These timings and sizes follow [College Board's current published structure](https://satsuite.collegeboard.org/sat/whats-on-the-test/structure), checked on 22 October. This is **one original, uncalibrated practice module per section**. It is not a complete four-module SAT, an adaptive test, a secure examination system or a source of scaled SAT scores. Difficulty labels describe instructional intent and have not been calibrated with learner performance.

The interface provides one question at a time, question navigation, answered/unanswered indicators, review flags, choice and student-produced numeric responses, bounded plain-text highlighting, an exact-value accessible table for quantitative evidence, review before submission, raw marks, domain totals and worked explanations after submission. Numeric checks accept decimal/fraction equivalents without executing expressions. Highlighting uses selected passage text (keyboard selection works); it does not accept HTML or arbitrary markup.

Math links to [Desmos's official College Board testing calculator](https://www.desmos.com/testing/collegeboard/graphing) in a separate tab. The module timer continues there. No unlicensed embedded API key, demo key, iframe workaround or third-party calculator script is introduced. Full official adaptive practice remains available through [College Board Bluebook](https://satsuite.collegeboard.org/practice/practice-tests/bluebook).

## Data and attempt behaviour

`SatModulePractice` fetches exactly the section's 22/27 IDs from the existing native `prep_questions` table, using the public client and current RLS. A separate small client manifest contains IDs, scopes and ordering only. The original source bank is not imported into the runtime question loader. Actual current administrator-edited prompt, options, answer and explanation are parsed from the CMS; missing or malformed records fail closed with Retry and a topic-practice alternative. The importer never silently restores an administrator's original text.

The existing question editor can change the readable text while preserving its first metadata line, `Skill:` line, A–D choice lines (where applicable) and `Answer:` line. A moved parent or malformed edited record requires an administrator review. Editing a question changes the attempt's content signature; stale saved answers are not merged into a revised form.

A timed attempt has an absolute wall-clock deadline. Leaving the tab or reloading cannot pause or extend its duration. Expiration closes answers and opens review. A deliberate Start over action, confirmed by the user, clears the old attempt before a new one can begin. Signed-in drafts resume only for the same account, section and content signature on that browser; no cross-device sync is claimed. Guest attempts stay in memory. Account changes remount the module immediately. Storage errors retain the in-memory attempt and display the limitation. These browser practice records are learner-controlled, not tamper-proof official scores.

## Integration and publication

Use a dynamic import in the SAT qualification/subject workspace:

```jsx
const SatModulePractice = dynamic(() => import('../../components/SatModulePractice'));
// accountActor is a stable signed-in profile ID or 'guest'.
<SatModulePractice actor={accountActor} />
// Or use section="math" / section="reading-writing" on a matching subject overview.
```

Commands:

```text
node scripts/test-sat-module.mjs
node scripts/seed-sat-module.mjs
node scripts/seed-sat-module.mjs --check-cloud
node scripts/seed-sat-module.mjs --apply
```

The default seed is offline. Cloud preflight checks both existing subjects, all eight existing unit relationships and question parent relationships. Apply uses insert-on-conflict-ignore for only missing reviewed IDs, snapshots complete existing users/subjects/units/questions in memory, verifies that they did not change, and reads back inserted questions. It creates no users, memberships, courses, subjects, units, schema objects or AI requests. Concurrent administrator edits cause a preservation warning instead of being overwritten. Apply is resumable; do not run an unrelated reset or a broad curriculum upsert.

## Verification and pending release work

Eleven focused offline tests pass. They cover source inventory/scope, the client-safe manifest, real editable-record round trips, administrator corrections, invalid rows, numeric equivalence and rejected expressions, independent Math recalculation, absolute deadlines and expired restore, account/content isolation, raw/domain counts, narrow cancellable native reads, missing-data failure, insert-only publication guards and semantic table values. JSX syntax is separately parsed successfully by the installed Next/SWC compiler.

Content review on 22 October independently recalculated all 22 Math keys: 18 numerical answers from equations, geometry, rates, probability and models; the remaining four checked the hourly-charge interpretation, polynomial expansion at multiple inputs, observational/causal distinction, and the discriminant inequality including both boundary sides. Reading and Writing's 27 prompts/options were individually reviewed for a unique defensible answer, sufficient evidence, preserved claim scope and grammatical convention. The experiment item was tightened to report the observed group comparison, avoiding an unwarranted certainty about causation or statistical significance. The quantitative evidence table's East/West/North counts reconcile exactly with its worked explanation. Answer sequence, for audit only: Math `7, B, C, 10, A, D, B, C, A, D, 20, B, 5, D, A, C, 12, D, B, 4, C, A`; Reading/Writing `C, A, D, B, A, C, B, D, B, A, D, B, C, A, D, B, A, C, D, B, A, C, D, B, A, C, D`. This is an editorial/automated review, not psychometric calibration or independent exam-board approval.

Native browser smoke before promotion should verify: section selection; 27/22 question counts; untimed numeric/choice answers; answered/review flags; keyboard-selected Highlight selection/Clear highlight; table values; submit confirmation and raw review; disabled answers after submission; same-account reload resume with deadline retained; guest/account isolation; actual official Desmos link; mobile navigation without horizontal page overflow. Stable scopes are `section[aria-label="SAT module practice"]`, `[data-sat-module="math"]`, `[data-attempt-status="active"]` / `complete`, labelled numeric inputs and the accessible Question N navigator buttons. Do not force expiry by waiting 35 minutes: use a guarded browser-owned attempt clock fixture or the existing pure deadline tests, without altering real learner records.

Cloud import, integrated browser checks, exact-source CI, Vercel promotion and live readback are the root release owner's pending work. This document does not claim this new batch is already live.
