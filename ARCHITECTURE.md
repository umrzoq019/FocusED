# FocusED Architecture Map (Upgraded In-Place)

## Runtime & Core Stack (Phase 0)
- **Framework:** Next.js `16.5.3` (App Router, React 19, webpack build)
- **Node:** `>=24.0.0` (`.nvmrc` pinned to `24`) — required for `ts-fsrs` v6
- **Backend / Auth / Realtime:** Supabase (`@supabase/supabase-js` `2.121.0`), RLS enforced inside DB + server handlers (never middleware-only)
- **Math & AI:** KaTeX `0.19.2`, Vercel AI SDK (`ai` v6), Google/OpenAI providers
- **New Core Libraries (Phase 0):** `ts-fsrs` (v6 FSRS-7), `pdf-lib` + `@pdf-lib/fontkit` (client-side PDF splicing), `idb` (local BYO-PDF IndexedDB vault), `zod` (runtime validation)
- **Health Endpoint:** `GET` / `HEAD` `/api/health` (explicitly allowlisted in `scripts/test-api-access-and-cors.mjs`)

## Non-Negotiable Constraints
- Zero copyrighted third-party PDF scraping, hosting, or redistribution.
- Original content labeled `Original FocusED Content`.
- Free-tier first: Vercel Hobby, Supabase Free, Cloudflare R2 free tier (for offline packs), Jitsi Meet for optional study-room video.
- Shared Supabase project isolation: Split by FocusED objects strictly use `split_*` prefixes.

## Existing Routes → 5-Phase Roadmap
- **Phase 1 (BeforeExams Ergonomics Parity):** `question-bank`, `mock-exams`, `mistake-log`, `notes`, `resources`, `national-library`, `study-archive`, global `Cmd+K` search, Guest-first MCQ runner + Error Taxonomy, Question of the Day.
- **Phase 2 (Client-Side PDF & Offline Tools):** Worksheet Maker (`pdf-lib` QMS/QQ/MS), BYO-PDF Local Vault (`idb`), R2-compatible Offline Pack downloader (SHA-256 + PWA), Topic Trends, Exam Guide, Grade Calculator.
- **Phase 3 (Adaptive Learning & AI):** `flashcards` (`ts-fsrs` v6 upgrade), `assistant` (rubric-based AI mark-scheme checker with rate limits + BYOK + provisional label), `study-plans` (diagnostic → adaptive plan), Bilingual STEM Glossary & Uzbek script converter hook.
- **Phase 4 (B2B Classrooms & Assessment):** `classes`, `classroom`, `exam-creator`, `admin`, `parent`, PDF reports, bulk MCQ entry, configurable entitlements.
- **Phase 5 (Ecosystem, Telegram & QA):** `university`, `telegram`, Playwright E2E, security audit, deployment docs.

## Free-Tier Quotas, Auto-Pause & Upgrade Path
- **Supabase Free (`500 MB` Postgres, `50,000` MAU Auth, `5 GB/mo` egress, `1 GB` file storage):** Free projects auto-pause after 7 days idle. Production stays active via scheduled `vercel.json` `telegram-daily` runs (`Asia/Tashkent`); dev/staging Free projects must be resumed manually if idle. Upgrade to **Supabase Pro (`$25/mo`)** when traffic, egress, or always-on SLA exceeds Free limits.
- **Health endpoint (`/api/health`):** Deliberately stateless (`GET`/`HEAD`, no Postgres query) so uptime monitors do not consume DB connections.
- **Cloudflare R2 (`10 GB-month`, `$0` egress):** Host versioned JSON offline subject packs in R2 (never in Supabase Storage). `/public/mock-packs/` provides the zero-credential local dev fallback.
- **CI / local production builds:** `app/lib/supabase.js` fails fast when Supabase env vars are missing; pass `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or the placeholders in `.github/workflows/verify.yml`) during static builds.
