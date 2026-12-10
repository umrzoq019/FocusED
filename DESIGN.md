---
version: alpha
name: FocusED
description: A calm, exam-focused study platform for students, teachers and parents. Quiet surfaces, one blue accent, readable text in four themes.
colors:
  primary: "#385bcb"
  primary-hover: "#2948a7"
  on-primary: "#ffffff"
  secondary: "#7657c8"
  surface: "#ffffff"
  surface-alt: "#f7f8fc"
  surface-muted: "#edf0f7"
  text: "#19253b"
  text-muted: "#52617b"
  text-subtle: "#5a6980"
  border: "#cbd4e3"
  error: "#b32b42"
  success: "#16724a"
  dark-surface: "#111722"
  dark-card: "#151d2b"
  dark-primary: "#9aafff"
  dark-on-primary: "#0b1330"
  dark-text: "#f0f3fa"
typography:
  heading:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 1.5rem
    fontWeight: 600
    letterSpacing: -0.02em
  body:
    fontFamily: Inter, system-ui, -apple-system, sans-serif
    fontSize: 0.95rem
    fontWeight: 400
    lineHeight: 1.7
  label:
    fontFamily: Inter, system-ui, sans-serif
    fontSize: 0.7rem
    fontWeight: 700
    letterSpacing: 0.08em
rounded:
  sm: 4px
  md: 6px
  lg: 10px
  xl: 14px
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
    rounded: "{rounded.md}"
    height: 44px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.on-primary}"
  button-primary-dark:
    backgroundColor: "{colors.dark-primary}"
    textColor: "{colors.dark-on-primary}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.lg}"
    padding: 22px
  card-dark:
    backgroundColor: "{colors.dark-card}"
    textColor: "{colors.dark-text}"
---

## Overview
FocusED is where a student prepares for a real exam and a teacher sees how a class is doing. The interface should feel like a well-kept notebook: calm, structured, and quick to read at 11 pm on a phone. It is not a game and not a marketing page. Progress is shown with plain numbers, short sentences and one next step, never with confetti, streak guilt or invented scores.

## Colors
One accent, blue, used for the primary action and for links. Everything else is neutral. The source of truth is `app/theme-tokens.css`; this file records the intent.

- **Four themes:** light, dark, dark-blue and purple. Every colour is a token, so a component never hard-codes a hex value.
- **Text on the accent is its own token** (`--text-on-brand`). In light it is white. In dark and purple the accent itself is light, so the text on it is dark. Writing `color: white` on a brand background is a bug.
- **Contrast:** body text 4.5:1 or more on every surface, text on a brand button 4.5:1 or more, error text 4.5:1 or more. `scripts/test-theme-contrast.mjs` checks all four themes from the real stylesheet.
- **Colour is never the only cue.** Links inside a sentence are underlined. Right and wrong answers carry a word or an icon as well as a colour.

## Typography
Inter for everything, loaded from `/fonts` with `font-display: swap`. Headings are tight (negative letter spacing), body text is 0.95rem with a 1.7 line height, and long reading text stays near 70 characters a line. Small uppercase labels are 0.7rem, bold, with wide tracking, and are used sparingly to name a section.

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
