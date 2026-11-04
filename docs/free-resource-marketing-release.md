# Free resources, public preparation caching and distribution

20 October 2026. Live at https://focused-edu.vercel.app/. Final runtime source `6d6a68565f229c74e9476d3a6d080d320fc3697e`, production deployment `dpl_5KNnLhqUc5YsUT56A2h8prPqFh5n`. The initial resource/caching release used source `4390d1ce6b2d4a98f2dbdf8b85d4810457abac46`, deployment `dpl_CJwkGJp1FMoLEQR3pdidi9hbwm41`; the final follow-up changes only the critical font preload and native-selector font. No domain was purchased or changed.

## Scope

Two original public resources support useful free discovery: an IELTS Writing Task 2 guide with a worked plan, a 300-word unscored example and revision checks; and an AS/A level Computer Science binary worksheet with two examples, twelve questions, 24 marks and worked answers. Both retain official reference links and explicitly distinguish original practice from official examination material. The resource index, public navigation, canonical metadata, sitemap and social preview expose the actual materials without requiring an account. Print layouts hide application controls and retain teaching, attribution and the worksheet answer key. No learning record or private document becomes public.

Known preparation routes now generate their public shell statically. Query-dependent observation has its own small Suspense boundary, so headings/catalog structure do not wait for it. Deep links, query history, account changes, unlisted-route rendering and native access rules remain covered by tests. A real guest check caught a fast-catalog/initial-query race; subject selection now waits until its initial destination is applied, with a targeted regression test. The global decorative loading skeleton was removed after a real JavaScript-disabled check found that it left the resource body hidden behind a streamed placeholder. Individual data/authentication loading and error states remain.

This release does not add certificate subjects or syllabus units, import university rows, change authentication providers or activate paid billing. The larger SAT, IELTS and university targets remain outstanding; the exact inventory and acceptance criteria are in [qualification expansion](qualification-expansion.md).

## Verification and distribution

