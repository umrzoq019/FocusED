# Route loading optimization — 5 November 2026

The workspace provider used to load the full course/preparation catalog and a private classroom summary whenever a signed-in person opened any protected route. Notes, tutoring and university browsing waited for those unrelated collections before the shared loading state completed. History routes also loaded all three history tables even when the screen used only one.

The provider now selects collections from the actual route consumers. Course outlines, preparation metadata, classroom summaries and individual history collections load only where they are used. Shared account permissions, enrollment and credit rows remain available. The administrator catalog retains all of its previous collections. No content is removed, query row limit reduced, schema changed or authorization bypassed.

## Controlled request comparison

Measured against source `f2a9c429b93a0010e6ac8a4589d71fa89c09c009` using the compiled native `DataProvider`, a cold mounted student and deterministic read-only transport fixtures. Each fixture has one accessible classroom, so its classroom path produces class, roster and protected summary requests. These are provider request units; Auth initialization and each route's independent requests are outside the count. They are not elapsed-time measurements, field Core Web Vitals or comparisons with other platforms.

| Cold student route | Before | After |
| --- | ---: | ---: |
| Notes | 10 | 3 |
| Tutor | 10 | 3 |
| University | 11 | 4 |
| Course library | 13 | 9 |
| SAT preparation | 12 | 7 |
| Flashcards | 13 | 9 |
| Messages | 13 | 9 |
| Classes | 10 | 6 |
| Dashboard | 13 | 9 |
| Paper creator | 13 | 7 |

The reduction also applies when an explicit refresh or the existing visible-page poll refreshes the same route. A warm route transition can reuse the existing account cache while fetching the new screen's required collections.

## Freshness and verification

Account/permission cache keys, expiry, explicit retry, native RLS, pagination and pending-read deduplication are unchanged. Membership and access-change subscriptions remain active even on routes that do not currently need classroom rows. A roster change therefore invalidates cached class access before returning to the classroom, without downloading the roster into Notes. Actor changes continue to clear private state and isolate subsequent queries.

`node scripts/test-data-performance.mjs` checks exact route requirements, relevant history, membership changes while away from class, course-route transitions, actor isolation, scoped refreshes, retry and optimistic message recovery. `node scripts/test-university-journey.mjs` retains confirmed-save behavior when current route metadata fails or a refresh throws. Native selected-unit tests still check full paging and interrupted-read behavior.

Three read-only anonymous native-RLS probes also confirmed the retained public subject, unit and course metadata query shapes. No account was created and no database writes were made for this work.

## Public browser samples

The portable `scripts/measure-public-performance.mjs` measured the previous production build and the integrated review build on the same localhost origin, using fresh Chromium contexts, desktop/390px mobile viewports and three samples per route. These guest checks do not exercise the signed-in provider reductions above. All 36 before/after samples reported cumulative layout shift of zero.

| Guest mobile route | Before median LCP | Review-build median LCP |
| --- | ---: | ---: |
| Home | 348 ms | 376 ms |
| A-level preparation | 1,724 ms | 1,032 ms |
| Full IELTS Reading introduction | 356 ms | 248 ms |

Supabase/network/cache variance remains part of these samples. Home did not improve in this run, and these observations do not isolate a causal speedup or represent typical mobile-network users. The Reading introduction's added recovery/tools increased compressed script transfer by about 7 KB in this workload. Exact samples, browser version and method are retained in ignored `public-performance-before.json` / `public-performance-after.json`; production release checks are recorded separately.
