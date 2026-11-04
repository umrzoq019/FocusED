# Data-loading performance — 17 October 2026

This pass reduces repeated application work without changing curriculum, database schema, authentication, row-level security or existing user records. It does not establish a universal speed rating or a load-test capacity.

## Changes

- Realtime events invalidate their actual table dependencies instead of forcibly downloading every table in the active workspace. Multiple event types in a burst remain combined into one refresh. Group/classroom membership changes also invalidate the data whose visibility depends on that membership.
- Concurrent reads of the same account and query scope share one in-flight request. Data stays in memory inside the mounted provider, with the existing 45-second freshness window. Sign-out, account changes, role changes and administrator-permission changes discard the old scope, including previously loaded administrator answer banks and course content. A late invalidated or former-account request cannot refill the cache.
- Protected classroom summary responses and individual-class responses have separate cache keys. All requests still use the native authenticated API and its authorization checks. Classroom membership/result changes invalidate the dependent API response.
- Flashcards and the exam creator no longer download the entire practice-question answer bank or preparation-material catalog that those screens do not use. The admin content bank still loads all of its editable records. Topic study continues to request the selected unit directly.
- Messages load independently of group lists and discussion posts. Messaging no longer downloads university posts/comments; classrooms and university discovery no longer download unrelated community tables. The previous discussion feed still loads its groups and posts, and the administrator workspace retains its community management data.
- Discussion comments are filtered to the 100 posts displayed in the feed. Comments for those posts still paginate in 500-row batches, so active discussions are complete. An empty feed skips the comment query. Comment and membership assembly use indexed maps rather than repeatedly scanning all rows for each post/group.
- Explicit Retry and the existing visible-tab polling still force a complete refresh of the active route. Ordinary network failures remain visible and retriable, with stale rows available for continuity. Membership/enrollment changes discard affected stale cache entries; HTTP 401/403 and PostgreSQL permission-denied responses cannot restore stale private rows.
- Public `/learn` pages make no provider database reads for guests. Signed-in readers request only the sidebar permissions used by the workspace shell.

## Evidence

`node scripts/test-data-performance.mjs` passes 20 checks, including executing the actual `DataProvider` with controlled, read-only Supabase/API boundaries. Cold-load counts were measured against the previous checked-in provider and the updated provider with the same fixture:

| Cold route load | Previous provider | Updated provider |
| --- | ---: | ---: |
| Messages | 15 reads | 13 reads |
| Class list | 15 reads | 10 reads |
| Selected classroom | 15 reads | 10 reads |
| University discovery | 17 reads | 12 reads |

On the messaging route, a single message event or combined message/post event burst performs one message read. A student-paper/result event performs one protected classroom API read. Explicit Retry or visible-tab polling performs all 13 active-route reads. Existing targeted invalidation continues to avoid unrelated reads.

A fixture containing 120 posts and 1,200 comments returns the displayed 100 posts and their 1,000 comments. The comment request includes those post IDs and returns two full pages plus a final empty page. Previously the same fixture transferred all 1,200 comments. A controlled pending group request confirms that messages render before the group request completes; no elapsed-time speedup is inferred from that test.

Those counts use a fixture with one classroom and short, single-page result sets. Native database pagination can require more requests for larger datasets; the reduction is in unrelated table reads, not a promised percentage improvement in elapsed time.

Regression coverage also verifies separate class-summary/individual-class scopes, membership-dependent invalidation, concurrent request deduplication, expiry, retry after failure, rejection of obsolete cache writes, account/role changes, authorization failures, comment-scope changes, public lesson reads, and unchanged admin access to the full content bank. The separate `node scripts/test-university-journey.mjs` suite passes 22 checks covering account transitions, course mutations and shared-page loading. No live member records are written by these tests.

## Read-only database audit

The connected production project was inspected on 16 October 2026 using table statistics, column metadata, and Supabase performance/security advisors. No schema changes, migrations, user-record writes, or project settings were applied.

The largest live-row estimates were 1,009 preparation questions, 525 flashcards, 237 units, 234 materials and 180 course lectures. These are PostgreSQL statistics estimates, not an exact content inventory. Current table sizes and advisor output do not justify adding indexes without query-plan and workload evidence.

- The performance advisor reported 24 instances of [multiple permissive policies](https://supabase.com/docs/guides/database/database-linter?lint=0006_multiple_permissive_policies). Policy consolidation needs separate authorization-equivalence testing; this application pass leaves policies intact.
- It also reported 13 [unused-index information notices](https://supabase.com/docs/guides/database/database-linter?lint=0005_unused_index). Low traffic or recent index creation can explain these, so none were removed.
- The security advisor reported [leaked-password protection disabled](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection) and five [RLS-enabled tables without policies](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy). The latter denies direct client access and can be intentional for server-only tables; granting client access is not a performance fix. These findings are recorded for follow-up without changing access rules.

## Earlier browser baseline and limits

A read-only browser baseline against the previous production release used one unthrottled Microsoft Edge context on the local Windows machine. The first homepage recorded 4.04 seconds LCP and approximately 327 KB of script transfer including speculative route prefetching. The same homepage after warming recorded 0.89 seconds LCP and zero script network bytes. Qualification-page LCPs were 2.58 seconds for A levels, 1.39 seconds for IELTS and 1.91 seconds for AP; sign-in recorded 1.10 seconds. These are noisy single-run observations, not Core Web Vitals field measurements or a before/after claim for this change. The diagnostic script clamps Chromium's negative disk-cache body-size reports to zero.

The app already compresses production responses, caches local fonts, splits the optional paper checker and assistant, and fetches original lesson bodies by selected unit. This pass retains ordinary link prefetching because it helps subsequent navigation. AI-provider latency, network geography, cold server starts, realistic multi-user capacity and real-device Android performance require separate measurement.

## Practice input responsiveness — 28 October 2026

The practice workspace now memoizes its question-bank revision for the question-array snapshot received from the selected unit. Typing, revealing a solution, self-reviewing and moving between questions reuse that revision instead of serializing and hashing every prompt and answer again. Fresh unit data still recomputes the revision; changes to question IDs, order, prompts or answers invalidate obsolete saved drafts and review flags. Account-scoped draft storage and its size limits are unchanged.

The controlled practice test performs 25 individual answer edits plus reveal, review and queue/navigation actions with one bank-revision computation. A fresh array causes a second computation, and changed administrator content causes a third and clears the obsolete draft. This measures avoided work rather than an elapsed-time speed claim. Related practice, selected-unit loading, route restoration and study-material tests cover the modified import boundary and existing account isolation.
