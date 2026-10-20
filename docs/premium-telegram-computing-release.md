# FocusED — computing, Premium and Telegram release, 20 October 2026

## Delivered source and database

The existing Cambridge 9618 course has been extended in place to **Computer Science 9618 · Cambridge AS & A Level**: 22 ordered units, 35 teaching lessons, 105 answered question-bank records, 93 flashcards and 34 bounded teaching figures. The coverage index maps all 44 numbered sections of the official 2027–2029 syllabus. These are original FocusED resources; publisher papers remain external official links. Python practical verification executes all eleven published code blocks, including a standalone file-based results reporter. This does not claim complete Java or VB.NET translations or publisher accreditation.

The guarded cloud import verified 2,430 original content/account/enrollment rows. All six original users and two enrollments were preserved. Six untouched seed name/scope fields were updated using compare-and-set filters; existing administrator overrides remain protected. Readback found no missing rows or pending seed updates. Original course, subject and first lesson identities were retained.

Premium defaults are 100,000 UZS monthly or 1,000,000 UZS yearly. Administrators can change prices, assessment limits and dated, capped percentage/fixed/free-month promotions. Public USD values are estimates from the dated Central Bank of Uzbekistan rate when available. There is no payment gateway or automatic charge: nonzero purchase requests require administrator verification. Telegram Mini App digital purchases have not been activated; only zero-cost code redemption is offered there, consistent with Telegram's Stars requirement.

Free accounts allow two course enrollments and five successful creator/checker uses each per month. Premium removes the course-count limit and defaults to 30 creator and 50 checker uses per month, with separate existing AI credit limits. Existing administrator/grandfathered exemptions remain. Quotas, promo capacity, membership and saved history are enforced on the server and in native SQL. Existing enrollment is retained when a membership expires. Paid saved tutor conversations support owner-only continuation/deletion; free conversations remain temporary. Admin pricing controls stay locked until actual settings load successfully, with retry after a failed load or refresh.

The new official bot identity is `focused_edu_bot`. The Telegram Mini App opens the same FocusED website features, login and permissions. Telegram launch data is not trusted as authentication and is stripped from login-return URLs. Ordinary public visits do not load the Telegram SDK. Native Back navigation and a narrow Telegram Web frame policy support the Mini App. Bot hosting uses a secret-authenticated Vercel webhook rather than a running desktop process.

Focus navigation separates SAT, IELTS, A level, AP, IGCSE and university preparation. Exam creator/checker links track the query and browser history while retaining drafts. Course flashcards follow enrolled course → ordered topic → deck; personal cards remain separate. The symmetric logo and official channel, bot and LinkedIn links appear in the shared interface. Heavy lesson/math code is deferred until needed on preparation pages.

## Native verification already completed

- All 55 local test command groups passed. Subsequent targeted Premium compiled UI/API checks passed 12/12 and 13/13; Telegram Mini App checks passed 4/4.
- Native SQL allowance/receipt/promo/enrollment/account-lifecycle assertions passed in a rollback transaction.
- Native concurrency checks passed 5/5: eight simultaneous creator attempts yielded five grants; duplicate finish was counted once; cancellation released a reservation; a one-user promo race activated only one membership.
- Concurrency fixtures and their ledgers were cleaned. Full original profiles and administrator pricing/promo configuration remained byte-equivalent.
- Applied migrations: `20261020031913`, `20261020032056`, `20261020032603`. The final migration corrects an ambiguous order-reference expression found by native rejection-path QA.
- Post-migration advisors found no security ERROR or unindexed foreign-key findings. Twelve [RLS-without-policy notices](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy) cover intentionally server-only tables. Existing [leaked-password protection](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection) and [multiple permissive policy](https://supabase.com/docs/guides/database/database-linter?lint=0006_multiple_permissive_policies) warnings remain; no paid plan or broad policy rewrite was introduced.

## Release gates still to record

Final optimized build, guarded desktop/mobile browser checks, exam print checks, exact-source GitHub CI, staged Vercel deployment, promoted production checks, comparable performance samples and new-bot metadata/webhook activation will be recorded here after they complete. This file does not yet assert a production release.

## Marketing and service limits

`marketing/launch-2026-10-20.md` contains Uzbek and English drafts with the current Vercel address. The public release article is source-ready. No new external social/community post has been published: Telegram account login is unavailable and bot channel posting permission is unconfirmed. Existing directory submissions were not duplicated. No paid ads or services were purchased.

The earlier promotional video uses the 15 October interface and remains at `/updates/focused-learning-workspace`. Provider mapping and limitations are in `docs/api-service-inventory.md`. AI feedback remains provisional; the same configured model's review is not independent human verification. Google/phone activation and automatic contact-email delivery remain deferred.
