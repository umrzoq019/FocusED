# FocusED public study companion

Updated 19 October 2026. Intended existing identity: **FocusED**, [@cwp_gulistan_bot](https://t.me/cwp_gulistan_bot). A prior read-only `getMe` check confirmed that identity and found no webhook. The new companion and local optimized endpoint are tested, and its two sensitive production environment variables are configured. **Telegram profile/webhook activation and an actual user reply remain unconfirmed:** the current local Telegram API connection fails before `getMe` completes. Final deployed-endpoint verification is still pending.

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

The remaining deployment step is to promote the tested source and verify its actual production endpoint. Keep both keys out of public/client environment variables, source, screenshots and logs. Once the tested deployment is public, check its exact `data-dpl-id`, readiness and rejection of unauthenticated requests before activation.

The dedicated helper defaults to read-only `--check`. `EXPECTED_DPL` is an **environment variable**, not a positional argument. In PowerShell, replace the example identifier with the exact verified production deployment:

```powershell
$env:EXPECTED_DPL = 'dpl_ActualVerifiedProductionId'
node scripts/configure-study-webhook.mjs --check
node scripts/configure-study-webhook.mjs --apply
```

`--apply` requires that exact deployment identifier and a valid private webhook secret. Before its sole mutation, it verifies the intended bot identity, raw HTML deployment identifier from the fixed production origin, `ready: true` from the expected service, an unauthenticated POST returning 401, and the current Telegram webhook. A foreign webhook is refused. It sets only `https://focused-edu.vercel.app/api/telegram`, requests only `message` and `callback_query`, limits connections to four, and explicitly preserves pending updates. Readback must match the intended endpoint, update types and connection limit. Reports expose only the public destination, deployment identifier, known update types, counts and error-presence flags; they omit token, secret, private existing URL and raw Telegram errors.

The profile helper remains separate. When Telegram is reachable, `node scripts/setup-study-bot.mjs --apply` applies the intended public profile and verifies `metadataMatches: true`; it does not activate a webhook. No real profile or webhook API write has been performed in this continuation. A helper's successful readiness or configuration readback would still not prove actual message delivery.

Telegram documents [the webhook secret header and allowed updates](https://core.telegram.org/bots/api#setwebhook), [read-only webhook status](https://core.telegram.org/bots/api#getwebhookinfo) and the fact that [polling cannot run while a webhook is configured](https://core.telegram.org/bots/api#getupdates). Do not run `npm run bot` alongside the production webhook; the standalone launcher checks for an existing webhook and refuses to start when one is present.

## Current local connectivity blocker

The live profile `--check` attempt could not complete Telegram `getMe`. Token-free HTTPS probes to both `api.telegram.org` and `core.telegram.org` also returned **`ECONNREFUSED`**. Both hostnames resolved in public DNS, and the FocusED HTTPS origin returned 200. No HTTP/HTTPS/all-proxy/no-proxy environment variables were present in either casing. These observations indicate a Telegram-specific outbound connectivity failure from the local environment; they do not establish whether the deployed server can reach Telegram. No proxy, tunnel, network setting or paid workaround was introduced.

Consequently, the live metadata state, webhook state and actual reply path have not been reverified in this continuation. Preserve that distinction until an actual successful Telegram response is observed. The sensitive Vercel environment-variable configuration above is complete and separate from Telegram activation.

## Activation record

| Check | Recorded result |
| --- | --- |
| Existing public identity | Prior `getMe` confirmed FocusED / `cwp_gulistan_bot`; the latest local read-only attempt failed to connect before completing `getMe`. |
| Offline companion and guarded-helper checks | 16 passed, 19 October 2026; mocked transport only, no external messages. |
| Offline webhook checks | 6 passed, 19 October 2026. |
| Profile dry run | Passed, 19 October 2026; no network/profile change. |
| Local optimized endpoint | GET 200 / ready; unauthenticated POST 401; authenticated synthetic group POST 200 / ignored. Zero external messages. |
| Production sensitive environment variables | Both server-only Telegram keys configured as sensitive for production; values omitted. |
| Final production deployment and endpoint | Pending final deployment verification. Local optimized checks are complete. |
| Applied profile and readback | Unconfirmed due to local Telegram connectivity failure; no Telegram profile API write performed. |
| Production webhook activation/readback | Unconfirmed; no Telegram webhook API write performed. |
| Actual user reply | Unconfirmed. No live message was sent or actual reply observed in this verification. |