The 57-group local test chain passed. The initial resource source passed [GitHub CI 39447777159](https://github.com/umrzoq019/codex-FocusED/actions/runs/39447777159), including syntax, the full test chain and optimized build; its local optimized build also passed with 80 static pages and nine generated preparation paths. The final font follow-up passed the full [exact-source CI 39453082715](https://github.com/umrzoq019/codex-FocusED/actions/runs/39453082715) and Vercel production build. Its duplicate local build was cancelled to reduce host memory pressure; the successful remote builds verify the final source. The preparation route suite includes twelve tests, with the early-click regression guard. App syntax covers 222 JavaScript modules and 37 stylesheets. The resource-release client scan checks 134 assets against five configured private values and finds no matches; the repository scan checks 547 files with no credential candidates. The font follow-up introduces no private configuration or client logic.

Resource browser checks pass 9/9 locally and 9/9 on the initial resource deployment: three resources remain readable without JavaScript, each fits desktop/390px screens, answers disclose correctly, dark-mode print CSS hides controls and retains content/answer keys, and sitemap/social preview resolve. Read-only study checks pass 12/12 locally and 12/12 on that deployment, including real native lessons/questions, retained notes, review queues, subject-scoped switching and mobile navigation. Signed-in/native checks pass 13/13 locally and 13/13 on that deployment, covering enrolled cards, qualification navigation, mobile keyboard behavior, assessment tab/history and the final 9618 lesson. Both fixtures are cleaned; original profiles/enrollments remain unchanged and runtime errors are zero. Final native readback reports six profiles, zero QA profiles and the original two enrollments. Final-font resource checks are recorded below; no additional account fixture is needed for its two-line delivery/style change.

The [public GitHub educational resource collection](https://github.com/umrzoq019/focused-study-resources) is published separately from the private platform repository, at commit `f102231d50f8d1652df2f5de04826299e1277fc5`. Its seven explicit educational/documentation/self-check files total 45,690 bytes. Publication checked ownership, exact manifest/blob hashes, public unauthenticated repository access and unchanged private source-repository visibility. The export's six standalone binary checks also pass without installing dependencies. Topic metadata and links point to the actual free materials. Prepared social copy remains unposted; no social audience/reach, search indexing, signup or revenue is claimed.

Marketing access remains constrained: Metricool has no linked social accounts and the checked LinkedIn page session requires sign-in. Windows Computer Use stopped Yandex access because URL policy enforcement is unsupported for that browser; no password was entered or browser credential/cookie store read. No native input followed that stop. No paid service, restriction bypass, mass contact broadcast or duplicate directory submission was attempted.

## Completion record

- Runtime source, CI and public resource/study verification: complete as recorded above.
- Actual public GitHub publication: complete as recorded above.
- Production signed-in fixture cleanup/original account preservation: complete. No active fixture ledger or test account remains.
- Public cache probe: before, A-level HTML returned MISS three times with private/no-store response headers; after, its first request returned PRERENDER and the next two returned HIT with public revalidation headers. Sequential warm response-header samples were 406/330 ms before and 389/265 ms after, from the same `arn1` region. Connection/network noise and the tiny sample prevent a general speed guarantee.

## Rendering measurements and unresolved speed work

Twelve fresh Edge contexts sampled the promoted deployment: three samples for each route/viewport, with no CPU/network throttling and LCP observed until two seconds after load. No ordinary page loaded the Telegram SDK. These are local observations, not field-user results or a controlled simultaneous comparison; the earlier baseline is from 07:36 UTC and the final run from 15:34 UTC.

| Viewport / route | Previous median TTFB / LCP | Final median TTFB / LCP | Previous / final transferred JS bytes | Previous / final requests |
| --- | --- | --- | ---: | ---: |
| Desktop home | 1,446 / 2,392 ms | 1,959 / 8,444 ms | 331,649 / 256,672 | 52 / 28 |
| Desktop A level | 1,081 / 2,428 ms | 1,344 / 3,848 ms | 372,749 / 280,879 | 61 / 30 |
| Mobile home | 1,053 / 1,812 ms | 1,920 / 5,024 ms | 281,820 / 256,672 | 39 / 31 |
| Mobile A level | 1,081 / 2,352 ms | 1,247 / 3,160 ms | 309,358 / 280,879 | 38 / 26 |

Transferred JavaScript and request counts decreased, and public preparation caching works, but this run **does not demonstrate an overall rendering speed improvement**. Do not advertise one. The host had only 147,868 KiB free out of 3,827,616 KiB physical memory during diagnosis. Separate follow-up samples returned 5,772 ms home LCP and 2,244 ms A-level LCP, with home chunk/font requests taking several seconds. The variation and memory/network conditions do not establish a single code-level cause for the regression. An independent anonymous PageSpeed API check returned HTTP 429 / RESOURCE_EXHAUSTED; no key, payment or attempt to bypass the limit was used.

Next performance work should establish a controlled baseline and inspect critical font discovery/shared client code against the observed render delays. Keep the verified account/query isolation and printable server-rendered resources. The saved reports distinguish cache/payload gains from the unresolved end-user rendering result.

## Final font delivery and university staging

The final runtime preloads the existing Latin reading font and renders native language/theme selectors with system fonts. Five production checks pass: four fresh desktop/mobile home/A-level contexts load the Latin subset once via preload, avoid an unnecessary Cyrillic font request in English, have no horizontal overflow or runtime errors, and a Russian context still loads its required Cyrillic subset and selects Russian correctly. All nine resource checks also pass on the exact final deployment, including JavaScript-disabled reading, mobile, answers, print, sitemap and preview. Single-sample LCPs are 9,344/2,576 ms desktop home/A-level and 2,152/3,356 ms mobile home/A-level. These variable samples establish delivery behavior, not a general speed claim. The final repository scan covers 549 files with zero credential candidates.

The separate [university staging audit](university-staging.md) records 1,901 U.S. institution candidates from 6,429 source rows, with 80 preserved raw fields, zero duplicate/invalid UNITIDs, seven offline checks and exact cached reproduction. One public archive download was made; no Hub row or administrator edit changed. Exact metric observation periods remain unresolved because the linked dictionary is stale. The live Hub still has 30 institutions/102 source facts; the requested 500-plus comprehensive live profiles, SAT question bank and IELTS mock targets remain unfinished.
