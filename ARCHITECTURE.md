# FocusED Architecture Map (Upgraded In-Place)

## Runtime & Core Stack (Phase 0)
- **Framework:** Next.js `16.5.2` (App Router, React 19, webpack build)
- **Node:** `>=24.0.0` (`.nvmrc` pinned to `24`) — required for `ts-fsrs` v6
- **Backend / Auth / Realtime:** Supabase (`@supabase/supabase-js` `2.97.0`), RLS enforced inside DB + server handlers (never middleware-only)
- **Math & AI:** KaTeX `0.19.0`, Vercel AI SDK (`ai` v6), Google/OpenAI providers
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
