# University admissions enrichment · 27 October 2026

## Scope

31 additive institution-sourced records cover 10 existing university identities: MIT, Harvard, Oxford, Cambridge, ETH Zurich, NUS, UBC, Toronto, Melbourne and HKU. They add route-specific academic requirements, language requirements, application dates, scholarship eligibility and subject/fee-status-dependent tuition. All records retain the official URL, exact policy/cycle period, checked date and scope notes. No existing catalog descriptions or administrator edits are replaced. This does not make every directory profile comprehensive.

The new university-details source sections show **all** published admissions/aid guides instead of collapsing each metric into one link and hiding its explanation. Applying, costs/funding and statistics have separate sections. Multiple historical periods and QS/THE provider records remain distinct. The public catalog remains paginated; no applicant data or extra full-directory browser download is introduced.

## Important interpretation details

- Oxford's 15 October 2026 deadline for 2027 entry is already past. The record says so and gives next stages only for existing applicants.
- Toronto's Pearson nomination and admission-application deadlines are past. The 6 November scholarship/document deadline applies to applicants who completed those earlier stages.
- NUS's International A-Level page still references 2026 results. Its snapshot is explicitly labelled 2026 and tells users to re-check the next cycle; no 2027 deadlines are inferred.
- Cambridge's 2027 international fees differ by subject, and College fees/living costs are additional. ETH publishes semester fee groups. HKU's 2027/28 non-local fees differ by faculty/programme. These ranges have **null numeric values**, so budget matching cannot present a false exact total.
- NUS's scholarship requires the MOE Tuition Grant, whose three-year work obligation still applies to international students. The aid note makes that condition visible.
- Language scores are conditional requirements for specified routes. They are not admission guarantees or universal eligibility rules, and IELTS does not replace Harvard/MIT academic testing requirements.
- No employment, sustainability or acceptance statistics were invented. Existing rankings and institutional figures are retained with their original source periods.

## Primary sources

| Institution | Official sources used |
| --- | --- |
| MIT | [First-year deadlines](https://mitadmissions.org/apply/firstyear/deadlines-requirements/), [tests and scores](https://mitadmissions.org/apply/firstyear/tests-scores/) |
| Harvard | [First-year application](https://college.harvard.edu/index.php/admissions/apply/first-year-applicants), [international applicants and aid](https://college.harvard.edu/index.php/admissions/apply/international-applicants) |
| Oxford | [2027 timeline](https://www.ox.ac.uk/admissions/undergraduate/applying/admissions-timeline), [English language](https://www.ox.ac.uk/admissions/undergraduate/applying/for-international-students/english-language-requirements-visas), [Reach Oxford](https://www.ox.ac.uk/admissions/undergraduate/fees-and-funding/oxford-bursaries-and-scholarships/reach-oxford) |
| Cambridge | [International qualifications](https://www.undergraduate.study.cam.ac.uk/international-students/international-entry-requirements), [English/entry requirements](https://www.undergraduate.study.cam.ac.uk/apply/before/entry-requirements), [2027 fees](https://www.undergraduate.study.cam.ac.uk/international-students/international-fees-and-costs), [international funding](https://www.undergraduate.study.cam.ac.uk/international-students/financial-support) |
| ETH Zurich | [Non-Swiss certificate applications](https://ethz.ch/en/studies/bachelor/application/non-swiss-matriculation-certificate/how-to-apply.html), [German language](https://ethz.ch/en/studies/bachelor/application/non-swiss-matriculation-certificate/language-requirements.html), [official tuition/semester fees PDF](https://ethz.ch/content/dam/ethz/main/education/finanzielles/files-en/tuition-fees.pdf) |
| NUS | [International A Levels](https://www.nus.edu.sg/oam/admissions/international-qualifications-for-foreigners/international-qualifications/international-a-level), [International Undergraduate Scholarship](https://nus.edu.sg/oam/scholarships/scholarships-for-freshmen-singapore-permanent-residents/nus-international-undergraduate-scholarship) |
| UBC | [2027 dates](https://you.ubc.ca/applying-ubc/dates-deadlines/), [English standard](https://you.ubc.ca/applying-ubc/requirements/english-language-competency/), [International Scholars](https://you.ubc.ca/financial-planning/scholarships-awards-international-students/international-scholars) |
| Toronto | [International qualifications](https://future.utoronto.ca/requirements-international-high-schools), [English language](https://future.utoronto.ca/english-language-requirements), [2027 Pearson Scholarship](https://future.utoronto.ca/pearson-scholarships) |
| Melbourne | [2027 applications](https://study.unimelb.edu.au/how-to-apply/undergraduate-study/international-applications/applications), [recognised qualifications](https://study.unimelb.edu.au/how-to-apply/undergraduate-study/recognised-vce-equivalent-qualifications), [English language](https://study.unimelb.edu.au/how-to-apply/english-language-requirements/undergraduate-english-language-requirements), [2027 international scholarship](https://scholarships.unimelb.edu.au/awards/melbourne-international-undergraduate-scholarship) |
| HKU | [2027 international qualifications](https://www.admissions.hku.hk/apply/international-qualifications), [English language](https://www.admissions.hku.hk/apply/international-qualifications/english-language-requirement), [2027/28 fees](https://www.admissions.hku.hk/fees-and-scholarships/fees) |

## Guarded delivery

Source: `content/university-admissions-20261027.mjs`. No schema migration is needed; the existing `admissions_url`, `financial_aid_url` and `tuition` metrics and CMS remain editable.

1. `node scripts/test-university-admissions.mjs`
2. `node scripts/import-university-admissions.mjs --preview` — offline validation, no network/write.
3. `node scripts/import-university-admissions.mjs --plan` — read-only cloud catalog snapshot and missing-record plan, stored under ignored `.codex-temp/university-admissions-20261027/`.
4. Review the exact 31 source records and plan. `node scripts/import-university-admissions.mjs --apply` inserts missing IDs only and checks exact readback plus original-row preservation. If an administrator changes the catalog after planning, it refuses; re-plan against the new state after review. It never rolls back or overwrites an administrator edit.
5. `node scripts/import-university-admissions.mjs --verify` — verifies publication and preserved original rows without writes.
6. Deploy the reviewed source-details UI and check actual live detail cards, multiple admissions guides, cost-group notes, original rankings, source links and narrow-screen layout.

Only `universities` and `university_facts` are accessed by this script. It never reads or changes users, applicants, documents, enrolments or shortlists. Credentials are loaded server-side from the existing environment and never included in content, browser code or receipts. Snapshots contain public catalog rows only.

## Verification at handoff

The offline dataset/helper checks passed. The cloud plan found all 10 expected identities inside **1,960 profiles / 1,801 existing source facts**. On 27 October, the guarded import added all 31 records; readback confirmed every new record and preservation of the original public catalog rows. The source-details interface still requires deployment and browser verification.

Supabase changelog was fetched and scanned. This batch uses the existing pinned JS client and existing table/API policies; no auth, TLS settings, database version, RLS or schema changes are made. Current public Data API documentation remains at [Supabase API security](https://supabase.com/docs/guides/api/securing-your-api).
