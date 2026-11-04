# FocusED services and AI quality

Source/configuration inspection: **22 October 2026, 04:39 Asia/Tashkent**. Read-only native settings and live public endpoints were checked with `node scripts/audit-api-services.mjs --read-only`. The active provider is **Google**, the configured model is **`gemini-3.5-flash-lite`**, its private key is present, and Google's authenticated model-metadata endpoint returned **HTTP 200** with `generateContent` support. No generation, email, message, payment or configuration mutation was performed by this audit. Metadata availability establishes model availability; it does not establish question or grading accuracy. No credentials are included.

| Feature | Service and implementation | Quality boundary |
| --- | --- | --- |
| AI assistant | `/api/chat` → `generateTutorText` → configured Google Gemini API; currently `gemini-3.5-flash-lite` | Fast, economical text tutoring. Responses can be mistaken; no claim of a certified teacher or verified factual search. Premium history uses the same authenticated account. |
| Exam creator | `/api/generate-exam` → same configured model, structured JSON draft followed by a separate reviewer call | Exact selected chapter/lesson IDs and supporting source quotations, question type, mark total, point allocations and review results are validated. Both calls use the same model, so agreement is not independent human proof. Generated work is original practice, not an official past paper. Teachers review it before assigning. |
| Exam checker | `/api/grade-paper` | Explicit multiple-choice keys and blank structured answers are checked deterministically without a provider. Unresolved written work/files use the configured model, with rubric bounds and typed evidence validation. Written marks remain provisional for teacher review. An unreadable document must produce an error rather than an invented grade. |
| Study planner | `/api/generate-plan` → same configured model | Seven-day task structure is validated. This is a suggested schedule; it cannot establish what a student actually learned. |
| University adviser | `/api/university-recommend` → same configured model | Student-led preparation advice. It cannot guarantee admission or invent current fees, deadlines or rankings. |
| University catalog/matching | Supabase catalog, dated source records and transparent local matching helpers | No live global university ranking API is connected. Current catalog facts have institution/publisher sources and years. Matching is an explainable preference aid, not an admission probability. |
| Accounts, permissions, courses and user records | Supabase Auth + Postgres; server token verification and row-level security | Website and Telegram Mini App share the same account. A Telegram launch payload is not accepted as authentication. Email/password signup is immediate; automatic email verification, Google/phone activation and contact email delivery remain deferred. |
| Messaging, community and attachments | Supabase Postgres, Realtime and private Storage | Authorized sender/recipient or group access is required. Realtime delivery still depends on connection quality and provider availability. |
| Telegram | Telegram Bot API → Vercel-hosted `/api/telegram`; Mini App opens the existing website | No local polling process is required once its webhook is activated. Chat micro-practice is stateless and calls no AI. Website features require ordinary FocusED sign-in. Hosting/provider outages can still interrupt service; there is no promise of 100% uptime. |
| Premium and promotions | Supabase membership, usage receipts and administrator configuration | Website UZS purchase requests require administrator payment verification; no payment processor is connected. Digital sales inside Telegram require Stars, so the Mini App does not offer an external UZS checkout. |
| Hosting, application APIs and static assets | Vercel hosts the Next.js application, its `/api/*` server routes and public files | These internal endpoints are FocusED code, not separate commercial AI providers. No Vercel AI Gateway is used by the generation path. |
| Indicative USD prices | Central Bank of Uzbekistan USD quotation JSON, requested server-side with a two-second timeout and a six-hour in-worker cache | UZS remains the quoted price. A dated last-verified quotation is displayed when the endpoint is unavailable; it is explicitly stale. No currency conversion or payment occurs. |
| Contact delivery | Optional Resend email API in `app/lib/contact.mjs`; currently unconfigured on the live site | Messages are saved to the administrator support inbox. Automatic delivery to the contact email remains deferred; no email delivery test was sent. |
| Course video embeds / live classroom meetings | Administrator-supplied YouTube/Vimeo URLs or an external meeting link | These are browser embeds/links, not an integrated video-generation, conferencing or recording API. Availability, cookies and account requirements depend on the chosen service. |
| SAT calculator | The official Desmos SAT testing calculator is opened as an external tool in the new Math practice interface | No production Desmos API key, paid integration or in-page calculator license is configured. The testing calculator link is distinct from an embedded Desmos API integration. |
| University rankings and facts | QS / THE publisher pages and institution sources, plus dated U.S. College Scorecard imports | These are sourced records in the native catalog, not live QS/THE API subscriptions. No API creates missing admission requirements or individual admission probabilities. |
| Organic marketing | Metricool schedules/publishes to the connected Instagram account; LinkedIn uses the authorized browser session | These tools are separate from the application's runtime. They do not power lessons, exam checking or account authentication. No paid advertising or YouTube campaign is active in this batch. |

