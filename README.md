# FocusED

FocusED brings university preparation, international qualification preparation, structured courses, online classrooms, practice-paper generation and grading into one educational workspace.

New to FocusED? The [user guide](docs/user-guide.md) explains the sidebar, each role's workflow and the platform's limits in plain language.

The application includes a shared workspace, learner/teacher/parent dashboards, local fonts, five-language navigation, approved public groups and notices, profile tags, private admissions records, sourced university facts and a contact inbox. The lesson reader separates teaching, worked examples and recall practice, with mathematical typesetting. Dated coverage and remaining content targets are recorded in the [development priorities](docs/development-priorities.md), [content provenance](docs/focused-depth-content.md) and [published unit/topic map](docs/international-curriculum.md); an available outline is not a claim that a complete official mock library exists.

The live University Hub now includes 1,960 institution/campus profiles, with 102 QS-ranked universities and 15 separately sourced THE 2027 ranks. The [paginated catalog](docs/university-current-data.md) and [refreshed logo](docs/brand-refresh.md) are published at the existing website address. Source release dates and measurement periods remain distinct. Google/phone activation and automatic contact-email delivery remain deferred.

See the [project folder map and verification guide](docs/project-map.md) for source locations, release tools and generated files.

## Run locally

Use Node.js 20.9 or newer. Install the locked dependencies with `npm ci`, configure `.env.local`, then open `Start-Platform.bat` or run `npm run dev`. The development server uses webpack to avoid expensive Turbopack disk-cache writes on this workspace's drive.

If npm is unavailable but dependencies are already installed:

`node node_modules/next/dist/bin/next dev --webpack --hostname 127.0.0.1`

For production use `npm run build`, then `npm start`. A development server's first-route compilation time does not represent production performance.

## Configuration

Browser configuration is limited to `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Server routes also require `SUPABASE_SERVICE_ROLE_KEY`; keep it out of browser code and source control. The connected project is `ibizdudgcrimzqmhzpui`.

AI uses protected administrator configuration, with environment fallbacks `GOOGLE_GENERATIVE_AI_API_KEY` and optionally `OPENAI_API_KEY`. Administrators can discover supported models, validate configuration and test the connection without reading stored credentials. Provider availability depends on the configured account. `ENCRYPTION_KEY` is only used by the legacy account migration script. Telegram integrations additionally need `TELEGRAM_BOT_TOKEN`.

### Daily Telegram quizzes

Private Vercel Schedules run daily around 13:00 for SAT Math and 18:00 for SAT Reading and Writing (Tashkent time). Vercel can invoke the function without a shared HTTP secret, and the handler publishes only in production. `TELEGRAM_BOT_TOKEN` must belong to [@focused_edu_bot](https://t.me/focused_edu_bot). Give that bot **Post Messages** permission as an administrator of [@focused019](https://t.me/focused019). Each anonymous quiz uses a generated image that always contains the full question or passage and every lettered option, plus a FocusED practice link. Poll choices show the full option text when every option is short (up to 40 characters); otherwise the poll choices are only A, B, C, D. Math and Reading and Writing each walk a deterministic shuffled cycle through their full eligible FocusED SAT bank (currently 109 and 137 questions), so no question repeats within a cycle.

Use **Admin → Settings & Access → Daily Telegram quizzes** to preview or publish each quiz and see its Telegram link. Manual and scheduled publishing share a delivery record per quiz. If Telegram's response is uncertain, check the channel before clearing the corresponding record in `system_settings`. Math uses `api_telegram_daily_YYYY-MM-DD` and Reading and Writing uses `api_telegram_daily_YYYY-MM-DD_rw`.

### Split SAT Math bank

Split imports FocusED SAT Math modules 2–11 into its own Supabase bank and offline fallback. FocusED is the source of truth: `scripts/build-split-sat-math.mjs` generates Split's `supabase/split_focused_sat_math_import.sql` and the `fed-*` entries of Split's `public/data/focused_sat_math_bank.json`. The explicit Split subtopic labels live in `content/sat-math-split-skills.mjs`.

```bash
node scripts/build-split-sat-math.mjs                      # preview rows and subtopic counts
node scripts/build-split-sat-math.mjs --apply              # write ../split artifacts
node scripts/build-split-sat-math.mjs --check              # fail if committed Split files are stale
node scripts/build-split-sat-math.mjs --live               # fail on drift in live Split Supabase rows
```

`--live` needs `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (the public browser key only). It also fails if a legacy duplicate row is active again or two active rows share a stem. The Verify FocusED workflow checks the committed Split artifacts. See [Split SAT Math bank sync](docs/split-sat-math-sync.md) for the update procedure.

