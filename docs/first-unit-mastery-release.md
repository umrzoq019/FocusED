# First-unit mastery continuation — 18 October 2026

This continuation deepens four existing first units. It does not add certificate subjects, syllabus chapters or qualification coverage. The prior classroom, messaging, enrollment-scoped flashcard and university release remains included; see [its delivery audit](class-community-university-release.md).

## Teaching and practice

| Existing unit | Additional workshops | New independent question sets | Answered recall checks |
| --- | ---: | ---: | ---: |
| IELTS Academic Reading — reading evidence | 2 | 6 | 6 |
| AP Calculus AB — limits and continuity | 1 | 3 | 3 |
| AP Calculus BC — limits and continuity | 1 | 3 | 3 |
| Cambridge 9618 — data representation | 2 | 6 | 6 |
| Total | 6 | 18 | 18 |

The six authored bodies contain 6,674 words and 18 worked examples. They contain explanations, progressive worked examples, common mistakes, explicit self-check answers and a review routine. Each appears as one preparation resource and one corresponding course lesson; those two copies are one piece of teaching, not two unique lessons. The separate question sets contain their own passages or data and fully explained solutions. Multipart question sets are counted as sets, not inflated into a claim of eighteen complete examinations.

IELTS practice traces claims to named sources, separates a researcher's position from the writer's view, handles changed opinions and qualified recommendations, matches headings and evidence, and reconstructs processes within stated completion word limits. All passages are original fictional scenarios. Evidence and answer-length checks include valid alternative completion wording. These are Reading drills, with no official band prediction or full-mock claim.

Calculus AB develops justified cancellation and rationalization, one-sided joining conditions, removable discontinuities and precise IVT hypotheses. BC uses different tasks for domain restrictions, holes versus poles, signed radical limits at infinity, squeeze bounds, and continuity/IVT arguments. It stays within the existing limits-and-continuity unit; there is no new BC series topic. Six display formulas render through the existing strict KaTeX renderer with accessible MathML. Exact rational checks independently verify identities and IVT brackets; numerical samples supplement rather than replace the analytic arguments.

Computing develops denary/binary/hexadecimal conversions, BCD versus positional binary, fixed-width two's complement and overflow, decimal/binary storage prefixes, repertoire width, packed versus allocated storage, supplied character-encoding lengths and complete-record capacity. No floating-point chapter is introduced. The independent numeric checks cover the authored calculations and exhaustively verify 69,632 six/eight-bit additions against signed-range overflow rules.

