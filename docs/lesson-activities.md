# Interactive lesson checks

Authors can insert a multiple-choice check directly in a lesson using an `activity` fenced block. The reader displays a question, keyboard-accessible answer choices and an explanation after the learner checks their answer. A learner can retry; these checks do not issue an exam score or save results. Answers reset when leaving the reading view or changing lesson/account.

````text
```activity
{"type":"mcq","title":"Check your understanding","question":"What is 2 + 2?","options":["3","4","5"],"correctIndex":1,"explanation":"Adding two pairs gives four."}
```
````

`correctIndex` is zero-based. A check must have 2–5 distinct, nonempty choices and a nonempty question and explanation. The optional title is limited to 160 characters, question to 1,200, each choice to 600, explanation to 3,000, and the whole JSON block to 12,000. Invalid or incomplete blocks are displayed as ordinary code so an editor can recover the original content; use the preview before publishing to avoid exposing an invalid block's answer key. Content is rendered as escaped text with the reader's existing safe inline math and formatting rules.

The activity is authored material, not an AI-generated assessment or certified exam question. `node scripts/test-lesson-activity.mjs` covers validation, source preservation, accessibility markup, feedback and retry; `node scripts/test-lesson-reading.mjs` checks the reader and existing lesson formats.
