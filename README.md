<div align="center">

<img src="public/favicon.svg" alt="FocusED logo" width="64" height="64" />

# FocusED

**Study with a clear next step.**

An all-in-one exam preparation, teaching, assessment and university planning workspace built for learners, teachers, parents and learning centres — paired with **Split**, a free no-login SAT Math speed-drill companion.

[![Live Platform](https://img.shields.io/badge/Web-focused--edu.vercel.app-2b36d1?style=flat-square)](https://focused-edu.vercel.app)
[![Split Companion](https://img.shields.io/badge/Split-split--focused.vercel.app-0b7a52?style=flat-square)](https://split-focused.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16.5.3-121640?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![Node](https://img.shields.io/badge/Node-%3E%3D24.0.0-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20RLS-3ecf8e?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com/)
[![Telegram Channel](https://img.shields.io/badge/Telegram-%40focused019-26A5E4?style=flat-square&logo=telegram&logoColor=white)](https://t.me/focused019)
[![Instagram](https://img.shields.io/badge/Instagram-%40focused.019-E4405F?style=flat-square&logo=instagram&logoColor=white)](https://www.instagram.com/focused.019/)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-focused19-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/company/focused19)

[Launch FocusED](https://focused-edu.vercel.app) · [Try Split Speed Drills](https://split-focused.vercel.app) · [Watch Platform Tour (10:38)](https://focused-edu.vercel.app/watch) · [Pricing](https://focused-edu.vercel.app/pricing) · [Install App & APK](https://focused-edu.vercel.app/install) · [Telegram Bot](https://t.me/focused_edu_bot)

</div>

---

<p align="center">
  <img src="marketing/assets/2026-12-31/split-focused-update-wide.png" alt="Split by FocusED links every weak SAT Math subtopic straight to a targeted FocusED practice drill" width="100%" />
</p>

## Why FocusED?

Most students preparing for high-stakes exams bounce between five tabs: a practice site, a revision notes wiki, a past-paper archive, a generic AI chat and a school portal. **FocusED puts the whole study loop in one workspace** so every wrong answer points straight to the next concept, worked example, drill or flashcard review.

| What learners & teachers need | Fragmented setup | In FocusED |
| :--- | :--- | :--- |
| **Speed & exam-day pacing** | Separate timer & drill tools | **[Split by FocusED](https://split-focused.vercel.app)** + playable **5-question homepage sprint** with per-question split times and one-tap share |
| **Structured exam preparation** | Scattered PDFs & static blogs | **Knowledge Atlas** (`/learn`), **146 content modules**, original practice for Cambridge AS/A Level, Digital SAT, IELTS, AP, IGCSE, IB & Uzbekistan exams |
| **Spaced repetition & mistakes** | Forgotten spreadsheets | **`ts-fsrs` v6** flashcards, dedicated **Mistake Log**, weak-topic deep links and daily **Today** study plans |
| **Assessment & marking** | Word docs & manual rubrics | **Exam Creator**, **Worksheet Maker** (client-side `pdf-lib`), objective auto-marking & provisional rubric-based AI checking |
| **Classrooms & families** | Chat groups with no tracking | Online classrooms, assignments, scheduled external sessions, cohort summaries & student-approved **Parent Portal** |
| **University planning** | Outdated spreadsheets | **1,960** sourced institution/campus profiles, admissions roadmap, document organizer & private applicant records |
| **Mobile & offline resilience** | Browser-only tabs | Installable **PWA**, **Android APK v1.1.0**, **Telegram Mini App**, IndexedDB **BYO-PDF vault** & downloadable offline packs |

> **Trademark & originality notice:** FocusED and Split are independent student-built tools and are **not affiliated with or endorsed by** College Board, Cambridge Assessment International Education, IELTS partners, IB, ETS or any exam board. Original FocusED practice is labeled clearly and separated from links to publisher-hosted official resources.

---

## Ecosystem at a Glance

```mermaid
flowchart LR
    subgraph Acquisition["Public Entry & Daily Loops"]
        TG["Telegram Channel @focused019<br/>Daily SAT polls & weekly questions"]
        BOT["Telegram Bot @focused_edu_bot<br/>Mini App & quick access"]
        SPLIT["Split by FocusED<br/>1,355 SAT Math speed drills (no login)"]
        SEO["Public Guides, Calculators &<br/>5-question Homepage Sprint"]
    end

    subgraph Core["FocusED Platform (Next.js 16 + React 19)"]
        STUDY["Learn & Prep<br/>Knowledge Atlas · 146 modules · KaTeX"]
        PRACTICE["Mock Exams & Question Bank<br/>SAT · IELTS · 9702 · 9618 · AP · IGCSE · DTM"]
        ADAPT["Adaptive Retention<br/>FSRS v6 Flashcards · Mistake Log · Today Plan"]
        OFFLINE["Local-First Tools<br/>Offline Packs · BYO-PDF Vault · Worksheet Maker"]
        CLASS["Classrooms, Exam Creator & Parent Portal"]
        UNI["University Hub<br/>1,960 profiles · 102 QS · 15 THE 2027"]
    end

    subgraph Infra["Backend & Automation"]
        SB["Supabase Postgres + Auth + RLS<br/>154 migrations · Realtime"]
        CRON["Vercel Schedules (Asia/Tashkent)<br/>13:00 Math · 18:00 R&W · Sun 16:02"]
        AI["Protected AI Providers<br/>Google Gemini / OpenAI (BYO & admin config)"]
    end

    TG --> SPLIT
    BOT --> Core
    SPLIT -- "Weak subtopic deep links" --> PRACTICE
    SEO --> PRACTICE
    PRACTICE --> ADAPT
    Core --> SB
    CRON --> TG
    CLASS --> AI
```

---

## Complete Feature Matrix

### 1. Exam Preparation & Structured Study
- **International & national tracks:** Cambridge AS & A Level (Physics 9702, Computer Science 9618, Mathematics 9709, Further Mathematics 9231, Biology 9700, Chemistry 9701), **Digital SAT** (adaptive mock + Math/R&W modules), **IELTS Academic & General Training** (Reading, Listening, Writing & Speaking), **AP** (Calculus AB/BC, Physics 1, Statistics, CS A), **IGCSE** (0580, 9–1 Sciences, Physics 0625), **IB** (AA SL starter bank), **Duolingo English Test** overview, **Presidential School** starter library, and **DTM / BMB & Uzbekistan school assessments** (UZ/RU/EN).
- **Knowledge Atlas (`/learn`):** Concepts organized once by subject and strand, with exam lenses that highlight what your chosen qualification tests — a lesson serves every exam that uses the concept.
- **Structured lesson reader:** Separates **Read** (explanation), **Examples & models** (worked reasoning) and **Recall & practice**, with **KaTeX `0.19.2`** mathematical typesetting and interactive visual diagrams (including logic circuits and pseudocode).
- **Past-paper style finder (`/exam-prep/past-papers`):** Search FocusED's original topical practice alongside clearly separated links to publisher-hosted official resources.
- **National Library (`/national-library`) & Study Archive (`/study-archive`):** Uzbek foundation materials and organized study archives.

### 2. Practice, Diagnostics & Retention
- **Playable Split Sprint (`/#split`):** Five-question live stopwatch right on the homepage with per-question split times, keyboard shortcuts (`1`–`4`), **all 5 interface languages**, and one-tap **Share your time** links to challenge friends.
- **MicroDiagnostic & Question of the Day:** Instant guest-first warm-ups that identify weak topics and route learners straight to targeted drills.
- **Split by FocusED (`https://split-focused.vercel.app`):** Keyboard-first SAT Math speed trainer covering **1,355 questions** (including all **220** original FocusED SAT Math module questions). Every weak subtopic links directly back to the matching FocusED drill with answers and explanations.
- **Adaptive Digital SAT (`/mock-exams/sat/adaptive`)** and **Weekly Contest & League (`/mock-exams/contest`):** Optional, opt-in weekly league awarding `1 XP` per first-try correct answer (AI-assisted answers earn `0 XP`).
- **Spaced repetition (`/flashcards`):** Powered by **`ts-fsrs` v6** with course-by-course ordered decks and personal card management.
- **Mistake Log (`/mistake-log`) & Today Plan (`/study-plans`):** Daily 3-step plan rotating atlas concepts, exam practice and mistake/flashcard reviews, shifting to timed papers in the final week.

### 3. Local-First Tools & Offline Capability
- **Worksheet Maker (`/worksheet-maker`):** Client-side PDF splicing using **`pdf-lib`** + `@pdf-lib/fontkit` to assemble printable student papers, question packs and mark schemes separately.
- **Offline Packs (`/offline-packs`):** Guest-accessible downloadable study packs with SHA-256 verification and PWA support.
- **BYO-PDF Local Vault:** Uses **IndexedDB (`idb`)** so students keep personal PDFs privately on their own device without burning server storage.
- **Public Free Tools (`/resources`):** Score calculators (`/resources/calculators`), bilingual STEM & language tools (`/resources/language-tools`), IELTS Writing Task 2 guide, and A Level CS binary guide.

### 4. Teaching, Classrooms, AI & Administration
- **Exam Creator & Paper Checker (`/exam-creator`):** Manual MCQ, short-answer and structured question authoring, editable marks/rubrics, saved copies, and separate student/mark-scheme printing. Exact objective answers mark **without any AI call**.
- **FocusED AI (`/assistant` & `/responsible-ai`):** Rubric-based provisional feedback for subjective writing, speaking and exam responses using server-protected Gemini/OpenAI settings (with optional BYOK). Failed provider calls never fabricate a guessed score.
- **Online Classrooms (`/classes`, `/classroom`):** Membership, invite links, messaging, assignments, assessments, scheduled external meeting links (provider runs conferencing), latest class averages, submission tracking and attention flags.
- **Parent Portal (`/parent`):** Student-approved (and student-revocable) access to course progress and released classroom results.
- **Admin Panel (`/admin`):** Permission-scoped management of accounts (disable/restore preserving records, Auth ban sync), courses, preparation banks, universities, classrooms, assessments, community moderation, announcements, plan prices, promos and AI configuration.

### 5. University Hub (`/university`)
- **1,960** sourced institution and campus profiles with paginated browsing.
- **102** QS-ranked universities and **15** separately sourced THE 2027 ranks (source release dates and measurement periods stay distinct).
- Save shortlisted universities, organize an admissions roadmap, and store private applicant records under strict RLS.

### 6. Design System, Accessibility & Shared Themes
- **Exam-room stationery aesthetic** documented in [`DESIGN.md`](DESIGN.md): ballpoint ink on paper, highlighter selection, marking-pen corrections, self-hosted **Onest**, **Unbounded** and **Inter** fonts with Cyrillic and Uzbek support.
- **5 interface languages:** English (`en`), Uzbek (`uz`), Russian (`ru`), Korean (`ko`) and Chinese (`zh`). Note: UI navigation is localized in 5 languages; course/lesson content coverage varies by subject.
- **10 curated palettes + System (11 shared themes across FocusED and Split)** — verified for `>= 4.5:1` contrast by `scripts/test-theme-contrast.mjs`.

<p align="center">
  <img src="marketing/assets/2026-12-31/split-focused-update-themes-wide.png" alt="Shared themes across FocusED and Split: Light, Dark, Midnight blue, Purple, Ink, Serika Dark, VSCode, Carbon, Nord and Paper" width="100%" />
</p>

### 7. Multi-Platform Access
- **Web & PWA:** Installable directly from Chrome, Edge or Safari via [`/install`](https://focused-edu.vercel.app/install).
- **Android APK (`v1.1.0`):** Officially served from [`public/downloads/FocusED-1.1.0-android.apk`](public/downloads/FocusED-1.1.0-android.apk) (`education.focused.android`, `3,767,419` bytes, SHA-256 `a13e0e1c8b30e643794f2ded8aaa8a9ae9804b9cd547c3b36cb5162da35fb7a5`). Source wrapper lives in `android/`.
- **Desktop previews:** Wrapper & installer configuration in `desktop/` (unsigned previews; see [Boundaries](#current-boundaries)).
- **Telegram Mini App:** Open [@focused_edu_bot](https://t.me/focused_edu_bot) to use FocusED inside Telegram with the same account and access rules.

---

## Verified Repository Scale

Counts directly reflect the committed repository contents:

| Metric | Count | Location |
| :--- | ---: | :--- |
| Preparation & study content modules | **146** | `content/*.mjs` |
| Versioned SQL database migrations | **154** | `supabase/migrations/*.sql` |
| App Router sections | **46** | `app/*` (excluding `api`, `components`, `contexts`, `lib`, `locales`) |
| Server API route groups | **37** | `app/api/*` |
| Automated unit/regression test suites | **159** | `scripts/test-*.mjs` |
| End-to-end & live QA verification scripts | **37** | `scripts/verify-*.mjs` |
| Syntax-checked JS modules / stylesheets | **497 / 101** | Verified by `npm run check` |
| University Hub profiles | **1,960** | `102` QS-ranked · `15` THE 2027 |
| Split SAT Math question bank | **1,355** | Includes `220` original FocusED SAT Math items |
| UI languages | **5** | `en`, `uz`, `ru`, `ko`, `zh` |

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework & UI** | Next.js `16.5.3` (App Router, webpack build), React `19.0.0`, CSS Modules, CSS design tokens (`app/theme-tokens.css`) |
| **Runtime** | Node.js `>= 24.0.0` (`.nvmrc` pinned to `24` — required for `ts-fsrs` v6) |
| **Database, Auth & Realtime** | Supabase (`@supabase/supabase-js` `2.121.0`), PostgreSQL with Row Level Security enforced in DB & server routes |
| **Adaptive Learning & Math** | `ts-fsrs` `^6.0.1` (FSRS spaced repetition), KaTeX `0.19.2` |
| **PDF & Local Storage** | `pdf-lib` `^1.17.1`, `@pdf-lib/fontkit`, `idb` `^8.0.4` (IndexedDB BYO-PDF vault) |
| **AI & Validation** | Vercel AI SDK (`ai` v6, `@ai-sdk/google`, `@ai-sdk/react`), `@google/generative-ai`, `openai`, `zod` `^4.6.7` |
| **Automation & Messaging** | `@vercel/schedules` `0.0.4`, `node-telegram-bot-api` `2.1.0` |
| **Hosting** | Vercel (Web + stateless `GET`/`HEAD` `/api/health`) |

See [`ARCHITECTURE.md`](ARCHITECTURE.md) for free-tier quotas, auto-pause protection and upgrade paths, and [`AGENTS.md`](AGENTS.md) before modifying Next.js 16 code.

---

## Quick Start (Local Development)

### Prerequisites
- **Node.js `24.0.0` or newer** (`.nvmrc` is set to `24`).
- A configured `.env.local` based on [`.env.example`](.env.example).

### Install & Run

```bash
git clone https://github.com/umrzoq019/FocusED.git
cd FocusED
npm ci
cp .env.example .env.local   # fill in your Supabase keys
npm run dev                  # starts Next.js dev server with webpack
```

On Windows you can also double-click `Start-Platform.bat`. The dev server intentionally uses `--webpack` to avoid heavy Turbopack disk-cache writes.

If `npm` is blocked by shell execution policy (e.g. PowerShell) and dependencies are already installed:

```bash
node node_modules/next/dist/bin/next dev --webpack --hostname 127.0.0.1
```

### Production Build

```bash
npm run build
npm start
```

> A dev server's first-route compilation time does not represent production performance. Static production builds require `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

---

## Configuration & Environment Variables

Copy [`.env.example`](.env.example) to `.env.local`. Never expose server-only keys with a `NEXT_PUBLIC_` prefix or commit them to Git.

| Variable | Scope | Purpose |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Browser & server | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser & server | Supabase public anon key (protected by Auth + RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server only** | Privileged server operations; never expose to client |
| `GOOGLE_GENERATIVE_AI_API_KEY` | **Server only** (optional) | Fallback Gemini key if not configured in Admin AI settings |
| `OPENAI_API_KEY` | **Server only** (optional) | Optional OpenAI fallback provider |
| `TELEGRAM_BOT_TOKEN` | **Server only** | Telegram publishing bot ([@focused_edu_bot](https://t.me/focused_edu_bot)) |
| `TELEGRAM_WEBHOOK_SECRET` | **Server only** | Secret token verifying incoming Telegram webhook requests |
| `RESEND_API_KEY` / `CONTACT_MAIL_FROM` | **Server only** (optional) | Automatic contact email delivery (deferred until configured) |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | Browser & server (optional) | Override public support address on Contact, Terms & Privacy |

`ENCRYPTION_KEY` is only needed by the legacy account migration script. Supabase Auth must have its site URL and allowed password-reset redirect URLs configured for your deployment, including `/reset-password`.

---

## Daily & Weekly Telegram Automation

Private Vercel Schedules configured in [`vercel.json`](vercel.json) run in **`Asia/Tashkent`**:

| Schedule ID | Cron | Time (Tashkent) | Action |
| :--- | :--- | :--- | :--- |
| `telegram-daily` | `0 13 * * *` | Daily, 13:00 | Anonymous **SAT Math** quiz poll + rendered question image |
| `telegram-daily-english` | `0 18 * * *` | Daily, 18:00 | Anonymous **SAT Reading & Writing** quiz poll + passage image |
| `telegram-question-weekly` | `2 16 * * 0` | Sunday, 16:02 | Weekly channel question post |

- `TELEGRAM_BOT_TOKEN` must belong to [@focused_edu_bot](https://t.me/focused_edu_bot) with **Post Messages** admin permission in [@focused019](https://t.me/focused019).
- The handler publishes **only in production**. Each quiz renders a complete image containing the full prompt and options, and walks a deterministic shuffled cycle through the eligible FocusED SAT bank with zero repeats per cycle.
- Poll choices show full option text when every option is `<= 40` characters; otherwise they display `A`, `B`, `C`, `D`.
- Preview or manually publish from **Admin → Settings & Access → Daily Telegram quizzes**. Delivery records in `system_settings` (`api_telegram_daily_YYYY-MM-DD` and `api_telegram_daily_YYYY-MM-DD_rw`) prevent duplicate sends.

---

## Split SAT Math Bank Sync

FocusED is the **single source of truth** for the 220 original FocusED SAT Math module questions imported into **Split by FocusED**. Subtopic labels live in `content/sat-math-split-skills.mjs`.

```bash
node scripts/build-split-sat-math.mjs           # preview rows and subtopic counts
node scripts/build-split-sat-math.mjs --apply   # write ../split import SQL & JSON artifacts
node scripts/build-split-sat-math.mjs --check   # fail if committed Split artifacts are stale
node scripts/build-split-sat-math.mjs --live    # check live Split Supabase rows for drift (anon key only)
```

See [`docs/split-sat-math-sync.md`](docs/split-sat-math-sync.md) for the full update procedure.

---

## Plans & Access

FocusED combines free public learning entry points with administrator-reviewed plans (see live values on [`/pricing`](https://focused-edu.vercel.app/pricing); defaults are defined in `app/lib/monetization.mjs`):

- **Free:** Public homepage Sprint, Split speed drills, sample lessons, offline packs, calculators & public guides, plus account defaults of `2` course enrollments, `5` exam creations/month and `5` paper checks/month (existing older enrollments are preserved).
- **Premium (admin-configured defaults):** `100,000 UZS`/month or `1,000,000 UZS`/year, unlimited course enrollments, saved AI tutor conversations, higher assessment allowances (`30` creations / `50` checks per month by default) and monthly AI credits (`30` default).
- **Learning Centres:** Contact via [`/contact#enterprise`](https://focused-edu.vercel.app/contact#enterprise).

No automatic card charges occur; upgrade requests and promo codes are reviewed inside the platform. Purchases are not offered inside the Telegram Mini App.

---

## Database History & Content Seeders

Canonical database history lives in `supabase/migrations/` (see [`supabase/migrations/README.md`](supabase/migrations/README.md)), followed by `supabase/final_cloud_routines.sql` for later routine/grant repairs. These files record incremental changes over an existing base schema — they are **not a standalone empty-project bootstrap** and do not export member data, Auth accounts, files or secrets. Never rerun older permissive scripts against the secured live project.

Content seeders **never run automatically on startup**. They default to offline preview/validation:

```bash
# Source-backed Physics/Chemistry curriculum import
node scripts/seed-curriculum.mjs                 # preview
node scripts/seed-curriculum.mjs --apply         # deterministic insert, preserves edits

# Original DTM/BMB & Presidential starter library (104 records)
node scripts/seed-local-prep.mjs                 # offline validate & preview
node scripts/seed-local-prep.mjs --check-cloud   # read-only cloud check
node scripts/seed-local-prep.mjs --apply         # insert missing rows only

# International prep & depth expansions
node scripts/seed-international-prep.mjs --all   # add --check-cloud or --apply
node scripts/seed-focused-depth.mjs              # add --check-cloud or --apply
```

---

## Verification & Testing

```bash
npm run check            # syntax check across JS modules & CSS stylesheets
npm test                 # runs scripts/test-*.mjs (auto-discovers non-browser tests)
npm run test:mastery     # mastery suites: Focused, Calculus, IELTS, Computing
npm run test:android     # Android wrapper unit tests
npm run test:print       # Playwright regression for printed papers & answer-key separation
npm run test:performance # data loading performance checks
npm run test:public-ui   # live public study UI verification
```

Disposable QA scripts (`scripts/verify-*.mjs`) require their ignored credential file under `.codex-temp/` and verify QA ownership before cleanup. See [`docs/project-map.md`](docs/project-map.md) for release packaging tools.

---

## Project Structure

```text
FocusED/
├── app/                     # Next.js 16 App Router (46 route sections, 37 API groups, locales, themes)
│   ├── api/                 # Server handlers including /api/health & /api/cron/telegram-daily
│   ├── components/          # Shared UI (SplitSprint, MicroDiagnostic, ExamChecker, TodayPlan, etc.)
│   ├── lib/                 # Domain logic, social links, SEO metadata, monetization, install helpers
│   ├── locales/             # 5-language UI dictionaries (en, uz, ru, ko, zh)
│   └── theme-tokens.css     # Source of truth for all 11 shared FocusED/Split themes
├── content/                 # 146 original study, exam, flashcard & university modules
├── public/                  # Local fonts, icons, offline packs fallback, launch videos, Android APK, social cards
├── supabase/                # 154 SQL migrations, final routines & RLS verification scripts
├── scripts/                 # Syntax checks, 159 test suites, seeders, Split sync & release tooling
├── android/                 # Android wrapper & native icon sources
├── desktop/                 # Unsigned desktop preview wrapper & installer config
├── marketing/               # Launch assets, social kits, video pipeline & Jan 2027 growth playbook
└── docs/                    # Architecture guides, provenance, launch records & dated release audits
```

---

## Key Documentation

| Topic | Document |
| :--- | :--- |
| User guide (plain language) | [`docs/user-guide.md`](docs/user-guide.md) |
| Architecture, quotas & upgrade path | [`ARCHITECTURE.md`](ARCHITECTURE.md) |
| Design system & shared themes | [`DESIGN.md`](DESIGN.md) |
| Project map & release tooling | [`docs/project-map.md`](docs/project-map.md) |
| Split SAT Math sync procedure | [`docs/split-sat-math-sync.md`](docs/split-sat-math-sync.md) |
| Content provenance & unit map | [`docs/focused-depth-content.md`](docs/focused-depth-content.md) · [`docs/international-curriculum.md`](docs/international-curriculum.md) |
| University catalog data | [`docs/university-current-data.md`](docs/university-current-data.md) |
| January 2027 growth & acquisition playbook | [`marketing/growth-playbook-2027-01.md`](marketing/growth-playbook-2027-01.md) |
| WhatsApp & Instagram content kit | [`marketing/whatsapp-instagram-2026-12-31.md`](marketing/whatsapp-instagram-2026-12-31.md) |
| Public claims checklist | [`docs/launch/claims-checklist.md`](docs/launch/claims-checklist.md) |
| Deployment checklist | [`DEPLOYMENT-CHECKLIST.md`](DEPLOYMENT-CHECKLIST.md) |
| Security policy | [`SECURITY.md`](SECURITY.md) |

---

## Current Boundaries

Transparency matters more than hype. Here is what FocusED intentionally does **not** claim today:

- **Live conferencing:** Online classrooms handle membership, messaging, assignments, assessments and scheduled external meeting links — video conferencing runs through your chosen external provider.
- **Automated billing & official certificates:** Subscriptions and promo codes are reviewed by administrators; automated card checkout and externally accredited certificates are not yet integrated.
- **Exam-board affiliation:** Original practice questions are **not** official past-paper copies, predicted official scores, or endorsed IELTS/SAT/Cambridge exams.
- **AI grading & OCR:** Subjective AI grading is **provisional** and requires teacher review; scanned handwriting/PDF recognition still needs broader teacher-reviewed benchmarking.
- **Contact email & social login:** Automatic Resend email delivery and Google/phone sign-in activation remain deferred unless configured in the deployment environment.
- **Desktop packages:** Windows and macOS bundles are unsigned previews rather than signed store releases.

---

## Connect & Security

- **Website:** [focused-edu.vercel.app](https://focused-edu.vercel.app)
- **Split speed drills:** [split-focused.vercel.app](https://split-focused.vercel.app)
- **Telegram:** [@focused019](https://t.me/focused019) (channel) · [@focused_edu_bot](https://t.me/focused_edu_bot) (bot & Mini App)
- **Instagram:** [@focused.019](https://www.instagram.com/focused.019/)
- **LinkedIn:** [linkedin.com/company/focused19](https://www.linkedin.com/company/focused19)
- **Security reports:** Please report vulnerabilities privately to `umrzoqprimqulov48@gmail.com` — see [`SECURITY.md`](SECURITY.md).

## License

Source-available for review and feedback; **all rights reserved**.
