# Android, performance and launch delivery — 15 October 2026

This continues the [study and assessment release](study-and-assessment-release.md). The approved production origin remains **https://focused-edu.vercel.app/**. Keep the exact brand **FocusED** in the product and promotional materials. Marketing is limited to free channels; no advertising budget, paid provider, domain purchase or DNS change is authorized.

## Production AI verification

The administrator configuration endpoint initially reported no Google/OpenAI key. A protected configuration attempt did not succeed; the subsequent production read found Google configured. Do not attribute that intervening configuration change to a verified successful write from the release script.

At **2026-10-15 12:35 UTC**, live protected API checks passed with the configured Google `gemini-3.5-flash-lite` model:

- Administrator connection test returned valid JSON in 1,317 ms.
- A disposable student received a real educational assistant response.
- A disposable teacher generated one original AP Calculus draft question with a matching answer and a three-mark rubric. The draft was not saved.
- Subjective checking awarded a bounded 2/2 provisional AI result against the supplied two-mark rubric.
- Guest, student and direct administrator database clients each saw zero private provider-key rows. Provider keys are never returned to the browser or included in this repository.

These are functional checks, not a guarantee of provider quota, latency or mathematical accuracy. The key and billing state remain under administrator control. Existing deterministic multiple-choice checking remains available without AI.

## Integrated work

- [Scoped data loading](data-performance.md): deduplicated reads, dependency-specific realtime refreshes and no unused global answer-bank download in the exam creator.
- Public `/install`, browser installation support and an offline reconnect page that caches no account/course/API data.
- [Android source and signing workflow](../android/README.md): a release-signed Trusted Web Activity for the same platform and account system. APK availability must be recorded only after a successful build and signature verification.
- Public `/updates` and a substantive introduction at `/updates/focused-learning-workspace`, with public-only discovery metadata and a social preview.
- The preparation chooser omits subjects without units. Existing administrator records and direct subject links remain intact; adding units makes a subject available without a code edit.
- Free promotional copy and production sources are tracked under `docs/launch` and `marketing/video`. An actual rendered video, publication URL and completed Android artifact require separate final evidence.

## Verification and data protection

The integrated local test chain passed **31/31** groups, including nine data-performance checks and thirteen Android/install/release checks. The public information routes also pass seven shared-shell regressions. Final build, browser verification, deployment, distribution and launch status are recorded below as they complete.

Four explicitly guarded example accounts cover student, teacher, administrator and parent roles. They are disposable QA identities, not genuine users or marketing testimonials. The independent cleanup baseline preserves all six original members and checks owned records and storage before/after removal. No original account, administrator content or production provider setting is a cleanup fixture.

## Final delivery status

The integrated web release is live on the existing origin, deployment `dpl_H93Uw6N7HKAk9WREPpn9Wr9eCDpi`, source `4715d8c8f5c2130f013f0af298d4e59c6abbaf8e`. Its nine final public browser scenarios passed, with zero recorded runtime/HTTP errors or business-write attempts. Further production reads confirmed administrator classroom summaries, the provisional AI grading boundary, footer contact/development credit and both public MP4s. The next web delivery adds the verified Android download and exact username lookup correction; record its actual deployment below after promotion.

Both 42-second promotional exports are complete: vertical 1080×1920 and landscape 1920×1080, with original instrumental audio, real platform views and the current domain. Both decode through all 1,260 frames and are available from the [public launch page](https://focused-edu.vercel.app/updates/focused-learning-workspace). Verification and sources are in `marketing/video/VERIFICATION.md`.

Signed Android release [CI run 38750074487](https://github.com/umrzoq019/codex-FocusED/actions/runs/38750074487) succeeded at source `69f268352b5bd744a288fcf4999a2998757da5cf`: JVM tests, release lint, APK/AAB packaging, APK v2 signature, both certificate fingerprints, package/version, SDK targets, launcher, debuggability and permission checks passed. The API 36 tools renamed the minimum-SDK badging field; its parser now verifies that field explicitly with old/new-format and rejection regressions. No signing or permission check was removed.

The APK is 3,772,763 bytes, SHA-256 `1f021912ce867b878c3cbe162a1514e9884e37aeaf0f19bd4f982ce9c1b58cb4`; the AAB is 3,617,481 bytes, SHA-256 `a9b46aa89e987e105875926e4d1dbc76bc033e9e20b3dcdfb13b30e69930403f`. Downloaded GitHub artifact 11980851935 matched its archive digest and both verified package hashes. **No physical-device or emulator smoke test has been performed.** The Android application is a signed online Trusted Web Activity; the macOS `.app` previews do not run on Android. Windows/macOS distribution limitations remain in the earlier audit.

All four tracked disposable example accounts and their native Auth identities have been removed. The after-cleanup audit preserves all six original members, finds zero QA identities/credential files, zero owned records across 43 checked scopes and zero objects across nine storage buckets. Production provider configuration and administrator edits are retained.

The Android download and first Computer Science chapter are live at source `40d4775dff5c7b04f92377cfeae17f003c28fb24`, deployment `dpl_57rXt2tBXGVWs332xsn5yRdci9WQ`. Five final public browser checks passed with no runtime/HTTP errors or business writes. The public APK body matches the verified signature-build file's SHA-256 exactly.

Private published prerelease [delivery-2026-10-15](https://github.com/umrzoq019/codex-FocusED/releases/tag/delivery-2026-10-15), release 413914452, contains ten verified assets: the three desktop previews, signed APK/AAB, both MP4s, the pinned source-40 archive, a delivery manifest and checksums. The earlier private draft remains as historical backup. The repository remains private. Later web changes are pushed to main; this release's source archive remains pinned to its verified historical commit.

One free external marketing submission was completed at Startup Collections; its form confirmed receipt. It is **pending review**, not an accepted public listing. See [the submission receipt](launch/submission-receipt.md). No social account was connected, no social post is claimed, and no paid queue upgrade or advertisement was purchased.
