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

In progress: integrated build and deployment, APK/AAB generation, rendered promotional video, final browser checks and disposable-account cleanup. Do not describe these as completed until their actual results are recorded here.
