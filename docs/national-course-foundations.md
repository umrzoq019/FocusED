# Uzbek national preparation courses

This pack adds three clearly scoped original Uzbek preparation tracks: national Mathematics foundations, Ona tili reading/writing foundations, and CEFR/Multilevel reading/writing foundations. Each has three lessons, two worked examples per lesson, six explained questions, three flashcards, two interactive checks and a visual step map. The mathematics lessons also include explicit interactive fraction, linear-function and right-triangle models.

The total is **9 lessons, 18 worked examples, 54 answered questions, 27 shared cards and 18 interactive checks**. These tracks teach a selected foundation sequence rather than a full national syllabus, full literary reading list, complete four-skill Multilevel course or official exam paper. Existing school textbook and specification links remain separate references.

## Scope and authorship

The source links in `content/national-course-foundations.mjs` are current BMB Mathematics/Ona tili specifications, the new Multilevel writing-task document, and the 2026/27 admission guidance, checked on 5 November 2026. They define scope; lesson prose, examples, datasets, short passages, questions and worked answers are FocusED originals. No textbook or proprietary question bank is reproduced.

Specification edition years remain `null` where the document does not establish one. Dates embedded in upload URLs are not treated as edition evidence. The Multilevel PDF was independently downloaded and inspected with `pdftotext`: approximately 50 words for the informal email, 120–150 for the formal email, 180–200 for the online text, and 60 minutes for the overall Writing section. Lesson excerpts are clearly identified as instructional excerpts rather than full-length official responses.

All three subjects use the existing native `DTM` preparation route, while course titles and `metadata.certification` identify the precise national-certificate/Multilevel track. This avoids adding an unsupported exam type or changing the database schema.

## Stable publication contract

`buildNationalFoundationPayload()` exports `version`, `scope`, an empty `requiredParents` object, `tables`, `courseLinks` and `courseCards`. All parents are new rows in this pack. The 135 candidates are inserted in this order:

| Table | Rows |
| --- | ---: |
| prep_subjects | 3 |
| prep_units | 9 |
| prep_materials | 18 |
| prep_questions | 54 |
| prep_flashcards | 27 |
| courses | 3 |
| course_subtopics | 9 |
| course_lectures | 9 |
| course_prep_subjects | 3 |

Text preparation materials use the actual `prep_materials.url` field with `sort_order:10`. Native lecture bodies are byte-identical to their preparation counterparts. Each source link is a separate material row. Preparation IDs use `focused-national-foundations-v1`; native IDs are deterministic UUIDs. Shared cards have `user_id:null` and retain the existing enrollment/RLS rules.

The preflight reads every target table before any SDK insertion. Existing rows are preserved even if an administrator changed their names or teaching. A moved structural parent or conflicting course-to-subject mapping blocks the run. Inserts use conflict-ignore semantics, so a teacher edit racing the preflight is not replaced. Repeating a complete import inserts zero rows. An SDK interruption can leave earlier inserts; rerunning inserts only the remainder. Root can instead publish the reviewed payload inside one guarded database transaction.

The importer does not create accounts, enroll learners, change permissions/RLS, update an original course or delete attachments. Cloud publication is a separate step; this document by itself does not claim that it has been applied.

## Offline review and browser metadata

```sh
node scripts/test-national-foundations.mjs
node scripts/seed-national-foundations.mjs
node scripts/seed-national-foundations.mjs --payload
node scripts/seed-national-foundations.mjs --links
node scripts/seed-national-foundations.mjs --cards
```

Default and export commands use no credentials or network. `--check-cloud` is read-only and exits 2 when candidate rows are missing; `--apply` requires configured server credentials and inserts missing rows only. Private keys are never included in payloads or output.

`buildNationalFoundationLinks()` supplies static native-course→preparation metadata. `buildNationalFoundationCards()` supplies compact browser-safe titles, scope, counts, exact parent identifiers, `firstUnitId`, `studyHref` and `courseHref`; generate its output into a browser metadata module rather than importing the Node UUID builder into a client bundle. Tests cover graph consistency, native/preparation body equality, actual renderer block contracts, malformed content, source allowlisting, complete preflight failure, preserved edits, moved parents, concurrent edits, interrupted reruns, independent mathematics and offline operation.
