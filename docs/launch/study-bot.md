# FocusED public study companion

Updated 19 October 2026. Intended existing identity: **FocusED**, [@cwp_gulistan_bot](https://t.me/cwp_gulistan_bot). A prior read-only `getMe` check confirmed that identity and found no webhook. Runtime source `6182c239b4fc678c9ee73046086fecb2be23fee5` is deployed as `dpl_3U4Fd7HLKAe8efUfimVLzsAy5zRk` on [the existing FocusED domain](https://focused-edu.vercel.app/). The optimized local and production endpoints are verified, and both sensitive production environment variables are configured. **Live Telegram profile/webhook activation is blocked by the local Telegram API connection failure; an actual user reply remains unconfirmed.** The latest local read-only `getMe` retry at 17:40 Asia/Tashkent returned `ECONNREFUSED` before completing identity verification.

## Behaviour and limits

The companion answers explicit commands and its study buttons in private chats. The sender must match the private chat. Ordinary text, group/channel messages and requests addressed to another bot produce no reply.

- `/practice` offers nine original multiple-choice tasks: three mathematics tasks, three IELTS study-strategy tasks, and three computing data-representation tasks. `/answer question-id A` checks a choice and explains the answer. Buttons carry the task identifier; no prior chat session is required.
- Computing covers binary conversion, BCD and KiB within the existing Cambridge 9618 Chapter 1 scope. These tasks do not publish a new subject, syllabus unit, full course or official paper. No exam score or IELTS band is predicted.
- `/plan 25` suggests a study session of 10–120 whole minutes. It does not save a timetable or send reminders.
- `/study`, `/site` and `/updates` link to the approved FocusED website. Legacy profile, classrooms, teacher, AI, access and installation commands redirect to the corresponding website tools. New Telegram account linking is disabled.
- `/privacy` explains request handling. `/stop` removes the old reply keyboard and explains Telegram blocking. No subscriber list, broadcasts, proactive announcements or background reminder worker exists.

The dispatcher has no AI calls, database client, FocusED account lookup, saved answers or chat-history store. Telegram processes the interaction under its own policies. The webhook keeps only bounded recent update identifiers in memory for best-effort duplicate suppression; this is not a durable exactly-once delivery guarantee.

## Offline verification

From the repository root, with Node.js 20.9 or later and dependencies installed:

```text
node scripts/test-study-bot.mjs
node scripts/test-telegram-webhook.mjs
node scripts/setup-study-bot.mjs --dry-run
```

The study-bot suite passed **16 checks** on 19 October. It checks all nine right/wrong answer paths, independent numerical/BCD keys, complete plan-minute totals, bounded private destinations, callback routing, legacy website links, malformed updates, token-redacted transport errors, metadata lengths and setup identity checks. Profile setup is exercised against a controlled fetch stub in `--apply`, `--check` and `--dry-run` modes. Webhook-helper fixtures cover the complete preflight, 13 refusal cases before mutation, four readback mismatch cases, pending-update preservation and redacted output. No real messages or live Telegram API calls are made by those tests. The standalone profile `--dry-run` also completed without network access or a profile change.

The separate webhook suite passed **6 checks**. Against the locally served optimized build, the endpoint returned **GET 200 with `ready: true`**, **401 for an unauthenticated POST**, and **200 with `ignored: true` for an authenticated synthetic group update**. The group fixture was deliberately outside private-chat behaviour and generated **zero external messages**. These local results do not establish that the production alias serves this build or that a real learner received a Telegram reply.

The final integrated source passed **49 local test groups**, the optimized application build and [GitHub verification run 39218695685](https://github.com/umrzoq019/codex-FocusED/actions/runs/39218695685). Production verification then checked the exact promoted deployment and confirmed GET 200/ready, unauthenticated POST 401 and authenticated synthetic group POST 200/ignored. The group check was recorded at `2026-10-19T12:41:40.701Z` in `.codex-temp/study-bot-production-health.json` with **zero external messages**. Because the group update is ignored before sending, this does not establish that the deployed server can reach Telegram or that a learner received a reply.

## Profile setup

`scripts/setup-study-bot.mjs` reads `.env.local` quietly. Without a mode, it defaults to `--dry-run`, displaying only public planned metadata. It never prints the token, API URL, chat identifier or private account data.

```text
node scripts/setup-study-bot.mjs --check
node scripts/setup-study-bot.mjs --apply
```

Both live modes require the server-side `TELEGRAM_BOT_TOKEN` and confirm the intended bot username and display name before any profile write. `--check` reads the current description, short description, private-chat commands, default menu button and webhook summary. `--apply` sets the two fallback English descriptions, the ten commands for `all_private_chats`, and the default commands menu, then reads them back. Either live mode exits nonzero when the resulting metadata differs from the intended profile. No setup mode sends a message, starts polling, links an account or changes the webhook.

The setup follows Telegram's [profile description limits](https://core.telegram.org/bots/api#setmydescription), [short-description limit](https://core.telegram.org/bots/api#setmyshortdescription), [command scopes](https://core.telegram.org/bots/api#setmycommands) and [default menu-button methods](https://core.telegram.org/bots/api#setchatmenubutton). Local tests validate the intended descriptions against those limits.

## Production webhook handoff

The server-side `TELEGRAM_BOT_TOKEN` and `TELEGRAM_WEBHOOK_SECRET` have been configured as **two sensitive, production-only Vercel environment variables**. Their values are absent from this record. The companion needs no AI key or private database service key. `.env.example` contains only blank placeholders for the two Telegram keys.

The tested source has been promoted as READY deployment `dpl_3U4Fd7HLKAe8efUfimVLzsAy5zRk`, with generated URL `generatededumark-g2izsijjb-focus-ed.vercel.app` and the existing `focused-edu.vercel.app` domain. The production deployment identifier, endpoint readiness and unauthenticated rejection are verified; temporary project settings were restored to their prior defaults. Keep both keys out of public/client environment variables, source, screenshots and logs. If the public deployment changes before activation, verify its new exact `data-dpl-id` and endpoint guards first.

The dedicated helper defaults to read-only `--check`. `EXPECTED_DPL` is an **environment variable**, not a positional argument. The verified production deployment at this record's date is shown below; recheck it before any later activation:

```powershell
$env:EXPECTED_DPL = 'dpl_3U4Fd7HLKAe8efUfimVLzsAy5zRk'
node scripts/configure-study-webhook.mjs --check
node scripts/configure-study-webhook.mjs --apply
```

`--apply` requires that exact deployment identifier and a valid private webhook secret. Before its sole mutation, it verifies the intended bot identity, raw HTML deployment identifier from the fixed production origin, `ready: true` from the expected service, an unauthenticated POST returning 401, and the current Telegram webhook. A foreign webhook is refused. It sets only `https://focused-edu.vercel.app/api/telegram`, requests only `message` and `callback_query`, limits connections to four, and explicitly preserves pending updates. Readback must match the intended endpoint, update types and connection limit. Reports expose only the public destination, deployment identifier, known update types, counts and error-presence flags; they omit token, secret, private existing URL and raw Telegram errors.

The profile helper remains separate. When Telegram is reachable, `node scripts/setup-study-bot.mjs --apply` applies the intended public profile and verifies `metadataMatches: true`; it does not activate a webhook. No real profile or webhook API write has been performed in this continuation. A helper's successful readiness or configuration readback would still not prove actual message delivery.

Telegram documents [the webhook secret header and allowed updates](https://core.telegram.org/bots/api#setwebhook), [read-only webhook status](https://core.telegram.org/bots/api#getwebhookinfo) and the fact that [polling cannot run while a webhook is configured](https://core.telegram.org/bots/api#getupdates). Do not run `npm run bot` alongside the production webhook; the standalone launcher checks for an existing webhook and refuses to start when one is present.

## Activation blocked by local Telegram connectivity

The live profile `--check` attempt could not complete Telegram `getMe`; the latest local retry on 19 October at 17:40 Asia/Tashkent again returned **`ECONNREFUSED`**. Token-free HTTPS probes to both `api.telegram.org` and `core.telegram.org` also returned refusal errors. Both hostnames resolved in public DNS, and the FocusED HTTPS origin returned 200. No HTTP/HTTPS/all-proxy/no-proxy environment variables were present in either casing. These observations indicate a Telegram-specific outbound connectivity failure from the local environment; they do not establish whether the deployed server can reach Telegram. No proxy, tunnel, network setting, sandbox or paid workaround was introduced.

Consequently, live profile/webhook activation and readback are **blocked by local Telegram connectivity**, and no real reply has been observed. The endpoint is deployed and verified; it is not an outstanding endpoint-readiness task. No real Telegram profile/webhook API write has been performed. The setup/configuration helpers and sensitive Vercel environment-variable configuration are complete and separate from activation. Preserve that distinction until an actual successful Telegram response is observed.

## Activation record

| Check | Recorded result |
| --- | --- |
| Existing public identity | Prior `getMe` confirmed FocusED / `cwp_gulistan_bot`; the latest local read-only retry at 17:40 Asia/Tashkent on 19 October failed with `ECONNREFUSED` before completing `getMe`. |
| Offline companion and guarded-helper checks | 16 passed, 19 October 2026; mocked transport only, no external messages. |
| Offline webhook checks | 6 passed, 19 October 2026. |
| Profile dry run | Passed, 19 October 2026; no network/profile change. |
| Local optimized endpoint | GET 200 / ready; unauthenticated POST 401; authenticated synthetic group POST 200 / ignored. Zero external messages. |
| Production sensitive environment variables | Both server-only Telegram keys configured as sensitive for production; values omitted. |
| Final production deployment and endpoint | Verified on READY `dpl_3U4Fd7HLKAe8efUfimVLzsAy5zRk`, runtime source `6182c239b4fc678c9ee73046086fecb2be23fee5`. GET 200/ready, unauthenticated POST 401, authenticated synthetic group POST 200/ignored. Exact deployment guarded; zero external messages. |
| Applied profile and readback | **Blocked by local Telegram connectivity**; no live Telegram profile API write performed. |
| Production webhook activation/readback | **Blocked by local Telegram connectivity**; no live Telegram webhook API write performed. |
| Actual user reply | Unconfirmed. No live message was sent or actual reply observed in this verification. |
