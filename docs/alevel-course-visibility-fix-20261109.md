# A-level course visibility repair · 9 November 2026

The latest live GitHub release was the exam-room, classroom-school and AI-token change merged as `3487515`. Its verification workflow passed. The `focused-edu.vercel.app` homepage served the matching ready Vercel build `dpl_EAoecoettpiBvh2cfZrGh9fANn8H` from the `8df743a` tree.

## Finding and repair

The A-level course picker filters courses through explicit `course_prep_subjects` rows. Cambridge Chemistry 9701 and Physics 9702/7408 already had authored course outlines, 10 chemistry lessons and 12 physics lessons, and existing topic question banks. Both were absent from the A-level picker because their course-to-subject rows were missing.

Two guarded additive links now connect those existing course IDs to the matching existing A-level preparation subject IDs. The original lesson bodies, questions, accounts, enrollments and administrator edits were not replaced. The lesson-to-practice metadata opens only the explicit preparation-unit matches; learners can still open each subject to browse every existing unit.

The seeded curriculum script now creates the same two links idempotently with the `course_id,subject_id` conflict key. Its offline preview lists two link rows. Read-back confirms one link each, with 10 Chemistry units/lessons and 9 Physics units/12 lessons. The focused preparation-navigation suite passes 13/13, including A-level catalog filtering and all mapped topic routes.

## Coverage limits

This restores visibility and topic practice for existing Chemistry and Physics material; it does not establish full syllabus coverage. The earlier live inventory also contains full Cambridge 9618, 9231 and 9709 AS/A2 teaching tracks, a limited Biology foundation course, and separate incomplete legacy Biology/Mathematics/Computer Science/Mechanics/Statistics preparation records. Do not describe the whole A-level catalogue as complete or move these unfinished records into the course catalog without reviewing them.
