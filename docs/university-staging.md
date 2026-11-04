# U.S. university expansion staging

On 20 October 2026, a local audit staged **1,901 institution candidates** from the pinned 2025 College Scorecard institution file. These are historical source records for the next expansion stage, not published Hub profiles or verified current admissions facts. No app, cloud database, existing university profile or runtime configuration changed.

## Source and reuse

The [official Department of Education catalog](https://catalog.data.gov/dataset/college-scorecard) links the [19 May 2025 institution ZIP](https://ed-public-download.scorecard.network/downloads/Most-Recent-Cohorts-Institution_05192025.zip). The catalog was manually verified on 20 October 2026: its dataset modification date is **12 September 2025**, and its catalog check date is **15 October 2026**. Those are metadata dates, not observation dates for every metric. The catalog also contains stale 2023 descriptive text; the pinned download filename establishes which archive this audit used. No newer unverified archive was substituted.

The catalog lists public access and license `http://www.opendefinition.org/licenses/cc-by` (Creative Commons Attribution, without a specified version). Preserve attribution to the U.S. Department of Education and the source link; do not claim Department endorsement. Bulk download needs no API key, account or payment.

Definitions come from the [institution technical documentation](https://collegescorecard.ed.gov/files/InstitutionDataDocumentation.pdf), September 2025 version, and the catalog-linked [data dictionary](https://data.ed.gov/dataset/9dc70e6b-8426-4d71-b9d5-70ce6094a3f4/resource/658b5b83-ac9f-4e41-913e-9ba9411d7967/download/collegescorecarddatadictionary.xlsx). The technical PDF's indexed official text was checked; direct retrieval returned HTTP 403. The dictionary and field-by-field cohort periods still need review before a separate guarded import. This script never imports.

## Actual population and checks

The CSV contains **6,429 rows and 3,306 columns**. Filters apply in this order:

| Requirement | Rows remaining |
| --- | ---: |
| `CURROPER = 1`: operating flag in this source | 6,300 |
| `PREDDEG = 3`: predominantly bachelor award conferring | 1,961 |
| `HIGHDEG` is `3` or `4`: bachelor or graduate awards conferred | 1,947 |
| `ICLEVEL = 1`: four-year institutional offering | 1,947 |
| `STABBR` in the 50 U.S. states or DC | **1,901** |

This conservative intersection excludes graduate-only institutions and associate-predominant colleges that also award bachelors. Predominant means the largest award category, not necessarily more than half of awards. An institution/campus `UNITID` is the grain; branches are not merged into university systems. This establishes more than 500 candidates in a **U.S.-only** staging population, not global coverage.

QA found **zero duplicate or invalid UNITIDs**, zero missing requested columns, and zero numeric sanity issues in the retained fields. All 1,901 candidates retain **80 raw field strings**, CSV row number and a SHA-256 of the complete source row. The source schema, classification distributions, filter exclusions and per-field missingness are in the report. Of 152,080 retained cells, 12,497 are `NA` and 199 are `PS`; both are preserved. The parser also recognizes legacy `NULL` and `PrivacySuppressed`, and blank values. No missing value becomes zero.

| Retained field | Present | Missing `NA` | Suppressed `PS` |
| --- | ---: | ---: | ---: |
| `ADM_RATE` | 1,565 | 336 | 0 |
| `TUITIONFEE_IN` | 1,808 | 93 | 0 |
| `C150_4` | 1,771 | 130 | 0 |
| `MD_EARN_WNE_P10` | 1,757 | 144 | 0 |
| `C150_4_POOLED_SUPP` | 1,694 | 113 | 94 |

## Reproduce locally

Use Python's standard library; no dependencies are installed:

```powershell
python scripts/stage-university-scorecard.py --self-test
python scripts/stage-university-scorecard.py --download
python scripts/stage-university-scorecard.py --offline
```

`--download` permits one acquisition per staging directory, with a persistent exclusive attempt receipt and no automatic retry. A verified cached ZIP is reused. The exact HTTPS URL is allowlisted, redirects are refused, and transfer size/time are bounded. Every ZIP member is checked before opening the CSV; unsafe paths, symlinks, encryption, duplicate names and excessive sizes are rejected. No files are extracted from the archive. Duplicate or invalid source UNITIDs produce a report with zero staged records.

The one actual download was **24,026,521 bytes**, containing one **103,136,944-byte** CSV. Archive SHA-256:

```text
74d464963c2948b7b6e97df6864345055b177466325a2b06c54f0e50e910b8e4
```

Ignored outputs under `.codex-temp/university-scorecard-2025/` are `download-receipt.json`, the cached ZIP, `staged-institutions.json`, `staging-report.json`, `staging-report.md` and `reproduction-check.json`. Seven offline fixture groups cover unsafe ZIP paths/symlinks, valid member reading, filter eligibility, exact/conflicting duplicate identifiers, invalid identifiers, missing/suppressed/zero values, numeric bounds and download guards. Offline reproduction checks that raw records and the acquisition receipt remain unchanged.

## Interpretation limits

The archive combines different historical cohorts. `ADM_RATE` is an institution-level historical rate, not an individual admission probability. Tuition and net price are not current international fee quotes. `C150_4` measures a specified graduation cohort at 150% of normal time. Earnings such as `MD_EARN_WNE_P10` describe federally aided entry cohorts working and not enrolled ten years after entry; they are **not employability, unemployment rates or guaranteed salaries**. Outcomes may be pooled across institutions sharing a federal OPEID. `PCIP` subject shares describe historical awards, not a current program catalog. Raw `INSTURL` values were not crawled or converted into invented admissions links. No rankings or sustainability scores were inferred.

Identity matching against existing Hub profiles and field/cohort validation belong to the next guarded import stage; this local artifact does not complete the live expansion.

Follow-up source check: the catalog-linked dictionary downloaded normally once (652,055 bytes), but its README identifies the 7 February 2022 release and its "most recent" map uses 2019–20. Its October 2026 HTTP modification timestamp does not update that content. Exact May 2025 measurement periods remain unresolved for `ADM_RATE`, `TUITIONFEE_IN/OUT`, `UGDS`, `C150_4` and `MD_EARN_WNE_P10`; do not copy the stale map into current facts. Source evidence is retained in the ignored `measurement-period-follow-up.json`. No Hub records were imported.
