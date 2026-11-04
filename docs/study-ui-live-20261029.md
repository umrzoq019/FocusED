# Study navigation and lesson comfort · 29 October 2026

## Scope

The user prioritizes the public production site, usable study and working exam features. This release makes existing study tools visible and reduces the amount of lesson text presented at once. It adds no copied question bank, qualification, new paid service or domain.

- SAT module practice remains accessible while a subject or topic is selected. IELTS Listening practice opens from any IELTS subject or lesson, without hunting for one particular unit.
- Both tools load their large practice components only after opening. Hiding a tool or switching topics preserves the mounted attempt, answers, flags, active audio and wall-clock timers. Clear notices explain that hiding is not pausing. Changing the signed-in actor remounts the tool, isolating learner state.
- Multi-part lessons open in Guided mode. Learners can choose a part or open the full lesson; empty Examples/Recall modes are omitted. Previous/Next moves keyboard focus and scroll position to the part heading.
- Visited lesson parts remain mounted across Guided/Full navigation, retaining interactive answers. Unvisited parts mount when needed. Recall drafts and self-review remain in the mounted lesson session and reset when the account/content changes. No source paragraph is automatically rewritten or split into invented teaching.
- Cambridge 9231 Further Mathematics follows the verified Hodder first-introduction study order. All 24 original units retain their identifiers and associations. Consolidated FocusED units differ from the book's chapter boundaries; the guide explains when to revisit matrices. The [guarded cloud reorder](hodder-study-sequence-20261029.md) is applied and read back, with unaffected source content unchanged.

SAT remains original single-module practice with raw marks and an external official Desmos testing-calculator link. Listening remains three short original synthetic-voice drills, not complete IELTS mocks or calibrated band predictions. This release does not deliver the larger bank/full-mock targets or an embedded calculator.

## Reference decisions

Reviewed public primary pages on 29 October; this is not a claim that every signed-in competitor screen was inspected. Internal-browser control timed out during this session.

| Primary reference | Application to FocusED |
| --- | --- |
| [Khan Academy's course/unit mastery flow](https://support.khanacademy.org/hc/en-us/articles/360007253831-What-is-self-paced-Mastery) | Keep a small immediate study task and a clear next action. Do not invent mastery or readiness scores. |
| [Cognito Cambridge Physics notes navigation](https://cognito.org/courses/alevel/physics/cie/notes) | Retain qualification, board, subject and topic context when moving between explanation and practice. |
| [OnePrep's qualification-specific tools](https://www.oneprep.com/help-center/act-and-ap-coverage) | Keep practice within the selected qualification and separate admissions/classroom work. |
| [Examable's public paper/topic workflow](https://examable.org/) | Keep topic study, practice and paper tools connected rather than introducing another disconnected directory. |
| [Engnovate Reading collection](https://engnovate.com/ielts-reading-tests/) | Make practice type and scope visible before starting. Preserve the distinction between targeted drills and full tests. |
| [TopTierPrep's teacher/student workflow](https://toptierprep.com/auth) | Make the purpose of assignments, test taking and review explicit. No performance claims are borrowed. |
| [College Board Bluebook tools](https://bluebook.collegeboard.org/students/tools) and [British Council's computer IELTS overview](https://takeielts.britishcouncil.org/en-gb/what-is-ielts/how-it-works/test-modes/ielts-on-computer) | Timer, question navigation, review flags and readable controls guide subsequent exam UI work. FocusED does not claim a complete official exam replica. |

These sources guide interaction choices. No competitor branding, assets, proprietary teaching or question database is copied. The user-named DigitalSAT reference was ambiguous; no guessed platform is treated as a verified source.

## Verification

Source-focused integration checks pass: preparation routing/tools 22/22, lesson reader 24/24, and Further Mathematics plus safe-ordering checks 13/13. State tests exercise retained interactive working, account changes, deferred practice mounting, topic changes and invalid/moved cloud-source guards.

Source `f643cba6a81c74734abba157ef90f032e3965469` is deployed publicly as `dpl_2W3UopbsXCyCZoLQ9FfkF4byCRyZ`. CI `40886627418` passed clean installation, syntax, all regression suites and production build; Vercel build passed. Six staged HTTP route/deployment checks passed via the authorized connector. Direct staged browser access required Vercel SSO, so browser checks ran after promotion on the public address; protection remained enabled and the connector's temporary stage share was revoked. Project build/install/automatic-alias defaults were restored.

Public browser verification passed six groups: native SAT inventory, topic-visible SAT controls and retained attempts, Math numeric/Desmos/mobile controls, IELTS charts in Full lesson, directly reachable Listening with audio/answer retention across topic changes, and native 9231 ordering plus Guided/Full/part/focus/mobile behavior. Zero runtime errors, HTTP 500s, blocked writes, provider calls or cloud mutations. Read-only evidence is in ignored `.codex-temp/exam-environment-production-results.json` and screenshots of the same prefix.

Testing exposed a real comfort defect: consecutive title/subtitle headings created a heading-only first Guided part. The source follow-up keeps that heading chain with its first teaching block and passes a regression against the actual IELTS Task 1 workshops, while preserving every original block/anchor. Its deployment is tracked in the next release. The first verifier run's chart assertion also assumed full-page reading; it now explicitly chooses Full lesson. The initial failed report is preserved rather than relabelled as a successful run.
