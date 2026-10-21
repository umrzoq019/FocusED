# Connected study and worksheet flow · 21 October 2026

This release applies useful patterns from [OnePrep's question bank](https://www.oneprep.com/help-center/question-bank), its separate [Question Rush mode](https://www.oneprep.com/help-center/question-rush), and [Examable's topical worksheet entry](https://examable.org/worksheets). The research used public product descriptions and navigation. It did not copy question banks, paper PDFs, assets or authenticated interfaces.

## Resulting behavior

- Topic rows have separate Study, Practise and, where a verified native course/chapter mapping exists, Create worksheet actions. Direct practice retains the exact qualification, subject, unit and view; the breadcrumb includes the selected unit.
- A signed-in learner's selected lesson resumes on the same browser after reload. The stored value is a versioned lesson ID scoped to account and unit, not a completion or grade. Removed/invalid IDs fall back to an available lesson. Guests keep selection only in memory; blocked storage does not prevent learning.
- Review this practice opens an explicit partial review with written-answer, unreviewed, marked-understood and marked-revisit counts. Drafts remain editable. Learners can continue, open unreviewed/flagged questions or return to the selected lesson. These counts describe self-checks and are not objective scores. Normal practice remains untimed.
- Official resource discovery combines title/code/publisher search with available year, session and exact-code filters. Real year/session groups keep each paper/sample paired with its linked scheme. Missing separate keys are explicit; IELTS collection links say sample answers/commentary. Original and official practice labels remain distinct.
- The worksheet link carries only validated topic identifiers. The creator resolves the stable topic mapping against the authenticated, currently available course outline before selecting one chapter. A visible source summary and Back to topic link retain context. Sign-in retains that destination. Pending/invalid requests block generation until resolved or the user deliberately chooses manual setup.
- A new topic does not silently replace manual setup or an unsaved draft. Use this topic applies it deliberately. Existing maximum-mark controls and server-side chapter/answer/rubric validation remain in use. Opening a worksheet does not call an AI model or consume generation allowance.

The existing five interface languages are retained for topic, lesson, practice-review and paper-discovery controls. The assessment editor keeps its existing English interface. This batch adds no subject, syllabus topic, question or mock-exam inventory, and performs no content migration or administrator-data overwrite.

## Verification

Targeted checks cover lesson resume across fresh mounts and account/unit changes, removed/malformed lesson IDs, guests and unavailable browser storage; partial review with retained drafts and honest counts; stale callbacks; exact topic navigation; paper filter combinations and scope changes; and worksheet sign-in, live-outline resolution, delayed prior-account responses, deliberate draft replacement and mark-maximum preservation.

The guarded native verifier is `scripts/verify-study-entry.mjs`. It refuses an unexpected production deployment before creating a fixture, uses one nonce-owned disposable student, blocks browser mutations other than that fixture's login, makes no AI requests, and verifies original identities/access plus a hash of every enrollment row before removing its ledger. Source content is probed rather than invented for the tests.

## Published release evidence

The release is live at **https://focused-edu.vercel.app/**, runtime source `126560d4fdae3a9accff50f959fab762ff86ec45`, deployment `dpl_Eo8yFDnJiby591MMytwF9QcZ6BQU`. [Exact-source GitHub CI](https://github.com/umrzoq019/codex-FocusED/actions/runs/39570335375) passed the full regression chain, syntax checks and optimized build. The local full test chain, syntax check (228 JavaScript modules / 37 stylesheets) and final production build passed too.

Vercel built the verified 327-file runtime manifest with exact source hashes. Staged root, A-level preparation, manifest and university API checks all returned 200 before the existing public alias was promoted. Root/preparation HTML identified the expected deployment, the manifest retained the current logo, and the university response retained the 1,960-profile catalog. Project defaults were restored; no domain, hosting plan, content migration or administrator configuration changed.

Native browser checks passed **10/10 on that exact public deployment**: real topic actions and reload, selected-lesson restoration and invalid-ID fallback, retained partial answers, honest review counts and flagged-question return, mobile review focus, one verified native worksheet chapter, editable 40-mark maximum, compact mobile checkbox rows, combined official-paper filters and paired answer links, mobile topic actions, and guest lesson isolation/sign-in destination preservation. Guest QA verifies the destination URL, not a completed guest-to-login-to-worksheet roundtrip. Mobile screenshots were reviewed for topic, paper, practice-review and worksheet controls.

The final run made zero AI requests and zero unexpected writes, with zero browser runtime or server errors. Its disposable student/Auth/link/credit records and ledger are removed. All **six original profile identity/access records and both enrollment rows** match their pre-run snapshots. Local preliminary runs exposed verifier timing/locator issues and a generic cleanup-read failure; the guard retained its ledger, exact readback found zero shared/study records, and guarded cleanup succeeded before the final run. The verifier now distinguishes read failures from nonempty ownership and permits only the existing read-only `{action:"status"}` membership POST, while continuing to block orders and other mutations.

Final ignored evidence: `.codex-temp/study-entry-production-results.json`, `.codex-temp/study-entry-production-qa.log`, `.codex-temp/study-entry-build.log`, `.codex-temp/study-entry-tests.log` and `study-entry-production-*.png`. These are verification artifacts, not public marketing screenshots. No overall speed improvement or enlarged paper/question inventory is claimed by this release.
