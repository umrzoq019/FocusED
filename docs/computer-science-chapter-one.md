# Cambridge 9618: first Computer Science chapter

The latest user request explicitly authorizes moving to A-level Computer Science after the release fixes. This supersedes the earlier subject freeze for this named addition. The original 14 courses and 86 units remain intact.

The new course is deliberately named **Computer Science 9618 · Chapter 1: Information representation**. Its declared coverage is the first chapter only: sections 1.1, 1.2 and 1.3 of the [official 2027–2029 Cambridge 9618 syllabus, version 2](https://www.cambridgeinternational.org/Images/721397-2027-2029-syllabus.pdf). It does not claim full AS or A Level readiness, coverage of later chapters or compatibility with every examination year. Its introduction explicitly identifies the remaining AS chapters 2–12 and A Level chapters 13–20.

Five original lessons contain 4,832 teaching words before the final answer refinement, with 883–1,053 words per lesson. They cover bases and BCD, signed representation and overflow; storage units and character encodings; bitmap/vector graphics; sampled sound; and lossless/lossy compression with a fully specified RLE format. Each has worked examples, three answered self-checks and common-error guidance. The bank adds 24 answered question sets and 15 flashcards. Lesson copies and repeated self-checks are not counted as additional unique question-bank records.

All examples and practice are original FocusED material. Official past papers remain external publisher links. The publisher's syllabus establishes the course scope, rather than supplying copied lesson or examination text. Automated arithmetic checks cover conversions, signed results, overflow, image/audio payloads, percentages and RLE round trips/count limits. The reader regressions retain all authored characters and expose the explicit answers; these checks do not constitute examiner endorsement or a specialist review of every possible explanation.

Publication uses the existing guarded, resumable importer, selecting only this chapter with `--computer-science`. It preflights all parents and course-code collisions before inserting missing records. Existing records and concurrent administrator edits are retained through conflict-ignore inserts. No user, permission, schema or provider setting is changed.

```text
node scripts/test-computer-science.mjs
node scripts/seed-international-prep.mjs --computer-science
node scripts/seed-international-prep.mjs --computer-science --check-cloud
node scripts/seed-international-prep.mjs --computer-science --apply
```

Offline validation, arithmetic and reader checks passed. Guarded publication and readback verified one subject, three units, eight resources, 24 question sets, 15 flashcards, one course, three chapters and six lecture records (the syllabus guide plus five teaching lessons), with no missing records. All original fourteen courses and 86 units remain. Source `40d4775dff5c7b04f92377cfeae17f003c28fb24` was deployed as `dpl_57rXt2tBXGVWs332xsn5yRdci9WQ`. Five native public browser checks passed, including all three units' cloud-backed lessons, mobile practice and the verified Android download. The later study-navigation release changes the reading controls, preserving this teaching content.
