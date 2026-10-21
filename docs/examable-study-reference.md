# Examable study-flow reference · 21 October 2026

The user's reference is interpreted as [Examable.org](https://examable.org/), the past-paper and topical-practice platform formerly called MarkHint. This review uses its public navigation and descriptions. It does not claim access to its signed-in experience.

## Patterns to apply to FocusED

| Observed public pattern | FocusED application |
| --- | --- |
| A [qualification/board/subject hub](https://examable.org/papers/a-level/cie/mathematics) keeps the syllabus context visible. | Carry the selected qualification, board, subject and topic through lessons, practice and paper creation. Show a compact breadcrumb and an explicit return to the topic. Avoid repeated selection screens. |
| A [year/session hub](https://examable.org/papers/a-level/cie/mathematics/2025/may-june) groups paper resources. | Pair each paper with its corresponding scheme and available thresholds, keyed by board, syllabus code, year, session, component and variant. Keep official paper links distinct from authored practice. |
| [Topics have stable routes](https://examable.org/topicals/a-level/9618/data-representation). | Link a lesson directly to practice for the same topic. Retain the selected unit when returning from a question, and expose relevant diagrams, worked examples and recall cards together. |
| [Worksheet creation](https://examable.org/worksheets) begins from topical material. | Preselect the current topic in the existing creator, preserve the maximum-mark target, and show the selected chapter/topic scope before generation. Keep student paper and answer output separate. |
| [Timed MCQ revision](https://examable.org/mcq) connects practice and assessment. | Keep reading/practice untimed by default; offer an explicit timed attempt, clear navigation, review flags, unanswered counts and topic-level results with a retry-mistakes action. |

These are interaction principles, not a request to copy Examable's branding, layouts, PDFs or question database. Continue using FocusED's authored material, permitted content and official source links.

## Implementation order

1. Audit context persistence and direct lesson-to-topic-practice links in the existing preparation workspace. Preserve the user's current route and study progress when moving between views.
2. Consolidate official paper discovery around exact paper metadata and paired scheme actions; keep missing resources visibly unavailable.
3. Carry the topic selection into the existing creator and checker, retaining server-side scope, total-mark and marking-evidence validation.
4. Refine timed practice and results around concrete next actions: inspect an explanation, retry missed questions or return to the relevant lesson.

The 21 October logo, paginated university catalog and disk-cleanup release are independent of this research. Reviewing these patterns does not establish that a new full past-paper bank, timed assessment mode or the requested SAT/IELTS content counts have been delivered. Track implementation and verification in `development-priorities.md`.
