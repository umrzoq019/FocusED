# FocusED — computing, Premium and Telegram release, 20 October 2026

## Delivered source and database

The existing Cambridge 9618 course has been extended in place to **Computer Science 9618 · Cambridge AS & A Level**: 22 ordered units, 35 teaching lessons, 105 answered question-bank records, 93 flashcards and 34 bounded teaching figures. The coverage index maps all 44 numbered sections of the official 2027–2029 syllabus. These are original FocusED resources; publisher papers remain external official links. Python practical verification executes all eleven published code blocks, including a standalone file-based results reporter. This does not claim complete Java or VB.NET translations or publisher accreditation.

The guarded cloud import verified 2,430 original content/account/enrollment rows. All six original users and two enrollments were preserved. Six untouched seed name/scope fields were updated using compare-and-set filters; existing administrator overrides remain protected. Readback found no missing rows or pending seed updates. Original course, subject and first lesson identities were retained.

Premium defaults are 100,000 UZS monthly or 1,000,000 UZS yearly. Administrators can change prices, assessment limits and dated, capped percentage/fixed/free-month promotions. Public USD values are estimates from the dated Central Bank of Uzbekistan rate when available. There is no payment gateway or automatic charge: nonzero purchase requests require administrator verification. Telegram Mini App digital purchases have not been activated; only zero-cost code redemption is offered there, consistent with Telegram's Stars requirement.

Free accounts allow two course enrollments and five successful creator/checker uses each per month. Premium removes the course-count limit and defaults to 30 creator and 50 checker uses per month, with separate existing AI credit limits. Existing administrator/grandfathered exemptions remain. Quotas, promo capacity, membership and saved history are enforced on the server and in native SQL. Existing enrollment is retained when a membership expires. Paid saved tutor conversations support owner-only continuation/deletion; free conversations remain temporary. Admin pricing controls stay locked until actual settings load successfully, with retry after a failed load or refresh.

The new official bot identity is `focused_edu_bot`. The Telegram Mini App opens the same FocusED website features, login and permissions. Telegram launch data is not trusted as authentication and is stripped from login-return URLs. Ordinary public visits do not load the Telegram SDK. Native Back navigation and a narrow Telegram Web frame policy support the Mini App. Bot hosting uses a secret-authenticated Vercel webhook rather than a running desktop process.

Focus navigation separates SAT, IELTS, A level, AP, IGCSE and university preparation. Exam creator/checker links track the query and browser history while retaining drafts. Course flashcards follow enrolled course → ordered topic → deck; personal cards remain separate. The symmetric logo and official channel, bot and LinkedIn links appear in the shared interface. Heavy lesson/math code is deferred until needed on preparation pages.

## Native verification already completed

