# Telegram: study library, question rotation and publishing bot

FocusED runs two Telegram bots from the Vercel app, both as webhooks, so they
are always on and cost nothing.

## @focused_edu_bot (official study bot)

- `/library`, `/quiz`, `/search` and plain typed topics browse the public
  preparation content (subjects, units, lessons, practice questions) inside
  the chat. Navigation edits one message in place; questions open as new
  messages with a "Show the answer" button.
- The Mini App (`/telegram`) is still one tap away on every screen.
- Channel posts in `@focused019`, English only:
  - SAT quiz polls at 13:00 (Math) and 18:00 (Reading and Writing) Tashkent
    via the Vercel schedules `telegram-daily` and `telegram-daily-english`.
    Questions come from the whole standalone FocusED SAT bank, not the small
    homepage pool: currently 109 Math and 137 Reading and Writing questions.
    Each day's question is chosen from a deterministic shuffled cycle starting
    30 December 2026; every question appears once before any repeats, and
    questions from the old 12/57-question pools are placed at the end of the
    first cycle. The image always carries the full question or passage and all
    lettered options. The poll uses the full option text when every option is
    short (up to 40 characters); when any option is longer, the poll options
    are just A, B, C, D. The poll still carries the correct answer and a short
    explanation, revealed after voting.
  - The pg_cron tick is the safety net for daily polls: after a 20-minute grace
    period it publishes any of today's quizzes that is still unposted, and
    keeps retrying on later ticks until it posts. Both paths claim the same
    `system_settings` key, so a quiz is never posted twice. A definitive
    Telegram rejection clears the claim and is retried once before giving up;
    an uncertain network failure keeps the pending claim so a post that may
    already be live is not repeated.
  - A practice question with a spoiler answer once a week, Sunday 16:00
    Tashkent, with the explanation hidden in a spoiler.
    `next_channel_question()` picks a random English subject, then an
    unposted question; `telegram_question_posts` records every post, so no
    question repeats. New questions join the rotation automatically, and it
    stops when the bank is empty.
  - Slots are claimed in `system_settings`. The Vercel schedule
    `telegram-question-weekly` and the pg_cron tick can both fire; only one posts.

## @fclaudeautomationbot (publishing bot)

Only Telegram user ids in `TELEGRAM_AUTOMATION_ADMIN_IDS` can use it.

- Send any text, or a photo with a caption: you get an exact preview and
  buttons to publish now, schedule (next 10:00 / 18:00) or cancel.
- Up to three link buttons: put `[Label](https://…)` lines at the end.
- `/schedule 12 2026-12-20 18:00`, `/queue`, `/cancel 12`, `/stats`,
  `/quiznow`.
- Posts that look Uzbek or use Cyrillic are refused: the channel is English
  only.
- Scheduled posts are published by `/api/telegram/tick`, called every five
  minutes by the Supabase pg_cron job `focused-telegram-tick`. The tick also
  points the bot's webhook at production if it ever drifts.

## Release announcements with a screenshot

`.github/workflows/announce-update.yml` runs on every push to `main`. If the
merged pull request's body contains this block, it waits for the Vercel
production deployment, screenshots the page and posts it to the channel
through the publishing bot:

```
<!-- telegram-announce
path: /exam-prep/igcse
---
IGCSE Biology now covers all seven units, with lessons and worked answers.
-->
```

The workflow proves who it is with a GitHub OIDC token (no stored secret);
`/api/telegram/announce` accepts only this workflow on `main`, bound to the
commit, once per commit.

## Settings

Vercel (Production, Sensitive):

| Variable | Value |
| --- | --- |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET` | official bot (already set) |
| `TELEGRAM_AUTOMATION_BOT_TOKEN` | publishing bot token from BotFather |
| `TELEGRAM_AUTOMATION_WEBHOOK_SECRET` | 32+ random letters, digits, `-` or `_` |
| `TELEGRAM_AUTOMATION_ADMIN_IDS` | comma-separated Telegram user ids |
| `TELEGRAM_TICK_SECRET` | 32+ random characters |

Supabase SQL editor, once, with the same value as `TELEGRAM_TICK_SECRET`:

```sql
select vault.create_secret('<the TELEGRAM_TICK_SECRET value>', 'telegram_tick_secret');
```

After a redeploy, the first tick registers the publishing bot's webhook and
commands. Update the official bot's command list with
`node scripts/setup-study-bot.mjs --apply` (needs `TELEGRAM_BOT_TOKEN`).

The tick is silently skipped when either side of the secret is missing: the
pg_cron function returns early when the Vault secret is absent, and the route
answers 401 when `TELEGRAM_TICK_SECRET` is absent or different. Check both after
any environment change; without them there is no daily catch-up, no question
rotation backup and no scheduled publishing-bot posts.