Configure Supabase Auth's site URL and allowed password-reset redirect URLs for the actual deployment, including `/reset-password`. Account recovery and administrator access tools must preserve member profiles and educational records. Password-reset email depends on the project's configured mail delivery; do not promise delivery before it is verified.

## Administration and learning

The admin panel manages accounts, role permissions, courses and their lesson hierarchy, preparation subjects/units/resources/questions/flashcards, universities, classrooms, assessments, saved papers, community posts, family access, announcements, enrollment limits, subscription prices/contact links, promos and AI settings. Records are checked against the actual database shape; imports are reviewed before writing.

Authorized administrators can disable and restore account access while preserving the member's educational records. The member directory includes disabled accounts and their status. Access changes update both the platform profile and native Auth ban; partial failures are reported. Administrators cannot disable, demote or restrict themselves, and restricted administrators cannot change administrator accounts or promote members to administrator.

Students have a learning dashboard, searchable courses with persistent lesson progress, a cloud preparation library, classroom assessments, private notes and file sharing, community discussions and university planning. Parent access is requested in the parent portal and approved or revoked by the student from their profile. It exposes course progress and released classroom results.

Classroom teachers and authorized administrators can create, edit, cancel and delete scheduled sessions with external meeting links. Enrolled learners can view the schedule, join available sessions and review session history. The platform controls classroom access to these records; the meeting provider handles conferencing and its own admission controls.

Exact multiple-choice answers can be marked without an AI request. Subjective AI grading is provisional, uses the stored rubric and submitted work, and respects teacher-controlled result release. A failed provider response never creates a guessed score.

## Database history

Canonical exported database history is in `supabase/migrations`; see its README, then `supabase/final_cloud_routines.sql` for the routines and grants that include later repairs. These are records of changes to an existing base schema, **not a standalone empty-project bootstrap**. They do not export member data, Auth accounts, stored files or credentials. Do not rerun older permissive setup scripts over the secured live project.

`node scripts/seed-curriculum.mjs` previews the source-backed Physics/Chemistry curriculum import. `--apply` writes it with deterministic IDs and preserves existing records; it is not run on client startup. Other qualification catalogs remain editable, and their material coverage varies.

`node scripts/seed-local-prep.mjs` validates and previews the original DTM/BMB and Presidential starter library offline: 104 records comprising 4 subjects, 10 units, 20 resources, 40 worked questions and 30 flashcards. `--check-cloud` checks the stable IDs without writes; `--apply` inserts only missing rows and preserves administrator edits. The original exercises include official context links and explicit starter labels. They are not official past-paper copies or a complete curriculum.

## Verification

Run `npm run check` and `npm test`; the current commands are defined in `package.json`. They cover CMS/import rules, account controls, community, admissions, classrooms, navigation, study resources, preparation routes, assessments and shared branding. `npm run test:print` is a separate real-browser regression and requires Playwright plus an installed browser; it verifies printed paper visibility and student/answer-key separation. Use the dated delivery audits and exact-commit GitHub Actions results for verification evidence rather than historical script counts.

The current study browser pass completed 12 checks with zero runtime or HTTP errors. [The release audit](docs/study-and-assessment-release.md) records the actual build, assessment checks, GitHub/Vercel publication and disposable-account cleanup status. Earlier platform and usability evidence remains in [the platform audit](docs/platform-audit.md) and [the usability delivery](docs/usability-refinement.md).

`scripts/verify-*.mjs` use disposable QA accounts and require their ignored credential file; they are not production user scripts. Cleanup verifies QA ownership before removing fixtures and accounts. Credentials and diagnostic captures remain under ignored `.codex-temp`; original file backups are under ignored `.codex-backup`.

## Current boundaries

Online classrooms currently provide membership, messaging, assignments, assessments and scheduled external meeting links. The platform does not host live video; conferencing runs through the selected external provider. Native conferencing, payment checkout and issuing externally accredited certificates need their respective service integrations. PDF/image inputs are supported by the configured model, but real scanned-paper recognition accuracy still needs a representative teacher-reviewed sample set. Subscription and enrollment access are administered through the platform; the UI does not promise purchases that it cannot process.

The international-content command is `node scripts/seed-international-prep.mjs --all` for offline validation/preview; append `--check-cloud` for read-only verification or `--apply` for missing-row publication that preserves administrator edits. The additional depth import is `node scripts/seed-focused-depth.mjs`, with the same explicit `--check-cloud`/`--apply` distinction. Imports never run automatically at application startup. Do not run the old destructive university seeding SQL.

## Source-available for review and feedback; all rights reserved.
