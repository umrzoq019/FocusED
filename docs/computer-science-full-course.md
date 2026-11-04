# Cambridge 9618 course extension — source review and guarded cloud publication

The existing Chapter 1 course is now authored as **Computer Science 9618 · Cambridge AS & A Level**. This extends the same course/subject rather than creating another course. The stable key remains `cambridge-9618-information-representation`, and the course ID remains `d6a4494d-5dfb-89fe-bd82-80c7a0770745`. The first three unit keys and first five lesson keys, their original teaching, and existing learner progress links remain intact.

The authoring covers all 20 numbered chapters and 44 numbered sections in the [official Cambridge 9618 syllabus for 2027–2029, version 2](https://www.cambridgeinternational.org/Images/721397-2027-2029-syllabus.pdf), checked on 20 October 2026. The section-to-lesson index and assessment mapping are in `content/cambridge-computer-science-coverage.mjs`. These mappings make scope inspectable; they are not publisher accreditation or evidence that a learner can already solve every examination application.

The 20 chapters appear as 22 ordered units because Chapter 1 retains its original three separate units. The source contains 35 teaching lessons, 105 separate answered question-bank records and 93 unit flashcards. The lesson reader also extracts 115 answered recall prompts and 73 worked-example sections from the teaching itself; those are not counted as additional unique question-bank records. There are 34 bounded teaching figures, including bit fields, process/communication flows and real connected logic-gate SVG figures. Text circuit connections explain the cyclic SR memory arrangement separately from the combinational diagrams.

Teaching includes worked binary/BCD/overflow/storage calculations; network design; device operations and control; CPU cycles, ports and two-pass assembly; data protection and integrity; ethics/ownership; normalisation and SQL; arrays, ADTs, algorithms, structured programming and lifecycle/testing; user-defined types, organised files and signed floating point; communication protocols, parallel architectures, adders/K-maps/flip-flops; scheduling, translation/grammar/RPN; encryption/TLS/certificates/quantum key distribution; Dijkstra/A* and machine learning; search/sort/complexity, executable ADTs and recursion; paradigms, exceptions and practical integration.

Paper 2 preparation uses explicit pseudocode. Paper 4 preparation includes eleven executable Python blocks, culminating in a complete console results reporter with file validation, object records, insertion sorting, exact-code searching and testing evidence. The source accurately identifies the 150-minute, 75-mark practical, its permitted Python/Java/Visual Basic .NET console languages and the exclusion of low-level/declarative programming from that component. It does not claim separate complete Java and VB.NET versions of the practical solutions. Learners choosing those languages must implement the same tasks in that environment. Official papers remain external publisher links. All teaching, tasks and solutions here are original FocusED material.

## Guarded publication

The guarded cloud import completed on **20 October 2026**. Its preservation wrapper verified 2,430 original rows, allowing only the six reviewed seed scope/name field changes. All six original users and both existing enrollments remain unchanged. No application deployment has been completed for this release; production browser checks remain pending.

The import inserted 19 prep units, 30 teaching materials, 81 answered question-bank records, 78 flashcards, 19 course chapters and 30 course lectures. Read-only `--check-cloud` verification then returned `complete: true` with zero missing records and zero pending guarded updates.

The importer appends the 19 later units and their missing stable resources with conflict-ignore inserts. It preserves existing lesson/question/card rows and their administrator edits. The six permitted scope/name field changes are limited to the original seed subject name, course name, description, metadata and two copies of the overview. `content/cambridge-computer-science-legacy.json` records the old seed values used as the comparison baseline; `scripts/lib/computer-science-upgrade.mjs` derives the exact proposed changes.

Each field updates only when its saved value still equals the old seed. A customised field remains unchanged and is reported as a preserved override. The final update uses compare-and-set filters at the database boundary, so a concurrent edit after preflight also wins. Parent/ownership conflicts and course-code collisions still fail preflight. The process is resumable and verifies missing rows and still-pending guarded changes after application. It never changes learner-owned enrollment, completion, note or score tables.

```text
node scripts/test-computer-science.mjs
node scripts/test-computing-practical.mjs
node scripts/test-international-prep.mjs
node scripts/seed-international-prep.mjs --computer-science
```

The final command is the offline preview and requires no cloud credentials. The completed cloud read-only verification used:

```text
node scripts/seed-international-prep.mjs --computer-science --check-cloud
```

The cloud publication command, applied within the preservation checks described above, was:

```text
node scripts/seed-international-prep.mjs --computer-science --apply
```

The complete source table totals are one subject, 22 prep units, 38 prep materials (35 lessons, one overview and two official links), 105 question records, 93 flashcards, one course, 22 course chapters and 36 lectures (overview plus 35 lessons). Existing depth/mastery workshops remain separate preserved resources and are not duplicated in these totals.

## Verification evidence

The seven Computer Science tests pass, covering original identity retention, the exact 44-section mapping, every lesson's worked examples and at least three real reader recall cards, valid figures, original arithmetic/RLE calculations and guarded migration behavior. The importer tests cover additive missing-unit imports, administrator overrides, progress references, concurrent edits and idempotent retries. All seven pre-existing international-import tests also pass.

The practical verification executes all eleven actual published Python blocks, with seven fixture groups: deterministic random/boundary searching and stable sorting; 1,500 queue operations plus empty/full/wraparound checks; linked-list and tree invariants; recursion and printed traversal; inherited/polymorphic objects; malformed/colliding/full/truncated file stores and rejected-write preservation; and a real standalone console reporter subprocess. File-domain defects found during review were corrected before the final passing run.

Existing computing mastery, focused depth/mastery, diagram and reader checks were rerun. The reader's expected total is now 121 published teaching lessons across all subjects, increased from 91 by the thirty new 9618 lessons. Regenerated browser metadata includes all 108 course-unit links and the thirty new lesson-order entries; ten navigation tests and five study-workspace tests pass, including the final 9618 chapter route and administrator ordering overrides. The course is now deployed at the existing Vercel address. Production browser checks verified the updated title, all 22 units, final practical lesson/reporter code/figure and 390px layout. Full deployment, fixture preservation and performance evidence is in [the release audit](premium-telegram-computing-release.md).
