# FocusED practice depth — 14 October 2026

This release deepens eight existing courses. It introduces no subjects, syllabus units, qualification routes or changes to the published 14-course/86-unit scope. The source pack contains 156 original question sets across all 52 units of the selected courses, together with 52 practice workshops. A set can contain several related subquestions; 156 counts the saved question records, not every subpart.

| Existing course | Existing units covered | New original question records | Practice workshops |
| --- | ---: | ---: | ---: |
| Cambridge 9709 AS Mathematics, Pure Mathematics 1 + Statistics 1 | 13 | 39 | 13 |
| Cambridge 9709 A2 Mathematics, Pure Mathematics 3 + Statistics 2 | 14 | 42 | 14 |
| AP Calculus AB | 8 | 24 | 8 |
| AP Calculus BC | 10 | 30 | 10 |
| IELTS Academic Listening | 1 | 3 | 1 |
| IELTS Academic Reading | 1 | 3 | 1 |
| IELTS Academic Writing | 3 | 9 | 3 |
| IELTS Academic Speaking | 2 | 6 | 2 |
| Total | 52 | 156 | 52 |

Cambridge practice covers every existing P1/S1/P3/S2 unit in its released order. Questions include complete algebraic steps, exact answers, domain restrictions, model assumptions and interpretation. AP AB and BC use distinct new prompts even in their shared units; BC practice includes integration by parts, partial fractions, improper integration, Euler updates, logistic growth, Cartesian arc length, parametric/polar/vector reasoning and convergence/Taylor error work within the already published units.

The IELTS material contains three original transcript drills, three original reading passages with evidence-based answer explanations, nine complete Writing models meeting the relevant 150/250-word minimums, and six Speaking recording/review sets. Listening drills are explicitly labelled as text rather than audio mocks. Writing and Speaking feedback follows the named assessment criteria but makes no band prediction. Sample spoken wording cannot assess pronunciation or spontaneous delivery.

The workshop in each unit explains method selection, presents a worked task, provides an independent task and a self-check, and supplies review guidance. Every one of the 45 mathematics workshops includes an explicit TeX relationship for typeset fractions, limits, integrals or other unit-specific notation. All 45 render with KaTeX without parser/strict-mode errors. The same tasks appear separately in the question bank so learners can practise without reading a whole workshop. This deliberate reuse is not counted as additional unique questions. Suggested practice times are learning guidance, not official exam timing.

## Official papers and reuse

`content/official-paper-catalog.mjs` exposes 18 external resources. Ten are actual released past-paper resources: four Cambridge 9709 May/June 2024 papers (11,31,51,61) and the released AP Calculus AB/BC free-response sections for 2024, 2025 and 2026. Eight are samples: four Cambridge 2020 specimens and four IELTS skill-specific sample collections. Each applicable paper links to its official mark scheme/scoring guidelines. Speaking has no single answer key. IELTS sample tasks are not represented as administered past exams; AP FRQs are not represented as complete multiple-choice papers.

Resources are paper-wide: `unitKeys: []` avoids inventing question-level topic mappings. Topic-wise original practice is available separately in all 52 current units. Catalog metadata records the source, publisher, verification date and access/reuse notes. All paper, mark-scheme and sample links passed HTTP metadata checks on 14 October 2026. Across 39 unique catalog URLs, 38 returned HTTP 200 to native HEAD; the Cambridge help policy returned an automated-access 403 but its full policy text was independently available through web retrieval. This is recorded as a policy-access limitation, not hidden as a passed native request.

The catalog links to official material; it does not store, extract, adapt, embed or send official paper text to automated checking. Cambridge explicitly [does not permit website republication of past papers](https://help.cambridgeinternational.org/hc/en-gb/articles/203544371-Can-I-reproduce-Cambridge-past-examination-papers-on-the-school-s-website-my-website). College Board's [permission request policy](https://privacy.collegeboard.org/copyright-trademark/request-form) restricts reuse, including generative-AI uses. The [IELTS copyright statement](https://ielts.org/legal/ielts-copyright-and-trade-mark-statement) limits the website material to personal, non-commercial use without written permission for other uses. Public access does not grant FocusED a republication licence. Original FocusED content is clearly labelled separately.

Official scope/catalog sources: [Cambridge 9709 past papers](https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-mathematics-9709/past-papers/), [AP Calculus AB released FRQs](https://apcentral.collegeboard.org/courses/ap-calculus-ab/exam/past-exam-questions), [AP Calculus BC released FRQs](https://apcentral.collegeboard.org/courses/ap-calculus-bc/exam/past-exam-questions), [IELTS Academic samples](https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test).

## Publication and verification

The new importer creates only `prep_questions`, `prep_materials` and `course_lectures` records. It first checks every existing subject, unit, course and course-subtopic parent against the released deterministic identifiers. Missing/moved parents or moved existing depth records stop publication before writes. Existing content is preserved even if an administrator has edited it. Conflict-ignore inserts retain concurrent existing records; partial imports can resume without replacing prior text. No user records, schema, roles, settings or course metadata are updated.

Commands:

```text
node scripts/seed-focused-depth.mjs
node scripts/test-focused-depth.mjs
node scripts/seed-focused-depth.mjs --check-cloud
node scripts/seed-focused-depth.mjs --apply
```

The first two commands are offline. Cloud commands enforce the known project hostname and use server-only credentials from `.env.local`; never put those credentials into browser code or logs. The apply command is a deliberate cloud mutation and must be coordinated with the main release verification.

The release import was applied to the intended cloud project, and the subsequent read-only check confirmed all 156 question records, 52 preparation workshops and 52 corresponding course lessons present, with zero missing depth records. The existing 14 courses and 86 units were retained; no subject, unit, original member or administrator-edited record was replaced. The international library now has 505 answered practice records and 138 teaching/workshop resources; corresponding course-lesson copies and reused exercises are not additional unique content. See [the release audit](study-and-assessment-release.md) for production-browser and final-cleanup evidence.

Nine local tests pass: complete scope/IDs and parent links, incomplete/duplicate/non-original rejection, full IELTS model lengths and limitations, all 45 mathematical relationships render without KaTeX errors and reach saved workshops, official-resource distinctions, read-before-write parent validation, preservation of administrator bodies, resumable imports/concurrent insert preservation, and independent numerical checks of representative multi-step solutions. Automated checks do not constitute an examiner endorsement or replace a later specialist content review.
