# Interactive study and account controls · 28 October 2026

The release is live at `https://focused-edu.vercel.app/`, deployment `dpl_EKb7jS9aGYRRBWgAGVUChAuLAHAf`, source `35f8bdedd309560cfc165512f15bd2a1281e803a`. It upgrades Next.js to 16.4.1 to address the vendor's October security advisory. The subsequent community and catalog cleanup is a separate release.

## Study improvements

The lesson reader adds an optional Guided mode that presents existing material in ordered parts with Previous/Next controls and progress. It preserves the original reading, worked-example and self-review views. Diagrams and activities remain part of their original section. The reader supports English, Uzbek, Russian, Korean and Chinese interface labels; guided position resets when the account or lesson content changes.

An authored `activity` block renders an accessible multiple-choice check with an explanation and retry. It does not save scores or claim an official examination result. Malformed activities are preserved as visible code, not silently converted into questions. The format and limits are documented in `lesson-activities.md`.

Additive content includes 24 questions across the 24 Cambridge International 9231 units and ten original questions in existing SAT algebra, IELTS Academic Writing Task 1, AP Calculus AB, AP Calculus BC and Cambridge 9618 data-representation units. The guarded importers added and verified 29 course lessons and 29 preparation materials without updating existing authored lessons. No claim is made that the new checks constitute a complete question bank.

The core Further Mathematics course is already in the cloud: one subject, 24 units, 28 materials, 96 answered questions, 72 flashcards, one course, 24 subtopics and 25 lectures. University enrichment added 31 official-source facts for ten institutions while preserving 1,960 original university records and 1,801 original facts. The live Further Mathematics course-to-subject link was verified with a disposable learner: enrolled can see all 72 published cards, unenrolled cannot, and other subjects remain private. The fixture was removed and eight original account/access records and both original enrollments were preserved.

## Assessments and administration

Exam generation now retries one malformed, incomplete, out-of-scope or wrong-total draft with the original chapter and marks boundaries; all checks and the independent review run again. It preserves setup and consumes a single creator allowance only after a valid reviewed paper. Live checks returned structurally valid three-question, 75-mark papers for both selected first-three 9618 chapters and a manual topic, with one quota entry each and the disposable account cleaned. However, manual inspection found a wrong binary conversion in one answer key and an unspecified channel count in another question; automated review missed both. Teachers must independently review questions and mark schemes. These checks do not establish subject accuracy.

Migration `20261028031601_primary_admin_account_deletion` designates the existing `venerable` profile as primary administrator, `20261028032008_admin_deletion_auth_existence_check` narrows an Auth existence check to a service-only private helper, and `20261028032332_admin_deletion_shared_file_preflight` blocks deletion when the account owns shared teaching files. The original account's credentials and permission JSON were not changed. Guarded native verification passed for eligible accounts: sign-in, private files and records are removed while classmates' work and replies are retained. The shared-file case fails before changing that account; automatic transfer remains unfinished. All disposable fixtures were removed and original profiles preserved. A service-only deletion audit retains linkable identifiers and timestamps. The admin UI is deployed.

## Verification before release

- Full local regression: passed before final deletion changes; recheck impacted tests after those changes.
- Browser review of OnePrep: signed-in SAT/ACT/AP/College entry points and an AP lesson's progressive steps observed in the internal browser, without submitting answers or applicant data. See `oneprep-review-20261027.md` for boundaries.
- Exact-source GitHub CI passed clean install, checks, tests and build; Vercel built the patched source and verified staged routes before promotion. The local build of the preceding source compiled but stopped on a security advisory; no patched local build was attempted under severe memory pressure.
- Interactive content was published and verified. Live creator QA passed structural checks and cleaned its fixture, with the subject-accuracy limitations noted above. A dedicated in-app browser tab timed out attaching, so an interactive production browser check remains pending.
