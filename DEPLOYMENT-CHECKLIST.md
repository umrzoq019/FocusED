# FocusED deployment checklist

Updated: 15 October 2026. The current source is pushed to the private GitHub repository and deployed to the existing Vercel `edumark-pro` project at `https://focused-edu.vercel.app/`, connected to Supabase project `ibizdudgcrimzqmhzpui`. Deployment `dpl_HkBGAqrac9A1C2nB3YhvhcFxCVNy` is READY and its production alias mapping completed. The public HTML confirms that deployment ID. See [the current release audit](docs/study-and-assessment-release.md) for the exact verification and cleanup status. The checklist below remains a reusable operational checklist; unchecked integration items must not be interpreted as verified.

## 1. Confirm the connected cloud state

- [ ] Review [the platform audit](docs/platform-audit.md) and [the migration manifest](supabase/migrations/README.md). The recorded project has 26 applied migrations, 43 public tables with RLS and 37 final routines.
- [ ] Compare the actual project history before applying any new schema change. Do not replay `scripts/full_safe_migration.sql`, `supabase_schema.sql` or other older permissive setup scripts over the secured project.
- [ ] For restoration, account separately for the existing base schema, member/content data, native Auth accounts, Storage objects and service configuration. The migration export is not an empty-project bootstrap; [final_cloud_routines.sql](supabase/final_cloud_routines.sql) captures later routine repairs and grants.

Identity now comes from native Supabase Auth JWTs and `users.auth_user_id`. Protected server routes verify the access token and profile state through [serverAuth.js](app/lib/serverAuth.js). Do not reinstate client-supplied `app.current_user_id` or `set_current_user_id` authorization.

## 2. Configure the deployment environment

Use Node.js 20.9 or newer and the locked dependencies. The verified Vercel release uses Node.js 24.x and Next.js 16.4.0. Production public Supabase configuration and the sensitive server service-role variable target the intended project; preview environments must be checked separately. Set the required configuration before building and make server secrets available to the running server.

| Variable | Release requirement |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public URL for the intended connected Supabase project. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public browser/client key for that project; access is governed by native Auth and RLS. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only credential used by protected APIs. `SUPABASE_SECRET_KEY` is a supported server fallback. |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Optional server fallback when a Google key is not stored in protected admin settings; `GEMINI_API_KEY` is also supported. |
| `OPENAI_API_KEY` | Optional server fallback when OpenAI is selected and its key is not stored in protected admin settings. |
| `TELEGRAM_BOT_TOKEN` | Needed if running the separate Telegram bot/integration. |
| `TELEGRAM_WEBHOOK_SECRET` | 32 to 256 letters, digits, `_` or `-`. The study bot is a webhook, so it needs no always-on server; Admin, Settings & access, "Telegram study bot" shows whether Telegram is pointed at the site and registers it with one click. |
| `CRON_SECRET` | 16 or more random characters. Without it the daily channel quiz (`/api/cron/telegram-daily`, 03:00 UTC = 08:00 Tashkent, set in `vercel.json`) stays off. Vercel sends it as a bearer token. |
| `TELEGRAM_CHANNEL_ID` | Optional. Defaults to `@focused019`. The bot must be an administrator of the channel with permission to post. |

- [ ] Keep service/secret keys, AI credentials and Telegram credentials out of browser code, `NEXT_PUBLIC_` variables, source control and published diagnostic files. `.env*`, `.codex-temp/` and `.codex-backup/` are ignored locally; configure production secrets in the chosen hosting environment.
- [ ] Do not add `ENCRYPTION_KEY` as an application runtime requirement. Only the one-time legacy [native Auth migration script](scripts/migrate-native-auth.mjs) reads it; that migration is not a release step for the already connected project.

## 3. Complete native Auth release configuration

- [ ] Set the Supabase Auth Site URL to the actual deployment origin and allow the exact deployed `/reset-password` URL. Add local/preview reset URLs only for environments being used. The [forgot-password page](app/forgot-password/page.js) sends the current origin plus `/reset-password` as its redirect.
- [ ] Configure production email delivery/SMTP and verify recovery delivery with a disposable account at the deployed origin. Follow the official [redirect URL](https://supabase.com/docs/guides/auth/redirect-urls) and [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) guidance.
- [ ] Arrange password recovery for the five original members with incompatible legacy credentials while preserving their existing profiles and educational records. Development did not send their recovery emails or change their passwords. An authorized administrator can also set a new native password through the account editor.
- [ ] Resolve or explicitly record the remaining project advisor item: disabled leaked-password protection. Review [Supabase password security](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection) and enable the protection where available for the project plan.

Google/phone activation and automatic contact-email delivery remain deferred by the user. Development did not send password recovery mail, contact mail or SMS. Existing password sign-in is tested separately from delivery-dependent recovery.

## 4. Verify protected AI and request limits

- [ ] Use the authorized admin AI settings to select the provider/model and run its connection test. Google model discovery and validation are available there; use a model supported by the configured account. The last recorded live verification used `gemini-3.5-flash-lite`; repeat the test at release rather than assuming continued availability.
- [ ] Confirm exam generation and grading on disposable fixtures. Exact multiple-choice answers can use deterministic grading. Subjective AI marks remain provisional for teacher review; provider failures must report an error and create no guessed score. Representative scanned/handwritten-paper accuracy remains unverified.

Current AI routes deduct credits through the server-only `consume_ai_credit` RPC after a valid result. The browser `useCredit` helper only checks availability; it does not deduct credits. Deploying the legacy `use-ai-credit` Edge function is not a prerequisite for these routes. See [serverAuth.js](app/lib/serverAuth.js), [DataContext.js](app/contexts/DataContext.js) and [grade-paper](app/api/grade-paper/route.js).

The [rate limiter](app/lib/rate-limit.js) keeps counters in each server process and resets on restart; it does not coordinate multiple instances. Review this limitation for the deployment's traffic and instance model. Current one-minute limits are 20 chat requests, 10 exam-generation requests, 10 grading requests and 5 university-recommendation requests. Generation/grading use the verified profile ID; chat/recommendations use forwarded IP headers. Configure trusted proxy behavior and use a shared limiter if coordinated limits are required.

## 5. Build, publish and verify the deployed origin

- [ ] Run `npm ci`, `npm run check`, `npm test` and `npm run build` in the configured environment. Run the production application with `npm start` using the selected hosting setup.
- [ ] Verify native login, logout and password recovery at the deployed origin. Confirm disabled accounts and unauthorized roles are rejected by protected APIs.
- [ ] With disposable teacher, learner and administrator accounts, check classroom enrollment and scheduled meeting-link access, an assessment submission and teacher-controlled result release, persistent course progress and a permitted admin edit. Verify private attachments and parent progress remain limited to their authorized audience/approved consent.
- [ ] Record the deployed URL, build result and actual smoke-test scope. Use guarded QA cleanup after testing, preserve original members and keep QA credentials/captures private. Live `scripts/verify-*.mjs` are developer QA operations that require their ignored disposable credential file.

Scheduled lessons link to external conferencing. Payment checkout, automatic meeting provisioning and externally accredited certificate issuance remain separate integrations. Release communication should reflect those boundaries and the starter curriculum's limited coverage, as recorded in the audit.
