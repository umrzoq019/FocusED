# Science and IB foundation continuation

This additive release contains **eight original FocusED lessons**, each with two worked examples, four answered checks and three shared flashcards. It adds **four clearly scoped native courses** and mirrors the same complete teaching bodies into examination preparation. It does not recreate missing textbook PDFs or claim complete AS/A Level Biology, IGCSE science or IB syllabus coverage.

| Course | Added teaching | Preparation destination |
| --- | --- | --- |
| AS Biology 9700: cell and molecule foundations | Cell structure, biological molecules, enzymes | Existing Biology subject and its three corresponding units |
| IGCSE Biology 0610: cell transport supplement | Cells, diffusion, osmosis and a quantitative investigation | Existing Biology subject's Book unit; original PDF row retained |
| IGCSE Chemistry 0620: atoms and equations supplement | Atoms, isotopes, ions, bonding and balanced equations | Existing Chemistry subject's Principles of Chemistry unit |
| IB Mathematics AA SL: foundation lessons | Sequences and sums; functions and inverses; polynomial differentiation and optimisation | One new IB foundation subject with three ordered units |

Native course enrolment retains the platform's normal flow. The importer does not enrol users, change accounts or permissions, modify schema, rename legacy subjects, move existing units, or replace existing materials. The unresolved legacy Biology PDF is retained for an administrator to repair when its original source is available; authored supplements are separate rows.

## Sources and original authorship

Official scope references checked on **4 November 2026**:

- [Cambridge AS & A Level Biology 9700, 2025–2027](https://www.cambridgeinternational.org/Images/664560-2025-2027-syllabus.pdf): AS topics 1–3.
- [Cambridge IGCSE Biology 0610, 2026–2028](https://www.cambridgeinternational.org/Images/697203-2026-2028-syllabus.pdf): selected cell structure and transport topics.
- [Cambridge IGCSE Chemistry 0620, official syllabus page](https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-chemistry-0620/): selected atomic structure, bonding and equation foundations; the page lists the 2026–2028 syllabus.
- [IB Diploma Programme mathematics subject briefs](https://www.ibo.org/programmes/diploma-programme/curriculum/mathematics/): selected Mathematics: analysis and approaches SL foundations. The pack makes no examination-format or complete-curriculum claim; students must check their own cohort's specification.

Sources establish scope. Lesson prose, examples, datasets, questions and answers are original FocusED teaching, with no textbook or past-paper reproduction. Science investigations describe reasoning and controls; practical work requires appropriate supervised laboratory procedures.

## Review and apply

All default commands run offline with no credentials:

```sh
node scripts/test-course-continuation.mjs
node scripts/seed-course-continuation.mjs
node scripts/seed-course-continuation.mjs --payload > /tmp/focused-course-continuation.json
node scripts/seed-course-continuation.mjs --links
```

`buildCourseContinuationPayload()` exports `requiredParents`, table rows and static native-course links. The payload contains 100 candidate rows: 1 subject, 3 units, 16 materials, 32 questions, 24 flashcards, 4 courses, 8 subtopics, 8 lectures and 4 course-to-preparation links. Material teaching bodies use the actual `prep_materials.url` field. Native lecture bodies use `course_lectures.content`, and are byte-identical to their preparation counterpart.

Existing AS/IGCSE subject IDs and unit-to-subject relationships are explicit prerequisites. A missing or moved prerequisite blocks the entire preflight. Seeded rows with changed structural parents also block it. Native identifiers use deterministic UUIDs, and other content uses the distinct `focused-continuation-v1` namespace. Existing rows with these IDs are preserved even when their titles or teaching have been edited; repeated application inserts zero rows after a complete release. No overwrite or delete is performed.

When using the optional service-role importer, `--check-cloud` is read-only and exits 2 if candidate rows are missing; `--apply` performs inserts only after all prerequisite and table reads finish. Both require `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in the local environment or `.env.local`. Inserts use conflict-ignore semantics, preserving edits racing the preflight. This SDK path spans several requests, so interrupted imports may retain earlier inserts; rerun to insert only the remainder. A database-side reviewed transaction can use the exported payload for atomic publication.

The browser's metadata-only `COURSE_PREP_LINKS` should include the output of `buildCourseContinuationLinks()`; do not import the teaching pack or Node crypto into a client bundle. Read-only verification should confirm all 100 stable rows and all prerequisite relationships after publication.

The tests exercise graph consistency, native/preparation body equality, stable UUIDs, source allowlisting, invalid-content rejection, missing/moved-parent blocking, read-error blocking before writes, conflict preservation, concurrent edits, idempotent reruns and independent science/mathematics calculations.

## Applied publication

On 4 November 2026, the reviewed database-side transaction published all 100 candidate rows. Read-only checks found every expected row and confirmed all 8 native lecture bodies equal their preparation bodies. Default lesson order 10 was assigned only to the new authored lesson rows; the original URL-less Biology PDF remains preserved. The 161 canonical international source lessons remained unchanged. No user enrollments, accounts or permissions were modified.
