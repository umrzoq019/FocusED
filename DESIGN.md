---
version: beta
name: FocusED
description: Exam-room stationery. Ballpoint ink on paper, a highlighter for what is selected and a marking pen for results. Readable text in four themes.
colors:
  primary: "#2b36d1"
  primary-hover: "#1f28a8"
  on-primary: "#ffffff"
  ink: "#121640"
  paper: "#f4f5fb"
  surface: "#ffffff"
  surface-muted: "#e9ebf6"
  text: "#121640"
  text-muted: "#41476f"
  border: "#c7cbe0"
  highlight: "#ffe14a"
  highlight-soft: "#fff3a8"
  mark: "#c4213a"
  success: "#0b7a52"
  dark-surface: "#0f1233"
  dark-card: "#151a45"
  dark-primary: "#a7aeff"
  dark-on-primary: "#0b0e33"
  dark-text: "#eef0ff"
typography:
  display:
    fontFamily: Unbounded, Inter, system-ui, sans-serif
    fontWeight: 600
    letterSpacing: -0.035em
    use: h1 on every page; section titles on public pages (opt in with .display-heading)
  body:
    fontFamily: Inter, system-ui, -apple-system, sans-serif
    fontSize: 0.95rem
    fontWeight: 400
    lineHeight: 1.7
rounded:
  control: 10px
  card: 12px
  sheet: 6px 6px 18px 18px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  xxl: 48px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    border: 1.5px solid {colors.ink}
    shadow: 0 3px 0 {colors.ink} (presses down on :active)
    height: 44px minimum
  answer-sheet:
    surface: "{colors.surface}"
    rule: 2px ink under the header, a red margin line, faint ruling
---

## Overview
FocusED is where a student sits the real paper and gets it marked, and where a teacher sees how a class is doing. The visual language is the stationery of an exam room: ballpoint ink on paper, the fill-in bubble of an answer sheet, a highlighter for what is selected and a red marking pen for results. It should be quick to read at 11 pm on a phone. It is not a game.

### Where the boldness goes
One memorable thing per screen, everything around it quiet. The homepage keeps the hero students recognise: "Your ambition. A clearer path." beside the qualification picker (SAT, IELTS, AS / A level, AP, IGCSE). Type is Onest throughout (Latin, Cyrillic and Uzbek ʻ), buttons are pills, and the workspace sidebar groups tools by the learner's job: Study, Practise, Progress, Together, Plan ahead, Help. The current page is one solid brand pill; group names are sentence case. AI tokens are a flat brand-blue disc with a white spark, never a gold coin.

### The stationery vocabulary
- **Ink (`--ink`)**: body text, the 2px rule under a sheet header, the printed edge under primary buttons, numbered step circles.
- **Ballpoint (`--brand-primary`)**: the one action colour; links and primary buttons.
- **Highlighter (`--highlight`, `--highlight-soft`)**: what is selected or current: the active navigation link, the selected exam tab, the correct answer, the weakest topic in a report, text selection. Never decoration.
- **Marking pen (`--mark`)**: results and corrections only: a score, a tick, a cross, the margin line of a sheet. It doubles as the error colour.
- **Paper (`--paper`, `--rule`)**: graph-paper grids behind heroes and sign-in, ruled lines inside sheets and index cards. Progress is shown with plain numbers, short sentences and one next step, never with confetti, streak guilt or invented scores.

## Colors
One accent, blue, used for the primary action and for links. Everything else is neutral. The source of truth is `app/theme-tokens.css`; this file records the intent.

- **Themes:** FocusED's own light, dark, dark-blue, purple and ink (high contrast), plus the five Split palettes mirrored for both apps: Serika Dark, VSCode, Carbon, Nord and Paper, with System following the device. Every colour is a token, so a component never hard-codes a hex value. Palettes shared with Split live in `app/theme-tokens.css` and `split/src/lib/themes.ts`; keep the two in step.
- **Text on the accent is its own token** (`--text-on-brand`). In light, Paper and dark-blue it is white; on the lighter accents (dark, purple, ink, Serika Dark, Carbon, Nord) the accent itself is light, so the text on it is dark. Writing `color: white` on a brand background is a bug.
- **Contrast:** body text 4.5:1 or more on every surface, text on a brand button 4.5:1 or more, error text 4.5:1 or more. `scripts/test-theme-contrast.mjs` checks every theme from the real stylesheet.
- **Colour is never the only cue.** Links inside a sentence are underlined. Right and wrong answers carry a word or an icon as well as a colour.