Reviewed scope sources: [IELTS Reading format](https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-reading), [IELTS sample-task information](https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test), [College Board AP Calculus framework](https://apcentral.collegeboard.org/media/pdf/ap-calculus-ab-and-bc-course-and-exam-description.pdf), and [Cambridge 9618 syllabus for 2027–2029, version 2](https://www.cambridgeinternational.org/Images/721397-2027-2029-syllabus.pdf). These sources establish scope; their questions and passage text are not republished. The existing external official-paper catalog remains separate.

## Study presentation

Every new workshop exposes its worked examples through Examples & models and exactly three separate question/answer cards through Recall & practise. Answers are hidden until requested. Learners can write their reasoning, compare the explanation and mark Understood or Revisit. These controls remain self-review, not examination grading.

Core preparation teaching precedes the earlier practice workshop, followed by the new ordered mastery workshops. The identifier-only browser map supplies defaults; an administrator's explicit sequence retains precedence. Course lessons have stable unit links and their own sequence. Adding workshops does not overwrite course completion records.

Long practice passages now appear as reading paragraphs below a short Question heading. Previously the full passage and instructions formed one large heading. Paragraph breaks, mathematical source text and question order are preserved. The question bank labels new material as original FocusED practice.

Lesson-title and reader-section navigation leaves room for the fixed public header, so mobile headings stay visible. Changing practice questions returns to the question heading instead of leaving the reader near the bottom of the previous long passage.

## Publication guard

The additive importer can insert only the reviewed eighteen `prep_questions`, six `prep_materials` and six `course_lectures` rows. It validates canonical field values and complete IDs before database access, verifies all four published subject/unit/course/subtopic parents, and completes child preflight reads before any insert. Missing or administrator-moved parents/children stop publication. Existing bodies, answers, titles and administrator ordering are retained; conflict-ignore inserts preserve a concurrent existing row. An interrupted import can resume.

The apply command hashes complete existing content and parent records plus identity/access fields in memory before and after publication. It outputs only preservation counts, with no personal data or teaching bodies in the report. It writes no users, enrollments, settings, schema, subjects or units. New learning text is English; existing five-language interface controls remain available.

```text
node scripts/seed-focused-mastery.mjs
node scripts/seed-focused-mastery.mjs --check-cloud
node scripts/seed-focused-mastery.mjs --apply
node scripts/verify-mastery-study.mjs --run http://127.0.0.1:3000
node scripts/verify-mastery-study.mjs --run https://focused-edu.vercel.app dpl_ID
```

The browser verifier is read-only. It creates no accounts or cloud fixtures, validates its credential is public/anonymous, checks native public reads, exercises every new recall card and question set, and checks desktop/mobile navigation. Production mode requires and verifies the exact deployment ID. `--mobile-only` supports a focused rerun; its report is separate from the complete run and must not be represented as full-suite coverage.

## Verification status

All 44 local test commands pass, including the four new mastery groups. The importer integration covers reviewed scope, hidden-answer parsing, ordering, input forgery rejection, all preflight failures, unchanged administrator edits, resumability and concurrent inserts. The practice workspace additionally passes nine checks including exact preservation of long-passage paragraphs. App syntax checks cover 191 JavaScript modules and 27 stylesheets.

The optimized build passes. Cloud publication inserted all eighteen questions, six preparation workshops and six course lessons; read-only follow-up finds no missing records. The six course copies match the reviewed bodies, titles, parent links and sequence. Before/after hashing verifies unchanged existing identity/access fields for six users and complete rows for 82 preparation subjects, 237 units, 17 courses, 108 course subtopics, 1,009 questions, 234 materials and 180 course lessons. These counts include administrator-authored material outside the imported international library; no parent metadata was replaced.

Two initial cloud attempts stopped in read-only checks before inserts. Subsequent direct reads and the final publication/preservation checks passed. The importer now retries only transient transport/server/throttling read failures, at most three attempts; authorization/schema failures stop immediately and inserts are not automatically retried. The corresponding recovery/bound tests pass.

The final runtime source is `bf8b031aa57b4f44718792f96c165aaf5a183e0f`, pushed to the existing private repository. [GitHub Verify FocusED run 39138955674](https://github.com/umrzoq019/codex-FocusED/actions/runs/39138955674) passes installation, syntax checks, all 44 test commands and the optimized build. The staged Vercel build is READY; the existing public alias was assigned to deployment `dpl_E9v3xSBkNgQBFMUTzUy8NQfTNkXn` (`edumark-6j48s1unp-focus-ed.vercel.app`). Project automatic-alias/install/build defaults were restored after promotion. No new domain, DNS or paid service was introduced.

Actual production native/browser checks pass **16/16** against that exact deployment, exercising all eighteen question sets and all eighteen recall checks. Desktop question navigation returns to the question heading; mobile IELTS/computing titles stay below the fixed header with no horizontal overflow. Runtime errors and HTTP 5xx responses are both zero. Twelve additional public page/authentication checks verify the same deployment and retain anonymous rejection on private messaging/admin APIs.

Local checks cover the same sixteen distinct flows. One combined final-build run completed all fifteen desktop/native checks, then timed out opening mobile topic metadata. A separate read-only mobile rerun passed both mobile routes, including title visibility and no overflow; it did not repeat the desktop coverage. The complete production run subsequently passed in one run. A prior smoke comparison also needed its helper corrected to join the newly separated prompt paragraphs; no question text was missing. The reports retain these distinctions instead of presenting a helper failure as an application fix.

Evidence is retained locally under `.codex-temp/mastery-full-tests.log`, `mastery-build.log`, `mastery-cloud-import.log`, `mastery-study-local-results.json`, `mastery-study-local-mobile-results.json`, `mastery-study-production-results.json`, and `class-community-production-smoke-results.json`. No accounts, user records or cloud QA fixtures were created by the browser verification, so no disposable identities or files needed cloud cleanup. Original users and existing administrator edits remain preserved.