The model-to-feature routing is centralized in `app/lib/ai-text.js`. Google requests use the Google adapter through the Vercel AI SDK; **using that open-source SDK does not mean a Vercel-hosted model or AI Gateway is being called**. The OpenAI SDK path is a configurable alternative. Its presence in dependencies is not evidence that ChatGPT/OpenAI currently generates platform responses. No automatic provider fallback is implemented. The audit found no custom AI base URL configured.

There is no separate OCR company integration: supported uploaded text, images or PDFs are sent to the selected model for the requested assessment. Objective keys and empty structured answers take the deterministic checker path. IELTS practice speech assets are original rendered audio delivered as static files; playback does not call Google, OpenAI or a paid text-to-speech API.

The Google model is present in [Google's current model catalog](https://ai.google.dev/gemini-api/docs/models). The server also supports an administrator-selected OpenAI-compatible configuration through the OpenAI SDK; this is an alternative, not an automatic fallback or a claim that OpenAI currently powers the platform. Keys stay on the server. Changing provider/model does not require replacing the user interface.

AI credits and subscription assessment limits are separate. Objective checking costs zero AI credits but still counts as a successful checker use. Preflight credit checks avoid calling a provider for an already exhausted balance; the existing atomic debit happens after successful validation. Concurrent requests can still race the preflight, so this is not a strict reservation of provider spend. Warm-worker rate limits are an additional safeguard, not a globally durable abuse counter.

The checker permits one correction when model output fails rubric/evidence validation. The correction uses the same configured provider and must pass the unchanged strict checks. Missing/unreadable work and provider failures are not retried by this correction path. A failed correction saves no score, consumes no user AI credits and releases its assessment reservation. A valid correction consumes the normal two credits once. This can add provider latency; it does not guarantee an examiner-equivalent result.

Exam and grading validators have regression tests and bounded live verification. They establish specific tested behavior; they do not establish a general accuracy percentage, official examiner equivalence or guaranteed syllabus completeness of any generated exam. Choosing a stronger paid model or enabling billing is not part of this release.

## Internal application endpoint map

All routes below are FocusED's own server code hosted on Vercel. Authentication, permission and ownership checks apply to private operations; listing a route does not make it public.

| Route group | Purpose / upstream |
| --- | --- |
| `/api/auth/login`, `/register`, `/profile`, `/account`, `/providers` | Supabase account sign-in, signup, profile changes, self-service deletion and configured sign-in discovery. |
| `/api/chat`, `/generate-exam`, `/grade-paper`, `/generate-plan`, `/university-recommend` | The five centralized AI workflows described above. `/exam-scope` supplies authorized native course/chapter context to the creator. |
| `/api/tutor-history` | Owner-scoped Premium conversation storage in Supabase; no additional AI call to list/open/delete history. |
| `/api/classroom-data`, `/classroom-controls`, `/classroom-sessions`, `/classroom-submission`, `/parent-data` | Authorized class content, membership/settings, meeting-link records, submissions and parent views in Supabase. |
| `/api/community`, `/community-review` | Community messages, code-based membership and administrator moderation in Supabase. |
| `/api/conversations`, `/message-directory`, `/attachment-url` | Private chat preferences, exact-username discovery and short-lived authorized storage access. |
| `/api/universities`, `/applicant-workspace`, `/applicant-documents`, `/artifacts/exam_systems_data.json` | Catalog exploration, private application records/documents and locally curated admissions reference data. |
| `/api/premium`, `/redeem-promo` | Membership/allowances and promotion redemption; the legacy promo-credit route is separate from Premium free-month promotions. No card processor. |
| `/api/contact` | Saved support requests and optional Resend delivery. |
| `/api/admin/ai-settings`, `/premium`, `/support`, `/users`, `/course-decks` | Permission-checked administrator configuration, moderation/support/account operations and card management. |
| `/api/telegram` | Secret-checked Telegram webhook; its public GET exposes readiness only. |
| `/api/ai-credit` | Retained legacy Supabase Edge Function proxy. Main current AI routes use the native `consume_ai_credit` RPC through `serverAuth.js`; this proxy is not a second configured model. |

Telegram references: [Mini Apps and launch-data validation](https://core.telegram.org/bots/webapps), [webhooks](https://core.telegram.org/bots/api#setwebhook), [digital purchase requirements](https://core.telegram.org/bots/payments-stars).
