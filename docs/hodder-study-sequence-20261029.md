# Hodder-led Further Mathematics study order

Reviewed 29 October 2026. The user's requested board remains **Cambridge International 9231, 2026–2027 syllabus v3**. Hodder's teaching order is a study path; syllabus reference numbers and examination requirements remain Cambridge's. This change reproduces no textbook teaching, exercises, answers or artwork.

## Sources checked

The publisher now trades as Hachette Learning. Its live product pages identify the four 2018 paperbacks and their corresponding Boost editions:

| Component | Paperback ISBN | Publisher page | Publisher-attributed digital contents |
| --- | --- | --- | --- |
| Further Pure 1 | 9781510421783 | [Hachette Learning](https://www.hachettelearning.com/mathematics/cambridge-international-as-a-level-further-mathematics-further-pure-mathematics-1) | [Hachette title on BlinkLearning](https://www.blinklearning.com/coursePlayer/curso2.php?idcurso=2449176), digital ISBN 9781510422001 |
| Further Pure 2 | 9781510421790 | [Hachette Learning](https://www.hachettelearning.com/mathematics/cambridge-international-as-a-level-further-mathematics-further-pure-mathematics-2) | [Hachette title on BlinkLearning](https://www.blinklearning.com/coursePlayer/curso2.php?idcurso=2446616), digital ISBN 9781510422049 |
| Further Mechanics | 9781510421806 | [Hachette Learning](https://www.hachettelearning.com/mathematics/cambridge-international-as-a-level-further-mathematics-further-mechanics) | [Hachette title on BlinkLearning](https://www.blinklearning.com/coursePlayer/curso2.php?idcurso=2444116), digital ISBN 9781510422087 |
| Further Probability & Statistics | 9781510421813 | [Hachette Learning](https://www.hachettelearning.com/mathematics/cambridge-international-as-a-level-further-mathematics-further-probability-statistics) | [Hachette title on BlinkLearning](https://www.blinklearning.com/Cursos/c2444136_Cambridge_International_AS_%26_A_Level_Further_Mathematics_Further_Probability_%26_Statistics.php), digital ISBN 9781510422124 |

The publisher pages verify title, authorship and edition identifiers; the public Hachette-attributed digital indexes verify sequence. The [publisher's FP1 exercise supplement](https://media.hachettelearning.com/media/medialibraries/hodder/answers-and-extras/maths/9781510421783/421783-cambridge-pure-maths-answers.pdf) independently confirms the same edition and chapter numbers. Its questions and answers are not imported. Unlicensed third-party textbook copies were not used as the implementation source.

## Mapping the existing 24 FocusED units

The book and FocusED do not have identical chapter boundaries. The safe change preserves every existing unit, content record, saved activity, course mapping and question association. FP1 follows first introduction in the book:

| Study position | Existing stable unit key | Cambridge reference | Book correspondence |
| --- | --- | --- | --- |
| 1 | `fp1-matrices` | 1.4 | Chapters 1 and 6: initial matrix/transform work; revisit inverse/determinant work after position 6 |
| 2 | `fp1-summation` | 1.3 | First part of chapter 2, series |
| 3 | `fp1-induction` | 1.7 | Later part of chapter 2, inductive proof |
| 4 | `fp1-polynomial-roots` | 1.1 | Chapter 3, polynomial roots |
| 5 | `fp1-rational-graphs` | 1.2 | Chapter 4, rational-function graphing |
| 6 | `fp1-polar` | 1.5 | Chapter 5, polar form |
| 7 | `fp1-vectors` | 1.6 | Chapter 7, vectors |

This is a consolidated study path, **not an exact seven-chapter replica**. No extra or empty unit is created to imitate the book. The existing matrices lesson already includes operations, transformations, determinants and inverses; the study guide explicitly tells learners when to return to its second part. The existing equilibrium unit similarly combines the book's separate moments and centre-of-mass chapters.

FP2's relative order already matches its digital index: hyperbolic functions, matrices, differentiation, integration, complex numbers, differential equations. Mechanics already progresses from projectile work through equilibrium, circular motion, elasticity, variable-force motion and momentum; Statistics already has the same five-domain progression. These seventeen unit orders are unchanged. Other A-level Cambridge subjects still require their own edition-specific order audit; no unrelated subject or board is reordered in this release.

## Implementation and release guards

- Source `FURTHER_MATH_SYLLABUS_UNITS` retains the original official-domain order; `FURTHER_MATH_SUBJECT.units` exposes the teaching order with contiguous positions 1–24.
- Both the preparation library (`prep_units.ord`) and enrolled course outline (`course_subtopics.ord`) change together: seven order fields per table.
- The two original syllabus-overview records receive the revised sequence and consolidation note only when their old original text matches exactly. They retain their original polynomial-unit parents. No lecture is reparented, no progress identity changes, and ordinary lesson/checkpoint order stays intact.
- The generic importer honors an explicit, validated `overviewUnitKey` so re-running a seed cannot move the existing overview/resources to the new first unit. It remains insert-only unless a separate reviewed upgrade is provided.
- The release script is offline by default and **never mutates cloud data itself**. `--backup` reads only and writes an ignored local snapshot. `--sql` emits one transaction with row locks, old/new-value checks, parent guards, a 5-second lock timeout and 30-second statement timeout. Any changed target order or edited overview aborts the whole SQL transaction; unrelated administrator content edits remain preserved.

Commands after source integration:

```text
node scripts/release-further-math-study-order.mjs
node scripts/release-further-math-study-order.mjs --check-cloud
node scripts/release-further-math-study-order.mjs --backup
node scripts/release-further-math-study-order.mjs --sql
```

Review and execute the emitted SQL with the connected project only after the backup/preflight. Then run `--check-cloud` again: pending must be zero and the `unchangedContentFingerprint` must equal the backup fingerprint. The fingerprint covers all source-owned records of this course after excluding only the sixteen intended fields. No profiles, sessions, enrollments, account permissions, provider settings or private documents are in the SQL.

## Validation and current status

Offline checks pass: six new sequence/identity/CAS/fingerprint/SQL tests; seven existing Further Mathematics tests; seven generic international-import tests; three existing checkpoint tests. Existing source questions, answers, diagrams, flashcards and lesson bodies are preserved byte-for-byte. The new tests are included in the existing `test-further-mathematics.mjs` suite, so the normal CI command runs them.

**Cloud applied and verified, 29 October.** The reviewed transaction changed the fourteen ordering fields and two original overview fields. Readback reports `pending: 0`; the unchanged-content fingerprint before and after is `89afb4dd197927117388cf0f1163bce799d20416d9b96a42c27670a4c6579fb4`. The ignored pre-change backup is `.codex-temp/further-math-study-order-2026-10-29T13-49-51-472Z.json`. All 24 source units and their associated source records remain present. UI release evidence is recorded separately in [the live study UI audit](study-ui-live-20261029.md).

One initial transaction safely aborted before writes because a PowerShell text pipeline changed embedded LF text literals to CRLF. Regenerating through Node's filesystem API preserved the exact text bytes; the compare-and-set guards then succeeded. For future releases, save emitted SQL directly through Node and transfer it as JSON-escaped text rather than piping literal source text through shell formatting.
