# Classroom participation repair — 28 October 2026

Both reported failures had the same dependency: two existing classrooms referenced a private discussion group which no longer existed. Student code joining rolled back with PostgreSQL foreign-key error `23503`; teacher username enrollment explicitly returned `22023` because the optional discussion was unavailable. The issue was reproduced with disposable native Auth accounts and classrooms before changing the routine.

The additive `classroom_membership_optional_community` migration keeps classroom participation independent of that legacy discussion. A private, owner-matched, exclusively linked group still receives the member. A missing, public, differently owned, or shared group receives no membership. The same check protects member removal, leaving and renaming from affecting unrelated groups; existing classroom deletion safeguards remain. The helper lives in the private schema, uses an empty search path and invoker security, and grants no execution to anonymous or authenticated clients. No original class links or account records are rewritten.

The join UI now navigates as soon as its membership transaction finishes, invalidating affected membership caches instead of waiting for a complete workspace reload. It handles native composite responses and older response shapes, rejects invalid destinations, and suppresses a late response after the authenticated account changes. Teacher settings changes invalidate the affected class/community dependencies rather than all cached catalogs.

Verification:

- Native baseline reproduced both reported failures; its fixtures were cleaned and original account/classroom/group snapshots matched.
- The complete SQL parsed and ran inside a rolled-back cloud transaction. Anonymous and authenticated roles could not execute the private helper.
- After the migration was applied, 12 native checks passed across valid, missing, wrong-owner, shared and public discussion links. These cover code joins, repeated joins, exact-username adds, local teacher/student role changes, unrelated discussion isolation, invalid/anonymous/unauthorized requests, and global-role preservation. Fixture cleanup and original-record snapshots passed.
- Focused UI and data checks passed: 15 classroom workspace checks, 9 classroom control checks and 13 cache/performance checks.

`scripts/verify-classroom-membership.mjs --run` repeats the guarded native check; `--cleanup` recovers its exact fixture ledger after an interruption. `FOCUSED_ENV_FILE` can point to a private environment file in another worktree. The verification creates no real student records and prints no credentials. It does not recreate deleted discussions or claim they contain recoverable history.
