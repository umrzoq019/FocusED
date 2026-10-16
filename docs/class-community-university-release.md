# Classroom, messaging and university release — 16 October 2026

This continuation addresses the user's classroom ownership, account-directory privacy, course-deck access, messaging speed/file sharing and university-information requests. The implementation and native database checks below are complete. A fresh production build, signed-in browser verification, release commit and Vercel promotion remain pending; this document does not claim these changes are already live. The last verified production source remains `1124e5b` until the release record is updated.

## Classroom controls

Classroom settings show the actual classroom roster and accept one exact username, without exposing every platform student. The owner can appoint that member as a classroom teacher or student. Co-teachers can manage details, lessons, assessments and students; only the owner or an authorized administrator can appoint/remove teachers or delete the class. A classroom teaching appointment does not change the account's global role or grant access to other classrooms. Student accounts appointed as classroom teachers also receive the correct assessment-assignment controls.

Joining by code gives student membership and does not promote a member to teacher; an existing classroom teacher keeps their assigned role. Students and co-teachers can leave, which removes their classroom/private-group access while retaining submitted work. The owner instead receives a permanent-deletion warning and must type DELETE. The guarded deletion removes the classroom for every member, including its assessments, papers, sessions, private community posts and messages. Browser database roles cannot bypass that workflow with a raw classroom DELETE.

Eight native checks passed against real bearer-authenticated source API handlers and Supabase RLS clients. They cover exact username roles, co-teacher permissions, live lessons and teacher-only rubric access, outsider/student denials, leave/code rejoin, complete classroom-record deletion and the authorized administrator path. All owned fixtures were removed and original profiles/Auth links remained unchanged. Nine classroom regression checks and twenty assessment-workspace checks also pass.

## Direct messages, community and course decks

Starting a direct chat offers one administrator shortcut or an exact-username lookup. Existing conversation participant names remain available; the new-chat interface does not expose the full user directory. Removing a conversation hides it for that account, preserving the other participant's history. Restoring it or receiving a newer message can make it visible again.

Direct messages support private file sharing for the permitted document/image formats, up to 10 MB. Native storage checks verify that the sender can access their upload, the future recipient cannot access it before sharing, the actual recipient can open it after sharing, and an unrelated member cannot open or republish its path. Message editing/deletion stays bound to the author. Direct-message mutations update the affected row immediately, retain recoverable error state and avoid a full workspace reload. The controlled provider test measures one changed-table reread instead of fifteen broad reads; this is a query-count comparison, not a production latency measurement.

Community message editing and removal return the complete canonical saved row, so the client can apply the confirmed result without another full feed load. Independent message/membership/request reads and public-profile projections run concurrently. Overlapping quiet feed loads are coalesced. Six current-source native checks passed: verified author binding, canonical send/edit/remove results, unrelated-member denials, authenticated/public removal filtering and complete cleanup. Source-to-Supabase timings in that single run were 1,246 ms to send, 2,074 ms to edit and 1,967 ms to remove; authenticated feed reads took 2,195–2,626 ms. These include native authorization and remote database requests. They are not deployed-browser timings or a measured before/after speedup.

Shared flashcards are grouped by enrolled course and topic. Personal cards remain private to their owner. Database policies enforce enrollment as well as the interface: unenrolled members and forged card identifiers cannot read unrelated shared decks, and leaving a course revokes reading/rating access. Explicit administrator course-to-subject links support future course changes without guessed name matching.

Sixteen native messaging/course-access checks passed, including attachment participant access, private conversation preferences, message ownership, enrollment revocation and protected card ratings. All three disposable accounts and their owned records/files were cleaned; original profiles remained unchanged.

## University hub

The reviewed cloud catalog now contains 30 institutions across 11 destinations and 102 source records. The guarded importer added 25 institutions and 80 facts while preserving all five original institution rows and 22 original fact rows in full, including administrator edits. Students can search/filter, sort one ranking provider/edition at a time, read institution-specific admissions/cost guidance, compare up to three choices and explicitly save preferences/shortlists. Major exploration explains its selected-interest matches and suggests practical exploration tasks.

This is a researched starting directory, concentrated among well-known research universities. It is not a complete world catalog or a balanced admission shortlist. Ranking entries are dated source records, not a continuously refreshed ranking feed. Missing rates/costs remain visibly unknown; no acceptance chance, scholarship award, currency conversion or tuition-only annual affordability claim is invented. Matching explains preference checks and unresolved requirements rather than certifying eligibility. See [the university directory audit](university-directory-and-matching.md) for sources, rules and the completed cloud import.

## Verification and release record

All 40 local test groups passed in the current full test chain. Native evidence is retained locally in `.codex-temp/classroom-controls-native-results.json` (8 checks), `.codex-temp/messaging-course-native-results.json` (16 checks) and `.codex-temp/community-mutations-native-results.json` (6 checks). The native checks exercise current source with actual Supabase; they do not substitute for a fresh application build or deployed browser verification.

The classroom, enrolled-card/conversation and account-cleanup migrations are applied and saved with their actual cloud versions. Release commit, optimized-build result, university desktop/mobile results, GitHub CI, Vercel deployment and public smoke checks must be recorded here after completion. Preserve every existing user and administrator edit; remove only ledger-owned QA fixtures.
