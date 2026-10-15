# Study and assessment release — 15 October 2026

This release improves studying and assessment within the existing international curriculum. It preserves the 14-course, 86-unit scope and existing member records and administrator edits.

## Delivered source and cloud content

- Consistent SVG interface icons, clearer preparation entry points, and a reader with Read, Examples & models, and Recall & practise views. Mathematical notation uses bounded, untrusted KaTeX rendering with accessible MathML.
- Topic navigation connects all 14 courses to their existing 86 preparation units. Selected subject, unit and view survive links and reloads; practice drafts survive switching to official papers.
- Published 156 original answered question sets and 52 workshops, also available as 52 course lessons, within the existing 52 focus units: AS Mathematics 13, A2 Mathematics 14, Calculus AB 8, Calculus BC 10 and IELTS 7. Follow-up cloud verification found all records present. The same exercises reused in workshops are not additional unique questions.
- An official-resource catalog separates 10 publisher-hosted past papers from 8 specimen/sample resources. Cambridge, AP and IELTS material remains on publisher sites. Original FocusED practice is labelled separately; paper-wide official resources are not presented as verified topic mappings. See [content scope and provenance](focused-depth-content.md).
- Manual paper creation supports multiple-choice, short-answer and structured questions, editable marks and rubrics, saved copies, separate student/markscheme exports and printing. Exact objective answers can be graded without AI credits. Subjective AI results remain provisional.
- Next.js updated to 16.4.0; the locked web dependency audit reports zero vulnerabilities. The optional standalone Telegram adapter was updated for its current SDK; real Telegram delivery was not exercised.

## Verification evidence

- All 29 configured local test scripts passed. The syntax check covers application JavaScript and CSS.
- The separate real-browser print regression passed: visible student paper, excluded answer key, visible markscheme and unrelated-page isolation. This caught and repaired a CSS specificity defect before release.
- Study browser checks: 12 passed, zero runtime errors and zero HTTP errors, including student course preview, mathematics, reader modes, exact topic links, draft restoration, official-paper filters, private flashcard access, five languages and a 390 px viewport. Screenshots were visually inspected.
- The final local production build completed successfully with Next.js 16.4.0. Build ID: `X8ecM8UneuRE4_T4KYRp2`; web source commit: `d15339efe98298ce412d090cb6d0baa26f84a51f`.
- Final assessment browser verification: 14/14 passed on the rebuilt application, with zero runtime exceptions. This covers incomplete-draft rejection, save/copy/reopen, separate exports, both actual print actions, correct/incorrect objective grading without credit use, upload rejection, classroom publication, student submission with hidden results and teacher-controlled release. One bounded original calculus AI draft returned one question and a matching three-mark rubric; it was not saved.
- Final public-origin smoke: 9/9 passed, including native student/teacher/admin sign-in, intended Supabase requests, new reader, mobile layouts, contact prefill, community, university roadmap, official-paper filters, deterministic grading and an actual one-page student PDF. A stronger student-services supplement passed 3/3: the university workspace API returned HTTP 200/success with a workspace, loading disappeared and the roadmap became usable. No runtime errors, HTTP errors or business writes were recorded. All contexts closed. The initial contact test was corrected to wait for an existing authenticated input; no application change was necessary.

Detailed diagnostic captures and disposable credentials are excluded from source control. QA operates on guarded temporary accounts and their owned records. The independent cleanup verifier checks the six original profile/Auth mappings, 43 owned-record scopes and nine storage buckets.

Final guarded cleanup is complete. All three temporary native Auth accounts and profiles were removed after ownership verification. Independent checks preserve all six original profiles and Auth links, find zero remaining QA-owned rows across all 43 scopes, zero QA storage objects in all nine buckets, and no disposable credential file. A post-cleanup read-only content check again found all 156 questions, 52 workshops and 52 course lessons present with zero missing records.

## Publication and desktop status

