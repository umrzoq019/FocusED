# Data-loading performance — 15 October 2026

This pass reduces repeated application work without changing curriculum, database schema, authentication, row-level security or existing user records. It does not establish a universal speed rating or a load-test capacity.

## Changes

- Realtime events invalidate their actual table dependencies instead of forcibly downloading every table in the active workspace. Multiple event types in a burst remain combined into one refresh. Group/classroom membership changes also invalidate the data whose visibility depends on that membership.
- Concurrent reads of the same account and query scope share one in-flight request. Data stays in memory inside the mounted provider, with the existing 45-second freshness window. Sign-out, account changes, role changes and administrator-permission changes discard the old scope. A late invalidated or former-account request cannot refill the cache.
- Protected classroom summary responses and individual-class responses have separate cache keys. All requests still use the native authenticated API and its authorization checks. Classroom membership/result changes invalidate the dependent API response.
- Flashcards and the exam creator no longer download the entire practice-question answer bank or preparation-material catalog that those screens do not use. The admin content bank still loads all of its editable records. Topic study continues to request the selected unit directly.
- Explicit Retry and the existing visible-tab polling still force a complete refresh. Failed reads remain visible and retriable; available stale rows retain the previous error-fallback behavior.

## Evidence

`node scripts/test-data-performance.mjs` passes nine checks, including executing the actual `DataProvider` with controlled, read-only Supabase/API boundaries:

| Scenario | Previous broad refresh | Scoped refresh |
| --- | ---: | ---: |
| One message event in the messaging workspace | 15 reads | 1 read |
| A combined message/post event burst | 15 reads | 2 reads |
| A student-paper/result event | 15 reads | 1 protected classroom API read |
| Explicit Retry or visible-tab polling | 15 reads | 15 reads |

Those counts use a fixture with one classroom and short, single-page result sets. Native database pagination can require more requests for larger datasets; the reduction is in unrelated table reads, not a promised percentage improvement in elapsed time.

Regression coverage also verifies separate class-summary/individual-class scopes, membership-dependent invalidation, concurrent request deduplication, expiry, retry after failure, rejection of obsolete cache writes, account changes, and unchanged admin access to the full content bank. No live member records are written by these tests.

A read-only browser baseline against the previous production release used one unthrottled Microsoft Edge context on the local Windows machine. The first homepage recorded 4.04 seconds LCP and approximately 327 KB of script transfer including speculative route prefetching. The same homepage after warming recorded 0.89 seconds LCP and zero script network bytes. Qualification-page LCPs were 2.58 seconds for A levels, 1.39 seconds for IELTS and 1.91 seconds for AP; sign-in recorded 1.10 seconds. These are noisy single-run observations, not Core Web Vitals field measurements or a before/after claim for this change. The diagnostic script clamps Chromium's negative disk-cache body-size reports to zero.

The app already compresses production responses, caches local fonts, splits the optional paper checker and assistant, and fetches original lesson bodies by selected unit. This pass retains ordinary link prefetching because it helps subsequent navigation. AI-provider latency, network geography, cold server starts, realistic multi-user capacity and real-device Android performance require separate measurement.

## Practice input responsiveness — 28 October 2026

The practice workspace now memoizes its question-bank revision for the question-array snapshot received from the selected unit. Typing, revealing a solution, self-reviewing and moving between questions reuse that revision instead of serializing and hashing every prompt and answer again. Fresh unit data still recomputes the revision; changes to question IDs, order, prompts or answers invalidate obsolete saved drafts and review flags. Account-scoped draft storage and its size limits are unchanged.

The controlled practice test performs 25 individual answer edits plus reveal, review and queue/navigation actions with one bank-revision computation. A fresh array causes a second computation, and changed administrator content causes a third and clears the obsolete draft. This measures avoided work rather than an elapsed-time speed claim. Related practice, selected-unit loading, route restoration and study-material tests cover the modified import boundary and existing account isolation.
