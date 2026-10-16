# University directory and matching — 16 October 2026

The revised directory contains 30 reviewed institutions across 11 destinations. The original five institution IDs and 22 fact IDs remain intact. The importer adds 25 missing universities and 80 missing source records when run against the previously verified five-institution catalog. It never updates an existing institution or existing fact, including unpublished administrator edits.

The directory is deliberately described as a starting point. Its current selection is concentrated among well-known research universities; it is not a complete world directory or a balanced list of admission options. No university is labelled a safety choice, and no individual admission or scholarship probability is computed.

## What students can use

- Search by name, location, description or catalog subject; filter by destination and subject.
- Sort by institution name, explained preference matches, or a selected ranking provider and edition. Ranking comparisons use one table at a time; missing ranks appear last.
- Open a university to read its overview, application planning notes, fee and funding guidance, preference checks and dated source records. Existing administrator-authored fields are displayed as catalog notes.
- Compare up to three institutions and save choices to the existing private application workspace. Draft preference and shortlist changes still require an explicit save.
- Explore degree areas from eight activity interests. The results expose the actual selected interests and a practical exploration task. This is a transparent rule-based exploration aid, not a psychometric assessment or an eligibility decision.

## Matching rules

Country checks compare complete destination names after applying a small explicit alias map, including US/USA and UK. They do not use substring matching. Subject checks compare complete subject categories and explicit synonyms such as CS/computer science and maths/mathematics. A missing subject tag is an open research question, not proof that a degree is unavailable.

Budget checks require a sourced numeric annual total in the user's currency and, when supplied, the intended starting year. Tuition alone never confirms a full annual budget. Ranged totals are not reduced to their lower bound. There is no automatic currency conversion, automatic scholarship deduction or claim of an individual financial-aid award. Funding eligibility, exact degree prerequisites, qualification equivalencies and admission likelihood remain to be checked.

The separate existing AI journey planner remains a planning assistant. This revision does not convert its suggestions into verified institutional data or admission decisions.

## Primary sources

[QS's 2027 table](https://www.topuniversities.com/qs-top-uni-wur) supplies the edition, institutional ranks and destination values. Joint ranks retain the `=` marker. Rank data were checked on 16 October 2026; source records retain their original verification dates when already present.

Each new institution has its own official undergraduate admissions source in `content/university-directory.mjs`. Examples that inform the practical differences between application routes include [Cambridge's application guide](https://www.undergraduate.study.cam.ac.uk/apply), [UCL's undergraduate application guide](https://www.ucl.ac.uk/study/prospective-students/undergraduate/how-apply), [Berkeley's application guide](https://admissions.berkeley.edu/apply-to-berkeley/), [TUM's application portal](https://www.tum.de/en/studies/application), [HKUST's international qualification requirements](https://join.hkust.edu.hk/admissions/international-qualifications), [UBC's application guide](https://you.ubc.ca/applying-ubc/) and [Tokyo's undergraduate admission routes](https://www.u-tokyo.ac.jp/en/prospective-students/undergraduate_admissions.html).

Two additional official cost sources are included: [MIT's 2026–2027 cost and aid guidance](https://mitadmissions.org/afford/cost-aid-basics/access-affordability/) and [Harvard's 2026–2027 cost and aid guidance](https://college.harvard.edu/financial-aid/how-aid-works). Harvard's published cost range retains its range and additional insurance caveat. Other new institutions do not receive invented tuition totals or admission rates.

## Import and verification

`node scripts/seed-university-facts.mjs` previews the local directory without connecting to the database. `--check-cloud` is read-only. `--apply` inserts missing universities, then missing fact IDs with duplicate IDs ignored. Existing exact normalized names with another ID are reused to avoid duplicate institutions. Reassigned fact IDs and duplicate existing institution names stop the import for review. No migration is needed.

The importer does not run on page load, does not delete old records and does not use the historical destructive `supabase/seed_universities.sql` seed. The client continues to read the cloud catalog and published source records; administrator edits and future source publication remain dynamic.

Local verification: directory and matching tests 10/10, actual catalog component tests 6/6, and applicant workspace tests 23/23 passed. These cover imports preserving renamed and unpublished edits, provider-specific ranking order, missing-data treatment, exact country/subject rules, explicit save behaviour and visible course requirements.

The guarded cloud import completed on 16 October 2026 at 01:52 UTC. Readback confirms 30 institutions and 102 source records, including all 25 new institutions and 80 new facts. The five original institution rows and 22 original fact rows remain unchanged in full. No institution or fact is missing from the reviewed import. Evidence is recorded in the ignored local report `.codex-temp/university-directory-import-results.json`.

Signed-in native desktop and mobile verification passed all six checks against the fresh optimized application build from source `50efc954b289b68262615b58c9d8e70841df0745`. The real username form returned a native session and opened the hub. Checks confirmed source-specific ranking and alphabetical sorting, imported university guidance and official links, explained degree-area exploration, saved matching preferences, a saved shortlist surviving a real refresh, and usable mobile details without horizontal overflow. No runtime errors occurred.

The `scripts/verify-university-catalog.mjs` helper used one guarded disposable student and removed its native identity, profile and private university workspace after testing. Readback confirmed fixture cleanup and preservation of all six original member records. The final report is `.codex-temp/university-catalog-native-results.json`; desktop and mobile captures were reviewed. Two preliminary attempts exposed test-harness hydration and wrapped-select locator issues; correcting the helper was sufficient, with no runtime change required. The helper runs only with an exclusive browser slot using `--run-app-ready`; it does not deploy the application.
