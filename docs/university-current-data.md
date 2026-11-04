# Current university delivery · 21 October 2026

This batch expands QS 2027 coverage from 30 to 102 universities through the published rank-100 positions, including ties. The reviewed addition contains 72 ranks: 18 match existing U.S. College Scorecard campus identities and 54 require new international profiles. A separate THE 2027 selection covers 15 profiles. Provider and edition remain distinct; the entire THE table is not included.

Primary references:

- [QS public 2027 table](https://www.topuniversities.com/qs-top-uni-wur), published 18 June 2026.
- [QS release corrections](https://www.topuniversities.com/rankings-release-summaries/world-university-rankings-2027-release-summary).
- [THE 2027 results](https://www.timeshighereducation.com/news/world-university-rankings-2027-results-announced), published 30 September 2026.
- [ETH source](https://ethz.ch/de/news-und-veranstaltungen/eth-news/news/2026/09/die-eth-zuerich-gehoert-im-the-ranking-weiterhin-zu-den-besten-universitaeten-der-welt.html) for ETH #12 and EPFL #36.
- [College Scorecard current data](https://collegescorecard.ed.gov/data/) explicitly identifies the 15 October 2026 release.
- [Current data dictionary](https://collegescorecard.ed.gov/files/CollegeScorecardDataDictionary.xlsx) and [change log](https://collegescorecard.ed.gov/data/changelog/).
- [MIT student budget](https://sfs.mit.edu/cost-of-attendance-class-of-2030/) and [Harvard costs](https://college.harvard.edu/financial-aid/how-aid-works) for 2026–27 fees and cost notes.

## Official institution archive

`Most-Recent-Cohorts-Institution_10152026.zip`: 24,212,719 bytes, SHA-256 `ba74e3892a3379b5d2112dbc78c310f4c04849d36ac9cef9e3cb5f8556e76477`.

Current dictionary SHA-256: `b11eb3623f00de6f4ae1bd2325738b555ffb735d7c9c30c7aaaac2fbd6977bf3`. The old `/assets/` dictionary is stale and was excluded. The official current `/files/` dictionary and change log were independently checked.

The archive contains 6,278 institution/campus rows and 3,379 fields. Conservative eligibility (operating, predominantly bachelor-awarding, four-year, highest award bachelor/graduate, 50 states plus DC) yields 1,884 candidates. Eight match original profiles and are preserved without overwrites, leaving 1,876 new U.S. profiles. No duplicate UNITIDs or numeric sanity failures were found. The directory is not a deduplicated list of university systems and is not a global ranking table.

Measurement periods are retained separately from the release:

| Data | Period / population |
| --- | --- |
| Admissions and submitted SAT percentiles | Fall 2024 entrants; percentiles are enrolled score-submitters, not entry requirements |
| Undergraduate enrolment and student/faculty ratio | Fall 2024 |
| Tuition and fees | Academic year 2025–26; domestic in-/out-of-state, not verified international charges |
| Average attendance cost | Academic year 2024–25; full-time first-time undergraduates receiving Title IV aid |
| Completion within 150% of normal time | Fall 2019 / AY2019–20 entry cohort |
| First-year retention | Fall 2023 bachelor-seeking entry cohort |
| Subject tags | Fields with awards conferred in AY2024–25, not verified current programmes or specialisms |

Unavailable and suppressed values are omitted, never converted to zero. Earnings were deliberately excluded from the public figures: they are not employment rates. No sustainability scores, programme requirements or deadlines were invented. Official institutional website URLs are labelled as websites rather than admissions/application links.

## Reproducible guarded delivery

The local ignored source directory is `.codex-temp/current-university-sources/`. It contains the pinned ZIP, current dictionary, cohort review, compiled plans and receipts. Raw source website HTML, credentials and student records must not be committed.

1. `python scripts/compile-university-scorecard.py` audits the pinned release against the preserved original university snapshot.
2. `node scripts/compile-university-qs.mjs` reconciles the reviewed QS additions; ambiguous identities fail closed.
3. `node scripts/import-university-scorecard.mjs --plan` checks every proposed row against live state.
4. `--apply-qs` / `--verify-qs` publishes and verifies the smaller backward-compatible ranking batch.
5. `--apply` / `--verify` publishes the full additive expansion only when the paginated interface is ready for live use.

All import writes ignore duplicate IDs and compare readback. Original 30 profiles / 102 facts are field-by-field checked. A receipt binds the plan fingerprint; re-running cannot silently overwrite an administrator edit. No users, private workspaces, documents, enrolments or shortlists are updated by these importers. The applied additive migration is `20261021003114_university_source_snapshots`.

The new public `/api/universities` uses anonymous database access, published facts, bounded pages and a short-lived shared cache of public catalog indexes. User-specific pages are not CDN cached. Browsers fetch 12 profiles per results page, preserve cross-page comparisons, debounce search and reject obsolete responses. Normal university/dashboard navigation no longer downloads the full directory through DataContext; the administrator catalog remains editable. Country, topic, name, preference and provider/edition filters operate on the whole catalog rather than only the visible page. An optional ranking-only filter shows just profiles with a sourced rank in the selected table.

## Release status

The full additive import is now published and verified in Supabase: **1,960 institution/campus profiles and 1,801 published source facts**, including 102 QS ranks and 15 independent THE ranks. The original 30 profiles / 102 facts remain unchanged. Across both import stages, 1,930 profiles / 1,699 facts were added: 1,876 U.S. profiles plus 54 international QS profiles. The final stage added the remaining **1,858 U.S. profiles / 1,518 facts** after the paginated interface was live. Earlier pending estimates of 1,804 double-subtracted the 54 international additions; the compiled plan and verified final receipt determine these counts.

Source commit `a28223dc85b4e71088b82f26a8b1cb829094215d` is pushed to the existing private repository. [GitHub verification run 39523763513](https://github.com/umrzoq019/codex-FocusED/actions/runs/39523763513) passed the complete regression suite, syntax checks and production build. The local production build also passed.

Local production API verification passed 7/7 checks; its first 12-profile response was 43,174 bytes. The native new-interface browser check passed 8/8: provider-specific sorting, bounded pagination, cross-page comparison, independent THE selection, whole-directory name sorting, source details, persisted preferences/shortlist and 390px mobile overflow checks. No runtime errors occurred.

The earlier live website passed 6/6 native browser checks against the 102-profile collection before pagination was published. The new interface is now live at `https://focused-edu.vercel.app/university`, deployment `dpl_FFQTuiY7Se6Pts6xMyqeum1GuqHZ`, source `10af09710574bbab57cdf4de35b892732c016417`. Its staged production build passed, followed by protected deployment identity, API, manifest and SVG checks before promotion. The exact existing public alias was retained. Temporary project build/install overrides and domain-assignment settings were restored.

Final live API verification passed 7/7 against the 1,960-profile collection, including all 102 QS entries across bounded pages, separate THE ranks, country/Unicode search, source measurement periods, comparison IDs and invalid-input handling. The initial 12-profile response was 43,176 bytes. Final live native verification passed **10/10**: actual logo/manifest/header, provider-specific ranking, bounded pages with cross-page comparison, independent THE selection, whole-directory name sorting, new international/U.S. source details, saved matching preferences, shortlist persistence and 390px mobile layout. Runtime failures: zero. The disposable fixture was completely cleaned, its ledger removed, and every original user identity/access record preserved. Final desktop/mobile captures were visually inspected.

Evidence remains in ignored local files: `.codex-temp/university-api-local-results.json`, `.codex-temp/university-catalog-local-native-results.json`, `.codex-temp/university-qs-live-native-results.json`, `.codex-temp/university-api-production-results.json`, `.codex-temp/university-catalog-production-native-results.json` and `.codex-temp/current-university-sources/import-receipt.json`. Unit checks cover pagination beyond 1,000 rows, exact country aliases, provider/edition separation, tied ranks and failure/retry behavior. These checks do not establish an overall rendering-speed improvement, individual admissions probability or verified international fees for every institution.

Vercel's team grant was repaired on 21 October. Direct Vercel Git integration still cannot resolve this private repository, so this deployment used the existing scoped-source procedure: a short-lived repository/commit archive URL, exact manifest SHA-256 checks and extraction limited to manifest inputs. No Git access token was sent to Vercel or included in the application. The source bootstrap was checked against both Windows BSD tar and GNU tar, including Next.js bracketed routes; fixture checks refuse traversal, links and source hash mismatches and exclude unmanifested configuration. Canonical release tools are now in `scripts/releases/`.
