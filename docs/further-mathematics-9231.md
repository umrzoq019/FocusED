# Cambridge Further Mathematics 9231 release

User-confirmed board: **Cambridge International 9231**. Source checked 27 October 2026 against the [official 2026–2027 syllabus, version 3](https://www.cambridgeinternational.org/Images/697357-2026-2027-syllabus.pdf) and [August 2025 update](https://www.cambridgeinternational.org/Images/729291-2026-2027-syllabus-update.pdf). The separate 2028–2030 syllabus is outside this release.

This adds **one native course, 24 ordered topic units, 24 original core lessons, 96 answered practice questions, 72 retrieval cards and 10 declarative figures**. Six figures are mathematical data charts and four are method diagrams. Charts distinguish sampled values from exact curves; each also has the existing accessible data-table presentation. A separate course introduction explains the qualification routes, prerequisites, paper timings and coverage limits. There are 25 native course lectures including that introduction.

The 24 numbered syllabus domains are represented in the correct component order. This is a core instructional release across those domains, **not a claim that every sub-objective now has exhaustive instruction, every difficulty has an exercise bank, or full official timed papers have been authored**. Lessons state that limit. All examples and questions are original FocusED material; official examination questions, mark schemes and textbook passages are not reproduced. The [official paper page](https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-mathematics-further-9231/past-papers/) is linked separately.

The route is explicit: AS takes Paper 1 plus either Paper 3 or Paper 4; full A Level takes all four. Paper 2 is not an AS option. Ordinary 9709 Pure 1 and Pure 3 are prerequisites; Mechanics and Statistics require their corresponding 9709 applied content. AS should not be interpreted as requiring only ordinary AS Mathematics. Current permitted calculator and supplied formula/table rules remain controlled by Cambridge's current specification.

## Stable records and CMS integration

- Course ID: `b429b048-8994-8d13-b3bc-d09eaedbb6b6`.
- Course code: `FOCUSED-CAMBRIDGE-9231-FURTHER-MATHEMATICS`.
- Native prep subject: `focused-international-v1-subject-cambridge-9231-further-mathematics`.
- The existing international importer creates linked `prep_subjects`, `prep_units`, `prep_materials`, `prep_questions`, `prep_flashcards`, `courses`, `course_subtopics` and `course_lectures` records. Administrator editing uses the existing native CMS, not a separate static-only bank.
- Generated browser maps include every course-subtopic → prep-unit link and authored lesson order, without shipping teaching bodies in navigation metadata.
- This course appears in the A-level category. Existing Further Mathematics assessment subject selection already exists; no provider configuration or assessment model change is introduced here.

## Import and verification

The dedicated command is scoped to this course only:

```powershell
node scripts/seed-further-mathematics.mjs
node scripts/seed-further-mathematics.mjs --check-cloud
node scripts/seed-further-mathematics.mjs --apply
node scripts/seed-further-mathematics.mjs --check-cloud
```

The default is an **offline preview**. `--check-cloud` is read-only and exits 2 when reviewed records are missing. `--apply` requires the existing project service key privately in `.env.local`; it is restricted to the expected Supabase host. It inserts missing stable records with conflict-ignore and preserves all existing text, names, administrator edits and enrolments. Parent moves and duplicate course-code ownership cause preflight failure before writes. Interrupted additions can be retried. No users, credentials, schema, provider settings or premium entitlements are changed. The core course was imported on 27 October and verified by readback. On 28 October its missing enrollment-to-flashcard mapping was added and tested with a cleaned disposable learner. The updated course navigation and new interactive checkpoints still require deployment.

Focused tests:

```powershell
node scripts/test-further-mathematics.mjs
node scripts/test-prep-navigation.mjs
node scripts/test-international-prep.mjs
```

Tests verify the 24 positions and component routes, linked native identities, preservation of administrator edits, rejection of moved parents, bounded figures, mathematical chart values and independently calculated algebra, mechanics and statistics examples. Live QA should open the A-level course, check its first and last topic, view at least one chart and table, follow course → topic practice and confirm the exam creator retains a selected 9231 unit without importing unrelated topics.
