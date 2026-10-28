# Interactive study and account controls · 28 October 2026

This release is **in progress**. Source has not yet been committed or deployed. Do not claim live UI availability until the deployment and content readback are recorded here.

## Study improvements

The lesson reader adds an optional Guided mode that presents existing material in ordered parts with Previous/Next controls and progress. It preserves the original reading, worked-example and self-review views. Diagrams and activities remain part of their original section. The reader supports English, Uzbek, Russian, Korean and Chinese interface labels; guided position resets when the account or lesson content changes.

An authored `activity` block renders an accessible multiple-choice check with an explanation and retry. It does not save scores or claim an official examination result. Malformed activities are preserved as visible code, not silently converted into questions. The format and limits are documented in `lesson-activities.md`.

Prepared additive content includes 24 questions across the 24 Cambridge International 9231 units and ten original questions in existing SAT algebra, IELTS Academic Writing Task 1, AP Calculus AB, AP Calculus BC and Cambridge 9618 data-representation units. The guarded importers add 29 course lessons and 29 preparation materials without updating existing authored lessons. They have not yet been applied. No claim is made that the new checks constitute a complete question bank.

The core Further Mathematics course is already in the cloud: one subject, 24 units, 28 materials, 96 answered questions, 72 flashcards, one course, 24 subtopics and 25 lectures. University enrichment added 31 official-source facts for ten institutions while preserving 1,960 original university records and 1,801 original facts. The live Further Mathematics course-to-subject link was verified with a disposable learner: enrolled can see all 72 published cards, unenrolled cannot, and other subjects remain private. The fixture was removed and eight original account/access records and both original enrollments were preserved.

## Assessments and administration

Exam generation now retries one malformed, incomplete, out-of-scope or wrong-total draft with the original chapter and marks boundaries; all checks and the independent review run again. It preserves setup and consumes a single creator allowance only after a valid reviewed paper. There is no promise that every AI-generated draft will pass, and teachers must still review it. Provider-backed native and production checks remain to be performed.

Migration `20261028031601_primary_admin_account_deletion` designates the existing `venerable` profile as primary administrator, `20261028032008_admin_deletion_auth_existence_check` narrows an Auth existence check to a service-only private helper, and `20261028032332_admin_deletion_shared_file_preflight` blocks deletion when the account owns shared teaching files. The original account's credentials and permission JSON were not changed. Guarded native verification passed for eligible accounts: sign-in, private files and records are removed while classmates' work and replies are retained. The shared-file case fails before changing that account; automatic transfer remains unfinished. All disposable fixtures were removed and original profiles preserved. A service-only deletion audit retains linkable identifiers and timestamps. The admin UI still requires deployment.

## Verification before release

- Full local regression: passed before final deletion changes; recheck impacted tests after those changes.
- Browser review of OnePrep: signed-in SAT/ACT/AP/College entry points and an AP lesson's progressive steps observed in the internal browser, without submitting answers or applicant data. See `oneprep-review-20261027.md` for boundaries.
- Local production build, exact-source GitHub CI, staged Vercel build, interactive content publication, live browser verification and fixture cleanup: **pending**.
