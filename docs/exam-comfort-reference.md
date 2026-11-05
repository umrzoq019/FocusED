# Exam comfort and teaching workflow — 5 November 2026

FocusED's practice interfaces use exam conventions, but the platform does not yet provide a complete calibrated adaptive SAT or a full IELTS experience across all four skills. Useful interface patterns can be learned from rivals; exam timing and format must follow official specifications.

## References and decisions

- [College Board SAT structure](https://satsuite.collegeboard.org/sat/whats-on-the-test/structure): Reading and Writing has two 32-minute modules; Math has two 35-minute modules. FocusED's current fixed 27/22-question modules keep those individual durations and their explicit scope. They must not be advertised as a complete adaptive test.
- [College Board Bluebook tools](https://blog.collegeboard.org/whats-bluebook): marked questions, navigation, answer elimination, annotations and display/reading tools support a calm exam workflow. Timer visibility returns for the final five minutes. The new runner adds reversible answer elimination, notes, safe text highlighting, font-size controls and a focused view.
- [British Council IELTS on computer](https://takeielts.britishcouncil.org/what-is-ielts/how-it-works/test-modes/ielts-on-computer): split reading views, freely revisited questions, an on-screen timer and adjustable display are useful rehearsal conventions. The full FocusED Reading set retains three passages, 40 questions and 60 minutes; short listening recordings remain labelled as drills.
- [College Board's Khan Academy practice guidance](https://satsuite.collegeboard.org/practice/khan-academy): a worked answer should lead into targeted skill learning. The published native SAT modules already link each reviewed item to its exact lesson; these modules now have direct entries in the central practice room.
- [Cognito](https://cognito.org/): lessons, notes, checks, flashcards and exam questions form a visible learning sequence. FocusED preserves its course-topic study/practice stages and connects the exam hub back to them.
- [OnePrep's public Reading screen](https://www.oneprep.app/sat-reading) and [Math screen](https://www.oneprep.app/sat-math): compact question views, review flags, a bottom navigator and convenient calculator access informed the interface review. The visible 64/70-minute timers labelled as Module 1 were not copied; official per-module timing takes precedence. The separately branded [oneprep.com help](https://www.oneprep.com/help-center/what-is-oneprep) describes broader practice/planning features; affiliation between these domains was not established.

This was a public-source feature review, not an authenticated competitor audit or an equal-device speed comparison. No proprietary question bank, branding or interface assets were copied.

## Connected practice and classroom use

The practice hub now groups full IELTS Reading, native SAT Reading/Writing and Math modules, the additional Math set, short Reading sets and the existing Listening room. Each entry states its own length and coverage. The native rooms read their existing published question records and retain administrator updates and original skill-study links. Homepage track selection, mobile navigation and qualification tools link directly to this hub.

The optional classroom Lesson board fills a lesson-facilitation gap alongside existing meetings and assessments: a projected learning goal, task, success criteria and wrap-up prompt, a wall-clock focus timer and a no-repeat student picker. It is a teacher's local presentation tool, not a synchronized assignment or saved student-response system. The roster comes from the authorized classroom; roster names, absences and picks are not written to browser storage. An explicit assessment link leads back to saved student work.

Route-specific data loading is documented in [the performance audit](route-loading-optimization.md). Request reductions are controlled provider counts. Public Chromium measurements use the same browser, origin, viewports and three samples per route; they are diagnostics and do not establish field speed parity with rivals.