## Typography
Unbounded is the display face: every page's h1 and the section titles of public pages. It is wide, so keep display text short, let it balance (`text-wrap: balance`) and check Russian and Uzbek at 390px. Inter is for everything else, including h2 and smaller headings inside the workspace, because many components use h2 as a label. Both are self-hosted from `/fonts` (`scripts/vendor-interface-fonts.mjs`) with Cyrillic subsets. Body text is 0.95–1rem with a 1.7 line height and stays under 70 characters a line. Avoid uppercase tracked-out labels above headings; a heading and one plain sentence are enough.

## Layout
A sidebar for signed-in work, a top bar for public pages. Content sits in a centred column, cards stack on a phone, and nothing scrolls sideways at 390px. Spacing steps come from the scale above: 8, 16, 24, 32, 48. Touch targets are at least 44px tall.

## Elevation & Depth
Flat by default. A card has a 1px border and, at most, a soft shadow. Glass and blur are kept for sticky bars. Dark themes use lighter surfaces, not heavier shadows, to show depth.

## Shapes
Small radii: 6px for controls, 10px for cards, 14px for large panels. Pills (fully rounded) are for tags and filters only.

## Components
- **Primary button:** one per view. Accent background, `on-primary` text, 44px minimum height, a visible 2px focus ring.
- **Card:** border, 10px radius, 22px padding, a heading and one short paragraph before any controls.
- **Practice runner:** a question, its options, a progress dock and a review step. After submitting, every question shows its explanation.
- **Empty state:** says what will appear here, why it is empty, and the one action that fills it. No illustration is needed.

## How learning is organised

Knowledge comes first and exams are lenses over it. The knowledge atlas (`content/knowledge-atlas.mjs`, shown on `/learn`) lists each concept once, under subject and strand, with the exams that test it. Choosing an exam highlights its concepts like a highlighter on a syllabus. A lesson is written once and serves every exam that uses the concept. Exam-specific material (past papers, timed mocks, mark schemes) stays in the exam's preparation library and practice routes.

After sign-up, a learner's dashboard opens on **Today** (`app/components/TodayPlan.js`): they name an exam, an optional date and minutes a day, and get three steps each day. The steps are one atlas concept (rotating daily), practice for that exam, and a review of saved mistakes or flashcards. The final week swaps practice for a timed paper. A week strip shows the days that were worked. Goals and ticks are saved per account on the device.

## Do's and Don'ts
- Do use a token for every colour, radius and space. Do pair a new background colour with a text colour that passes 4.5:1.
- Do keep copy plain and specific: "Retake 5 missed questions", not "Level up your learning".
- Do say what a number is based on and what it leaves out (a level from six modules, a schedule that is not a score prediction).
- Do respect `prefers-reduced-motion`; motion only explains a change, it never decorates.
- Don't put white text on the accent without checking the theme. Don't use colour alone to mark right and wrong.
- Don't show a made-up percentage, a fake testimonial or an AI claim the product cannot back up.
- Don't add a heading level skip; a page has one h1 and h2 sections inside it.

## Speaking practice

Give the learner one primary action at each stage. The setup uses native radio controls for a full mock or an individual part, followed by an optional recording control. The practice room uses a single prompt per screen and a text progress indicator. Review shows the appropriate retry prompt for the selected part. Use the existing theme tokens, visible keyboard focus, and controls at least 44 pixels high. Keep audio local and describe any microphone access where the learner opts in. At narrow widths, stack the choices and make the start button full width. Restrict transitions to minor control feedback when reduced motion is off.
