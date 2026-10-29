# Qualification practice tools · 29 October 2026

## Problem and change

The SAT timed module used to disappear whenever a unit was selected. IELTS Listening recordings required choosing Listening → its first unit → Practise. Neither entry made the already published environments easy to find.

A compact qualification-level Practice tools section now stays available on SAT and IELTS subject, unit, lesson and practice views. It uses one clear action, a concise description, a connected disclosure and a mobile-width button. IELTS audio can be opened from any IELTS subject, without changing the current lesson selection or URL. Existing Listening-unit Practise deep links still open it.

The practice bank and environment remain lazy-loaded until opening. Once opened, hiding the environment, switching study/practice tabs or changing topics retains its mounted instance, audio and wall-clock timer. An explicit note explains this behavior. Changing account or qualification remounts the section using an account/qualification key. Existing per-account attempts and guest-session behavior remain unchanged. There is no new provider request, cloud mutation, or loading of enrollment-protected flashcards.

English, Uzbek, Russian, Korean and Chinese entry labels, running guidance and scope notices are provided. The environments themselves retain their existing English question content.

## References and application

- [Khan Academy's mastery experience](https://support.khanacademy.org/hc/en-us/articles/360007253831-What-is-self-paced-Mastery) gives learners clear activity entry points and explains the task before starting. Applied as a short visible entry and explicit practice scope.
- [Cognito](https://cognito.org/) distinguishes learning, checking understanding, recall and exam preparation. Applied by keeping the unit's Study/Practise/Flashcards modes separate from qualification-wide practice tools.
- [OnePrep](https://www.oneprep.com/) presents targeted questions and timed practice as distinct actions. Applied without copying its layout, questions, claimed outcomes or predicted scores.
- [Engnovate's test directory](https://engnovate.com/ielts-tests/) gives direct skill-specific test destinations. Applied as direct Listening access across the IELTS workspace.
- [Examable](https://examable.org/) describes connected paper discovery, topical practice and self-marking. Applied by preserving the current qualification/topic context while opening practice.

These are publicly documented interaction principles, not a claim to have inspected each authenticated experience. No proprietary questions, mock tests, textbook content or branding were copied.

## Scope and verification

The SAT environment is original single-module practice with raw marks, not a complete adaptive SAT or a calibrated score. The external official Desmos testing-calculator link remains in the Math module. IELTS has short original synthetic-voice drills, not complete Listening mocks or band predictions. Both limits are stated inside the entry.

Focused component and route tests pass 22/22, covering lazy mounting, disclosure semantics, persistent mounted environments while hidden, legacy Listening entry, account-key isolation, active-topic availability, catalog-refresh availability, all five interface languages, and existing route restoration/privacy behavior. Existing SAT (11), Listening (6), study-workspace (7), and preparation-unit loading (11) checks pass. Syntax checks pass for 258 JavaScript modules and 44 stylesheets. The React review keeps heavy environments dynamically imported, state isolated by actor/qualification keys, disclosure controls accessible, and topic navigation independent of active attempts.

The existing read-only `verify-exam-environments.mjs` now verifies SAT entry while a topic is selected, answer/flag/highlight/timer retention across collapse, direct Listening entry from a Writing lesson, retained answers and continuing audio across collapse and a topic change, as well as existing inventory, calculator, mobile, chart, audio and no-cloud-write checks. Its script syntax passes; the final staged/live run, build and deployment identity must be recorded by the release owner before calling this live.