The source is pushed to the private [GitHub repository](https://github.com/umrzoq019/codex-FocusED). [GitHub verification](https://github.com/umrzoq019/codex-FocusED/actions/runs/38667035462) passed for `d15339e`.

Vercel deployment `dpl_HkBGAqrac9A1C2nB3YhvhcFxCVNy` built successfully in the existing `edumark-pro` project. Source verification compared all 212 runtime inputs against committed Git bytes. The connection denied protected-preview share/log access, so local native assessment verification preceded promotion, with the previous deployment retained for rollback. Promotion completed for [FocusED](https://focused-edu.vercel.app/); public HTML confirms the new deployment ID, and basic application/API access checks pass. Production Supabase public configuration and the sensitive server variable target `ibizdudgcrimzqmhzpui`. Preview-environment configuration was not changed. Existing deployment protection was retained, automatic domain assignment restored, and temporary install/build overrides removed after promotion. No domain registration or DNS records were changed.

The Windows portable preview is built: `desktop/dist/FocusED-1.0.0-preview.1-win-x64.exe`, 133,601,138 bytes, SHA-256 `6032fff3ff38dff7fc64fc0ce2fd696f3c195a982973cca30d77919e627b5409`. Native packaged checks passed 4/4 and actual portable checks 5/5, including extracted-source comparison, offline fallback and Retry. A further actual-portable public-page check confirmed the exact promoted deployment from fresh server HTML; its optional screenshot timed out after the required checks passed. The expanded security/release/artifact suite now passes 9/9.

The verified web marker triggered actual Windows, Apple Silicon macOS and Intel macOS builds. The first macOS CI run built both app ZIPs, then caught a verifier-only `/var` versus `/private/var` containment error. Canonical bundle-root checks and a directory-alias/escape regression fix this. The [replacement desktop workflow](https://github.com/umrzoq019/codex-FocusED/actions/runs/38692874543) passed all three jobs on source commit `b3918d06763459efa767e05ab9497cb9fba5f31a`, each with nine tests, actual packaging, artifact verification and upload. [Web CI](https://github.com/umrzoq019/codex-FocusED/actions/runs/38692874548) passed on that commit too. App source and the tested local Windows artifact are unchanged. macOS output validation checks real app metadata, executable permissions, both binary architectures, packaged source and hashes; it does not establish a Mac GUI runtime test.

The private GitHub artifacts include the distributable plus `artifact-verification.json` and `SHA256SUMS`. Download the inner Mac ZIP intact and extract it on macOS to preserve bundle permissions and framework links. The workflow retains these artifacts for 14 days; local copies should be retained for later distribution.

| Package | Verified CI download |
| --- | --- |
| Windows x64 portable | [Windows artifact](https://github.com/umrzoq019/codex-FocusED/actions/runs/38692874543/artifacts/11953031269) |
| macOS Apple Silicon | [ARM64 app ZIP](https://github.com/umrzoq019/codex-FocusED/actions/runs/38692874543/artifacts/11953350504) |
| macOS Intel | [x64 app ZIP](https://github.com/umrzoq019/codex-FocusED/actions/runs/38692874543/artifacts/11953021171) |

Both Mac artifacts were downloaded locally, verified against GitHub's outer-archive SHA-256, and extracted only far enough to retain the original distributable ZIP. Inner distributable sizes/hashes and packaged source hashes match their CI manifests and the release commit:

- Apple Silicon: `desktop/dist/ci-artifacts/extracted-11953350504/FocusED-1.0.0-preview.1-mac-arm64.zip`, 127,838,510 bytes; SHA-256 `1ba38d74ae1e63c24c39cb13fd042c9966ae6aae8dab776a3edae397b5fe213b`.
- Intel: `desktop/dist/ci-artifacts/extracted-11953021171/FocusED-1.0.0-preview.1-mac-x64.zip`, 131,430,197 bytes; SHA-256 `4e265e8d58e8df29da74038d6c67faa2ae977ce5cbfa0878afaf2733a825b1d2`.

These ZIPs contain the actual `FocusED.app` bundles. They were not expanded or repackaged on Windows. Each download directory retains its CI manifest, checksum file and independent download verification record.

The zero-vulnerability npm audit result applies to the web lockfile. The separate desktop build toolchain reports eight moderate development-dependency findings; those build tools are not shipped in the desktop bundle. Desktop packages remain unsigned previews: Windows signing and Apple signing/notarization are not configured.

Google/phone activation and automatic contact-email delivery remain deferred. Saved support-inbox requests and the direct contact-email link remain available. Live video uses external meeting providers. Representative handwriting/scanned-paper grading accuracy and SMTP recovery delivery have not been established by this release.