- All 55 local test command groups passed. The final runtime revision's exact-source GitHub CI also passed syntax, all test groups and the production build. Targeted compiled Premium UI/API checks passed 12/12 and 19/19; grading checks passed 7/7 and Telegram Mini App checks passed 4/4.
- Native SQL allowance/receipt/promo/enrollment/account-lifecycle assertions passed in a rollback transaction.
- Native concurrency checks passed 5/5: eight simultaneous creator attempts yielded five grants; duplicate finish was counted once; cancellation released a reservation; a one-user promo race activated only one membership.
- Concurrency fixtures and their ledgers were cleaned. Full original profiles and administrator pricing/promo configuration remained byte-equivalent.
- Applied migrations: `20261020031913`, `20261020032056`, `20261020032603`. The final migration corrects an ambiguous order-reference expression found by native rejection-path QA.
- Post-migration advisors found no security ERROR or unindexed foreign-key findings. Twelve [RLS-without-policy notices](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy) cover intentionally server-only tables. Existing [leaked-password protection](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection) and [multiple permissive policy](https://supabase.com/docs/guides/database/database-linter?lint=0006_multiple_permissive_policies) warnings remain; no paid plan or broad policy rewrite was introduced.

## Production release and verification

Runtime source is `bcc99f20aab984307440013d47304096b54b0baf`, pushed to the existing repository. [Exact-source CI](https://github.com/umrzoq019/codex-FocusED/actions/runs/39386200763) passed. The optimized local build passed, and Vercel deployment `dpl_9XJfzU76btv7Tvgy7ugidUyfDGRF` reached READY with 307 verified runtime inputs. It was promoted to the existing [public site](https://focused-edu.vercel.app/). Raw production HTML matched that deployment before and after browser checks. Scanning 131 client chunks for five private configured values found no matches; repository candidate scanning also found none.

Read-only local study checks passed 12/12; print isolation passed 1/1. The initial guarded workspace checks passed 13/13 but screenshot review found a floating tutor overlapping mobile flashcard text. That overlay is now excluded from flashcard and assessment workspaces. Final local and production workspace checks both passed 13/13 with zero runtime errors. Fresh 390px screenshots confirmed the full flashcard question remained visible. Production checks also verified all 22 Computer Science unit entries, opened the final practical lesson's reporter code/figure, and checked the public logic-diagram article.

An initial live grading check rejected unsupported evidence, saved no score and charged no grading credits. One strictly validated correction path was added; final live assessment checks passed 8/8, including actual selected-chapter generation, exact mark totals, objective zero-credit checking and provisional rubric/evidence grading. Its native fixture and records were cleaned, and all original profiles were preserved. This is bounded live evidence, not an overall accuracy benchmark.

The promoted deployment passed 54 checks: 13 guarded workspace, 6 guarded manual/objective assessment, 12 read-only study, 11 new public route/security and 12 existing public route/privacy checks. Original profiles and enrollment rows were preserved; native fixtures and ledgers were removed. Final readback found six profiles, zero matching QA profiles, zero fixture Premium orders/memberships and zero saved tutor conversations. Original administrator pricing/promo configuration was preserved by concurrency QA. Local test servers were stopped after verification.

### Telegram activation

The local network began refusing Telegram API connections. The same committed, guarded setup scripts therefore ran from the existing Vercel project with its existing production-only secrets. Setup deployment `dpl_9XEFC7FFNnQHi3Y9UanvKf5k4o1j` reached READY after a strict install-command chain: bot profile/menu apply, exact-live-deployment/readiness/401 preflight, webhook apply/readback and profile/menu readback. Each command must exit successfully for that build to reach READY. The setup deployment was not promoted; public runtime remains `dpl_9XJfzU76btv7Tvgy7ugidUyfDGRF`.

The official [bot](https://t.me/focused_edu_bot) now has the `/telegram` Mini App menu and the secret-protected hosted webhook. An actual signed production group update returned 200 and was ignored without sending a message; unsigned requests returned 401. No synthetic private message was sent to a real person. Native Telegram-client interaction and a real user's first reply were not independently observed. The build-log connector refused retrieval with a scope-related 403 and no CLI was available; configuration success is established by the READY build's guarded command chain and readback checks, rather than retained raw build logs.

### Comparable performance samples

Both runs used fresh Edge contexts, no CPU/network throttling, three samples per public route and viewport, and a two-second post-load LCP observation. Values below are medians from this computer/network; they are not field-user guarantees. The baseline was the previous production deployment `dpl_3U4Fd7HLKAe8efUfimVLzsAy5zRk` and the after run was the promoted deployment above.

| Page | LCP before → after | CLS before → after | TTFB before → after |
| --- | --- | --- | --- |
| Desktop home | 2.488 → 2.392 s | 0 → 0 | 0.684 → 1.446 s |
| Desktop A level preparation | 4.292 → 2.428 s | 0.34 → 0 | 0.615 → 1.081 s |
| Mobile home | 1.840 → 1.812 s | 0.02 → 0.02 | 0.540 → 1.053 s |
| Mobile A level preparation | 4.548 → 2.352 s | 0.77 → 0 | 0.632 → 1.081 s |

Mobile preparation LCP was 48.3% lower, with script payload reduced from 466,702 to 309,358 bytes and observed layout shift eliminated. Desktop preparation scripts fell from 446,559 to 372,749 bytes. Home script payload increased from 301,839 to 331,649 bytes on desktop and 274,544 to 281,820 bytes on mobile. No ordinary page loaded the Telegram SDK in either run.

Response wait increased in the fresh-context run, so this is not a claim that every timing improved or the platform is at a maximum speed. Follow-up reused-connection requests showed the home page served from the Hong Kong edge cache in 170–206 ms after its first connection; the dynamic prep route remained cache MISS at 423–686 ms. Public prep HTML caching and home shared-code reduction remain specific future optimization candidates, requiring careful preservation of query navigation and authenticated state.

## Marketing and service limits

`marketing/launch-2026-10-20.md` contains Uzbek and English drafts with the current Vercel address. The [new release article](https://focused-edu.vercel.app/updates/computer-science-and-telegram) is live and included in the sitemap/update index. No new external social/community post has been published: Telegram account login is unavailable and bot channel posting permission is unconfirmed. Existing directory submissions were not duplicated. No paid ads or services were purchased.

The earlier promotional video uses the 15 October interface and remains at `/updates/focused-learning-workspace`. Provider mapping and limitations are in `docs/api-service-inventory.md`. AI feedback remains provisional; the same configured model's review is not independent human verification. Google/phone activation and automatic contact-email delivery remain deferred.
