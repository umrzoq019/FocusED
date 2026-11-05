# O‘zbekiston milliy manbalar kutubxonasi

Public route: `/national-library`. The page is Uzbek first and requires no account. Its 26 records are a selected link catalog, not a complete national curriculum or a database import.

The catalog includes:

- 13 Uzbek school textbooks: four 2026 editions (7th-grade mathematics part I, biology, physics and chemistry), two 2023 ICT editions, and seven 2022 editions for grades 7 and 10. The ICT file listed under grade 10 actually states grades 10–11 on its title page; the catalog preserves that coverage.
- Seven national-certificate specifications: mathematics, mother tongue and literature, chemistry, biology, physics, geography and history.
- Three CEFR / Multilevel references covering the new writing format and official speaking criteria index.
- Three 2026/2027 admission resources: test format and scoring, subject combinations, and the answer-sheet example.

## Evidence and source policy

Checked on **2026-11-04**. Each record keeps its direct resource URL, source-page URL, source organization, source type, verification date, and a short edition-evidence statement. Only links, titles and original summaries are stored in this repository. Textbook PDFs are not copied into the site, bundled into the application, or imported into private lessons.

Textbook links point to the **third-party Oliygoh.uz mirror**, clearly identified in the UI. These links are not represented as official publisher hosting. Their edition years were verified from the title or bibliographic pages of the linked PDFs using `pdftotext`, rather than assumed from the article's 2026 update date:

- `https://oliygoh.uz/post/7-sinf-darsliklari`
- `https://oliygoh.uz/post/10-sinf-darsliklari`

Official certificate specifications come from `https://gov.uz/oz/uzbmb/sections/view/49468`. Their publication years are **unknown**. Dates in legal citations and upload paths do not establish a publication/version year. The mother-tongue document distinguishes recommended-reading lists before and after 2026-04-01; this applicability date is described without inventing an edition year.

CEFR documents come from `https://gov.uz/oz/uzbmb/sections/view/49531`. Both new-writing PDFs were accessible and readable, but state no publication year. The direct `uzbmb.uz` speaking PDF returned HTTP 503 during verification, so the catalog links the working official index instead. The row explains that limitation.

The dated admission article is `https://gov.uz/oz/edu/news/view/142572`, published **2026-03-13**. It explicitly covers 2026/2027 admissions. The subject-combinations PDF also states that admission year internally. The answer-sheet image's year association comes from the dated article, not an asserted date printed on the image.

A record's `year` is either an evidenced textbook edition/admission year or `null`. The **2022+** filter excludes every `null` value. Known years sort newest first by default; undated references remain last for both chronological directions. There is no claim that an undated official document meets the user's 2022-or-newer edition condition.

## Interaction and maintenance

Keyword search accepts common Uzbek apostrophe variants. Category, subject, grade, year and sort controls combine. Filter selections are reflected in URL query parameters and restored from shared links. Invalid query values reset to safe defaults. Empty results offer a complete reset. Every card exposes source/edition evidence and a direct external link.

Update a record only after checking the linked document and source page. Preserve the distinction between edition, admission period, applicability, source-page update and verification date. Prefer an official hosted copy if one becomes available; otherwise keep the mirror disclosure. Do not infer a newer edition from a URL path or search snippet.

Validation: `node scripts/test-national-library.mjs` checks provenance, unknown-year exclusion, search/sort/filter behavior, URL parsing and rendered interactions. The repository syntax check also parses the new route and stylesheet.
