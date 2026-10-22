# Qualification environments and invitation privacy — 22 October 2026

Release candidate; actual source/deployment and final native verification are recorded below after promotion.

The existing website/repository are the only release targets. No paid provider, domain purchase, payment processor or marketing account change is included. Existing Reels are retained.

## Delivered code and publication scope

- Shared account-scoped focus controls sidebar, course catalogs and flashcard decks. SAT, IELTS, AP, A level and IGCSE use native course mappings. Classroom/university workspaces do not show course catalogs. Deliberate All learning remains available.
- Learner flashcards require actual enrollment, including administrator learner views. Unenrolled topic readers skip private flashcard requests. Native administrator CMS access is retained.
- One public community, additional invitation-only groups, member-only discovery/history and manager-only invitation access/rotation. Existing names, members and messages remain; old public groups become private. Migration `20261021235416` is applied and the exact SQL is saved locally. Source privacy checks pass; native verification follows release.
- 49 original SAT questions: 27 Reading/Writing and 22 Math across the existing eight domains. Native narrow bank loading respects CMS edits. Timed 32/35-minute modules, continuous wall-clock deadlines, numeric/choice responses, highlighting, review flags, tables and raw answer/domain review. Signed-in attempts resume on the same browser; guests retain attempts between section switches in the mounted session. Hiding the panel retains the timer. The official external Desmos SAT calculator link is included; no unlicensed embedded API or scaled/adaptive SAT scoring is claimed.
- Two IELTS Task 1 workshops with native grouped-bar/line graphics, exact-value tables, 179/162-word models, six answered question sets and criterion-based Band 5–8 distinctions. These are original unscored teaching examples.
- Three original Listening MP3s (95.97, 99.99, 125.40 seconds), 18 objective questions, completion/map/MCQ formats, transcripts, answer evidence, study replay or once-only practice with two-minute review. Expired/paused/interrupted/stale callbacks cannot accept late answers. Account changes stop the previous actor's audio/answers. These are short drills, not full 40-question mocks or IELTS band estimates.

Details: [SAT](sat-module-practice.md), [IELTS](ielts-practice-environments.md), [category/community access](workspace-access-2026-10-22.md), [complete API/service inventory](api-service-inventory.md).

## Verification

The complete local `npm test` chain passes, including the newly registered SAT/IELTS groups. Focus/navigation 10, community handler 24, unit loading 11, messaging/cards 7 and data performance 13 checks pass. SAT focused tests pass 11/11; IELTS Listening passes 6/6, visuals 3/3 and existing diagrams 4/4. All three MP3s fully decode; exact audio/transcript hashes and license provenance ship with the assets.

Premium reservation/redemption concurrency passes five checks with disposable data-only fixtures and zero provider/Auth creation calls. The strict final full-profile digest detected concurrent changes to `streak` and `last_login_date` on two original profiles. Read-only reconciliation verified all seven original identities/access/other fields were preserved, no unrelated profile was added or removed, and all fixture profiles, usage, orders, memberships, redemptions and the temporary promo were removed. No original row was restored or overwritten. The completed ledger/evidence remains ignored; no active cleanup ledger remains.

Local build, exact-source GitHub CI, content import/readback, browser playback, native invitation/RLS and production checks are pending below. Evidence is kept under ignored `.codex-temp`; no credentials or private QA records are committed.
