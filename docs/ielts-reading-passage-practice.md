# Original IELTS Academic Reading passage practice

Prepared 28 October 2026. This source is a single original fictional passage with 12 subquestions. It is not an official IELTS paper, a complete 40-question mock, a band prediction or material copied from Engnovate or another preparation site.

Published and read back on 30 October: one new native row each in `prep_questions`, `prep_materials` and `course_lectures`; subsequent preflight finds all three and no missing rows. Existing reviewed IDs were absent before insertion, so no existing content was replaced. Twelve focused content/import tests and the integrated 25-test lesson-reader suite pass. The existing live reader can display these cloud records; the heading-grouping UI follow-up is tracked separately.

## Scope and placement

“Shade on the walk to school” contains four labelled paragraphs about a fictional tree-planting comparison. It develops only the existing IELTS Academic Reading unit, **Reading: evidence, claims, headings and completion** (`reading-evidence`). It adds no course, subject or syllabus topic.

The set contains four heading matches, four True / False / Not Given statements and four one-word sentence completions. The worked answers reference specific paragraphs and explain why a statement agrees, contradicts or lacks support. The passage distinguishes association from causal evidence, differences between routes and the limits of the measurements.

The native course lesson and preparation material contain 12 validated activity blocks with immediate explanations through the existing lesson reader. Completion items are explicitly presented as multiple choice in that instructional lesson. The separate native practice-bank row contains the entire passage, task instructions and 12 questions for written answers, with the worked key available through the existing answer-reveal controls. The bank therefore receives **one set row containing 12 subquestions**, not 12 independent passages or mocks. The activities do not save or assign an IELTS score.

## Review corrections

Independent review checked each answer against the complete passage. The completion questions now follow the supporting information in passage order: volunteers → thermometers → afternoon → maintenance. The singular `afternoon` is present verbatim in paragraph B, so it satisfies the stated one-word-from-the-passage limit. A vague canopy-cost statement was replaced by an exact planting-cost claim, which the passage neither supports nor contradicts; the separate maintenance budget does not establish a planting cost. The paragraph-D heading explanation identifies its distractor by meaning rather than the ambiguous label “Heading A”.

The heading key is ii, iii, iv, v; the unsupported claim that a single cause was established is the unused heading. The statement key is False, True, Not Given, True. The sentence-completion key is volunteers, thermometers, afternoon, maintenance.

## Release and data safeguards

The additive importer creates only these existing-schema records when their reviewed IDs are absent:

| Table | New rows | Content |
| --- | ---: | --- |
| `prep_questions` | 1 | Entire original passage-practice set and worked key |
| `prep_materials` | 1 | Interactive instructional workshop in the existing Reading unit |
| `course_lectures` | 1 | Matching ordered lesson in the existing Reading course/subtopic |

Before inserting, the importer verifies exact existing subject, unit, course and subtopic associations. It rejects unchecked source payload changes and moved child records. Inserts use `onConflict: 'id', ignoreDuplicates: true`; an administrator-edited existing row is retained in full, and a concurrently inserted row with the same ID is preserved. Postflight checks confirm that the expected IDs exist under their expected parents and that rows present before the import have not changed. A partial write error is reported and a retry adds only still-missing rows. These three inserts are not a database transaction; concurrent parent/content changes are detected and reported for inspection rather than overwritten.

No schema, account, authentication, RLS, provider, media download or paid service is added. The CLI guards the existing Supabase project and requires a server-only service-role key loaded privately from the existing configuration. Preview requires no credentials and performs no cloud access.

```powershell
node scripts/test-ielts-reading.mjs
node scripts/seed-ielts-reading-practice.mjs
```

Future root-controlled publication, after the activity-capable reader is verified live:

```powershell
node scripts/seed-ielts-reading-practice.mjs --check-cloud
node scripts/seed-ielts-reading-practice.mjs --apply
node scripts/seed-ielts-reading-practice.mjs --check-cloud
```

This preparation pass does not publish or run those cloud commands. Native production access, activity interaction and lesson ordering remain release checks for the publishing agent.

## Validation and references

The focused offline suite verifies all answer keys against independently chosen evidence, exact completion-word forms/order, the explicit practice-only labels, native reader/activity parsing, parent guards, payload bounds, insert-only behavior, idempotency, administrator preservation, partial failures, concurrent edits, missing postflight records and the no-credentials CLI preview.

Format and task conventions were checked against the [official IELTS Academic Reading format](https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-reading) on 28 October 2026. The short instructional set does not claim full-length test conditions. The importer follows the current [Supabase upsert documentation](https://supabase.com/docs/reference/javascript/upsert). The [Supabase changelog](https://supabase.com/changelog) was checked the same day; the upcoming legacy TLS-cipher deprecation does not require changing this pinned modern Node/Supabase import path.
