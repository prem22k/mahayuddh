---
version: alpha
name: Mahayuddh
description: >-
  A textbook a student owns. Warm paper, Literata for headings and lessons,
  Source Sans for the interface, gold as a highlighter and for action, pen
  blue for links and figures, green for verified proof, and perforated Pass
  artifacts as the signature. The public landing stays dark.

colors:
  canvas: "#ECEAE4"
  surface: "#FBFAF7"
  surface-raised: "#F3F1EB"
  surface-overlay: "#E6E3DA"
  surface-hover: "#DCD8CD"
  well: "#F3F1EB"
  hairline: "rgba(32, 38, 54, 0.13)"
  hairline-strong: "rgba(32, 38, 54, 0.26)"
  edge-highlight: "rgba(255, 255, 255, 0.7)"
  text-primary: "#1F2533"
  text-secondary: "#474E5E"
  text-tertiary: "#585F6E"
  text-disabled: "#6D7280"
  on-primary: "#1F1703"
  primary: "#F3B52F"
  secondary: "#474E5E"
  tertiary: "#2B4BB8"
  neutral: "#FBFAF7"
  primary-ink: "#855600"
  primary-hover: "#E9A81C"
  primary-pressed: "#D99A10"
  primary-tint: "#FCECC0"
  verified: "#0D7449"
  verified-tint: "#DCEFE3"
  pattern: "#2B4BB8"
  pattern-tint: "#E2E8F8"
  error: "#B3293A"
  error-tint: "#F8E1E1"
  code-keyword: "#7A3796"
  code-string: "#0F6D64"
  code-number: "#A1470B"
  code-type: "#2450A8"
  code-comment: "#585F6E"
  focus-ring: "#2B4BB8"
  scrim: "rgba(32, 34, 42, 0.45)"
  stage-light: "#FFE8C6"
  stage-face: "#FFCE92"

typography:
  lesson-title:
    fontFamily: Literata
    fontSize: 34px
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: -0.015em
  display-md:
    fontFamily: Literata
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.02em
  title:
    fontFamily: Literata
    fontSize: 21px
    fontWeight: 600
    lineHeight: 27px
    letterSpacing: -0.01em
  numeral-xl:
    fontFamily: Literata
    fontSize: 44px
    fontWeight: 600
    lineHeight: 46px
    letterSpacing: -0.03em
    fontFeature: "'tnum' 1"
  numeral-md:
    fontFamily: Literata
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: -0.02em
    fontFeature: "'tnum' 1"
  lesson-lead:
    fontFamily: Literata
    fontSize: 17px
    fontWeight: 400
    lineHeight: 27px
  lesson-body:
    fontFamily: Literata
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
  heading:
    fontFamily: Source Sans 3
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.01em
  body:
    fontFamily: Source Sans 3
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
  label:
    fontFamily: Source Sans 3
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
  caption:
    fontFamily: Source Sans 3
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
  mono-display:
    fontFamily: JetBrains Mono
    fontSize: 48px
    fontWeight: 500
    lineHeight: 48px
    letterSpacing: -0.02em
    fontFeature: "'tnum' 1, 'zero' 1"
  mono-lg:
    fontFamily: JetBrains Mono
    fontSize: 20px
    fontWeight: 500
    lineHeight: 28px
    fontFeature: "'tnum' 1"
  mono:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    fontFeature: "'tnum' 1, 'zero' 1"
  code:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
  mono-caption:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.06em
  # Landing stage only: statements
  statement-hero:
    fontFamily: Space Grotesk
    fontSize: "clamp(2.75rem, 0.6rem + 6.6vw, 6rem)"
    fontWeight: 600
    lineHeight: 0.95
    letterSpacing: -0.038em
  statement-xl:
    fontFamily: Space Grotesk
    fontSize: "clamp(2.6rem, 0.9rem + 5.4vw, 5.75rem)"
    fontWeight: 600
    lineHeight: 0.97
    letterSpacing: -0.036em
  statement-lg:
    fontFamily: Space Grotesk
    fontSize: "clamp(2.4rem, 1rem + 4.2vw, 4.75rem)"
    fontWeight: 600
    lineHeight: 0.98
    letterSpacing: -0.032em
  statement-numeral:
    fontFamily: JetBrains Mono
    fontSize: 0.9em
    fontWeight: 500
    letterSpacing: -0.04em
    fontFeature: "'tnum' 1, 'zero' 1"

rounded:
  xs: 4px
  sm: 6px
  md: 8px
  lg: 12px
  xl: 16px
  full: 9999px

spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 40px
  3xl: 48px
  4xl: 64px
  5xl: 80px
  gutter-mobile: 16px
  gutter-desktop: 40px
  sidebar-width: 248px
  header-height: 56px
  content-max: 1120px
  reading-max: 680px
  # Landing stage only
  stage-max: 1200px
  beat-padding: "clamp(4.5rem, 10vw, 8.5rem)"

components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 16px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-primary-pressed:
    backgroundColor: "{colors.primary-pressed}"
  button-primary-lg:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    height: 48px
    padding: 0 24px
  button-primary-disabled:
    backgroundColor: "{colors.surface-overlay}"
    textColor: "{colors.text-disabled}"
  button-secondary:
    backgroundColor: "{colors.surface-overlay}"
    textColor: "{colors.text-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 16px
  button-secondary-hover:
    backgroundColor: "{colors.surface-hover}"
  button-ghost:
    backgroundColor: transparent
    textColor: "{colors.text-secondary}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 12px
  button-ghost-hover:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text-primary}"
  button-danger:
    backgroundColor: "{colors.error-tint}"
    textColor: "{colors.error}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 16px
  input:
    backgroundColor: "{colors.well}"
    textColor: "{colors.text-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 12px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    padding: 24px
  card-hover:
    backgroundColor: "{colors.surface-raised}"
  pass:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.xl}"
    padding: 32px
  pass-stub:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text-secondary}"
    typography: "{typography.mono-caption}"
    padding: 24px
  badge-verified:
    backgroundColor: "{colors.verified-tint}"
    textColor: "{colors.verified}"
    typography: "{typography.caption}"
    rounded: "{rounded.sm}"
    height: 24px
    padding: 0 8px
  badge-self-reported:
    backgroundColor: transparent
    textColor: "{colors.text-secondary}"
    typography: "{typography.caption}"
    rounded: "{rounded.sm}"
    height: 24px
    padding: 0 8px
  badge-difficulty:
    backgroundColor: transparent
    textColor: "{colors.text-secondary}"
    typography: "{typography.caption}"
    rounded: "{rounded.sm}"
    height: 24px
    padding: 0 8px
  chip-pattern:
    backgroundColor: "{colors.pattern-tint}"
    textColor: "{colors.pattern}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    height: 24px
    padding: 0 10px
  chip-filter:
    backgroundColor: transparent
    textColor: "{colors.text-secondary}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    height: 32px
    padding: 0 12px
  chip-filter-selected:
    backgroundColor: "{colors.surface-overlay}"
    textColor: "{colors.text-primary}"
  streak-chip:
    backgroundColor: "{colors.primary-tint}"
    textColor: "{colors.primary-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    height: 28px
    padding: 0 10px
  nav-item:
    backgroundColor: transparent
    textColor: "{colors.text-secondary}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 0 12px
  nav-item-active:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text-primary}"
  tab:
    backgroundColor: transparent
    textColor: "{colors.text-secondary}"
    typography: "{typography.label}"
    height: 40px
    padding: 0 4px
  tab-active:
    textColor: "{colors.text-primary}"
  segmented:
    backgroundColor: "{colors.well}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 4px
  segmented-option-active:
    backgroundColor: "{colors.surface-overlay}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.sm}"
  solve-dock:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.xl}"
    height: 56px
    padding: 0 12px
  solve-capsule:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.full}"
    height: 48px
    padding: 0 8px
  tab-bar:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.text-tertiary}"
    typography: "{typography.caption}"
    height: 64px
  avatar-sm:
    rounded: "{rounded.full}"
    size: 24px
  avatar-md:
    rounded: "{rounded.full}"
    size: 32px
  avatar-lg:
    rounded: "{rounded.full}"
    size: 48px
  avatar-xl:
    rounded: "{rounded.full}"
    size: 80px
  kbd:
    backgroundColor: "{colors.surface-overlay}"
    textColor: "{colors.text-secondary}"
    typography: "{typography.mono-caption}"
    rounded: "{rounded.xs}"
    height: 20px
    padding: 0 6px
  modal:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.xl}"
    padding: 24px
  popover:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    padding: 8px
  tooltip:
    backgroundColor: "{colors.surface-overlay}"
    textColor: "{colors.text-primary}"
    typography: "{typography.caption}"
    rounded: "{rounded.sm}"
    padding: 6px 8px
  toast:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: 12px 16px
  code-block:
    backgroundColor: "{colors.well}"
    textColor: "{colors.text-primary}"
    typography: "{typography.code}"
    rounded: "{rounded.md}"
    padding: 16px
  page:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.text-primary}"
    typography: "{typography.body}"
  divider:
    backgroundColor: "{colors.hairline}"
    height: 1px
  divider-strong:
    backgroundColor: "{colors.hairline-strong}"
    height: 1px
  card-edge-highlight:
    backgroundColor: "{colors.edge-highlight}"
    height: 1px
  focus-indicator:
    backgroundColor: "{colors.focus-ring}"
    width: 2px
  modal-scrim:
    backgroundColor: "{colors.scrim}"
  # Landing stage only (light, mask and shading live in .impeccable/design.json)
  pass-stage:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.xl}"
    padding: 36px
  pass-stage-stub:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text-primary}"
    typography: "{typography.mono-caption}"
    width: 30%
    padding: 24px
  lit-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.xl}"
    padding: 24px
  example-tag:
    backgroundColor: transparent
    textColor: "{colors.text-tertiary}"
    rounded: "{rounded.xs}"
    height: 20px
    padding: 0 6px
  # Documented exception: the guide's identity mark is gold app-wide
  sarathi-avatar:
    backgroundColor: "{colors.primary-tint}"
    textColor: "{colors.primary-ink}"
    rounded: "{rounded.full}"
    size: 36px
  # Learning
  lesson-sheet:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    padding: 48px
  level-tab:
    backgroundColor: "{colors.surface-overlay}"
    textColor: "{colors.text-secondary}"
    rounded: "{rounded.lg}"
    height: 52px
  level-tab-active:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    height: 60px
  step-figure:
    backgroundColor: "{colors.well}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    padding: 24px
  quiz-block:
    backgroundColor: "{colors.pattern-tint}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    padding: 24px
  quiz-option:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    height: 48px
    padding: 10px 16px
  contents-sheet:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    padding: 32px 40px
  pattern-node:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    height: 56px
    padding: 8px 10px
  pattern-node-next:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.text-primary}"
  sql-editor:
    backgroundColor: "{colors.well}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: 12px 16px
---

# Mahayuddh Design System

Version 5. The product moved from a dark interface to a light textbook look
(owner's decision, 2026-12-23; see PRODUCT.md). The public landing keeps the
dark stage. This file replaces every earlier spec.

## Overview

**Creative North Star: "A textbook a student owns"**

**What this is.** Mahayuddh teaches DSA from zero and is where a squad of
2–7 developers practices it together: lessons, one daily problem, timed
solves, verified proof, shared streaks, 1v1 challenges, side-by-side
approaches. Effort is celebrated with friends, never surveilled.

**The feel.** Warm paper on a desk. Pages are sheets with a firm edge and a
soft shadow. Headings and lesson text are set in a book face; controls are
not. Gold marks what to do next and highlights the term to remember. Pen
blue draws the figures and the links.

**Signature move: the Pass.** The four artifacts people share (Today's
Battle Pass, the Verified Proof card, the Squad Streak card, and the 1v1
Challenge Pass) are built like physical event passes: a main body and a
perforated stub, with notches cut into the edges at the tear line. The
stub holds the serial details in small mono caps: problem number, date,
squad, verification. Nothing else in the product uses this shape. When
people see a perforated card on X or LinkedIn, it should be recognizably a
Mahayuddh Pass.

**Principles every screen follows.**

1. **One focal point.** Each screen has exactly one element that is
   unmistakably the reason it exists, usually a Pass, a problem, or a single
   primary action. Everything else is quieter in size, weight, and color.
2. **Curiosity before completeness.** Show the gap, then let people close
   it: "3 of your squad solved this · fastest 14:22 by @priya" beats a table
   of times. Code from other people is hidden behind a Reveal control until
   the viewer has made their own attempt or chooses to look.
3. **Open loops stay visible.** An unbroken streak, an unanswered challenge,
   and a weekly goal at 7/10 are always one glance away (the sidebar user
   card, the Arena rail, the mobile top bar).
4. **Progressive disclosure.** The top level shows a title, a difficulty,
   who's involved, and one action. Runtime details, history, and edge cases
   expand on demand through tabs, disclosures, and hover previews.
5. **No dead ends.** Every finished action offers the next one. A solve
   leads to "Explain your approach", "Challenge someone to beat 14:22", and
   "Compare with your squad". An empty state always says what to do.
6. **Honest data.** Show only what was measured. Verified and self-reported
   solves look different. A recommendation with one reason says "1 reason".
   Empty means empty. Nothing is back-filled.

**Voice.** Plain, warm, and specific, the way a good teammate talks.
Sentence case everywhere. Name actions with verbs ("Start battle",
"Explain your approach", "Challenge Rahul"). Numbers carry units ("14m 22s",
"7 of 10 solved"). Product nouns are Arena, Battle, Revenge (re-attempting a
problem you failed), Squad, Streak, Proof, Approach, Pattern, Primer,
Notebook, and Sheet. Never use jargon written to sound impressive; the
banned list is under Do's and Don'ts.

**The landing stage (scoped register).** The public landing is the one
dark place, and the one place the product is put on a stage (it carries
`data-theme="night"`, which swaps the palette and fonts). Warm light falls on its surfaces, its
pieces sit in 3D depth, the camera moves as the visitor scrolls, and the
motion is big. The app avoids all of this, and every other rule in this file
still binds every other screen. The stage lives in one landing-only
stylesheet and never leaks into globals. Each section below ends with a
"Landing stage" block that describes it as built.

**The Stage Is Scoped Rule.** Light pools, lit faces, perspective,
scroll-linked transforms, and the statement sizes belong to the public
landing only. If a signed-in screen seems to need one of them, the screen
is wrong.

## Colors

Paper and ink carry most of every screen; each hue has one job.

**Paper.** `surface` is the lightest thing on the page, so a sheet reads as
paper on a desk.

| Token | Use |
|---|---|
| `canvas` | The desk: page background, header, theme colour |
| `surface` | Sheets, cards, the sidebar, the Pass body, the tab bar |
| `well` | Inset regions: inputs, code, step figures, segmented tracks |
| `surface-raised` | Hovered rows, popovers, modals, the solve dock, the Pass stub |
| `surface-overlay` | Selected segments, secondary buttons, closed level tabs, table heads |
| `surface-hover` | Hover on an already overlay-toned control |

**Lines.** 1px `hairline` inside and around cards. `hairline-strong` for
sheets, figures, floating layers and control borders. `edge-highlight` is a
white 1px inner top edge on cards and Passes.

**Ink.** `text-primary` (navy-black) for what people came to read,
`text-secondary` for support, `text-tertiary` for metadata, `text-disabled`
for disabled controls only.

**The hues.**

- **Gold, `primary`: action and the highlighter.** A fill, never ink. Primary
  buttons, the streak flame, the live-timer dot, the pattern to start next,
  and, as `primary-tint`, the highlight behind key terms, the current box in
  a figure and text selection.
- **Gold as ink, `primary-ink`.** Gold text and icons (the `text-primary`
  utility; `text-text-primary` is the navy ink): the streak chip, the active
  nav icon.
- **Pen blue, `pattern`: knowledge and links.** Pattern chips, lesson links
  and disclosures, list markers, figure pointers and outlines, the quiz and
  SQL task panels, the focus ring and the text caret.
- **Green, `verified`: proven or correct.** Verified solves, a right answer,
  a finished lesson, a "done" box in a figure, mastery bars. A self-reported
  solve is never green.
- **Red, `error`.** Errors, wrong answers, destructive actions, a broken
  streak, a pattern that needs revision.

**The Highlighter Rule.** `#F3B52F` is never text or a thin icon on paper.
If gold must be read, use `primary-ink`.

**The One Gold Rule.** A page has one gold action. A self-contained block
with its own controls (a step figure, a SQL editor, a course card) may carry
its own.

**Code.** Five `code-*` colours: keyword plum, string teal, number rust, type
blue, comment grey italic. Function names are `text-primary` at 600.

**Difficulty is not a color.** Easy, Medium, and Hard use a neutral badge
with a three-pip meter (one, two, or three filled pips) next to the word.
This keeps gold and green unambiguous. Pips are `text-secondary`, and
empty pips are `hairline-strong`.

**Tints and lines.** Each hue has a solid `-tint` for fills. Borders in a
hue use it at 20–40% alpha.

**The Identity Mark Exception.** Sarathi's avatar, the chariot-wheel mark
in `primary` on `primary-tint` inside a 1px gold ring at 30% (36px, or 28px
small), renders in gold app-wide. It is the guide's identity mark, not an
action, and it is the only gold that is not the primary action, the live
timer, or the streak flame. It never becomes a filled gold control, it
doesn't count against the one-gold-button rule, and it doesn't license gold
for any other identity (people, squads, badges, labels).

**Night (landing only).** `[data-theme='night']` restores the dark palette:
canvas `#0A0B0E`, surface `#141518`, ink `#EDEDEF`, gold `#F5B83D` (also
gold ink), verified `#3DDC97`, pattern `#8B91F7`, error `#F26D78`.

**Landing stage: the lamp.** Two warm channel triplets in CSS, so each use
sets its own alpha: `stage-light` (`--light`, light in the air: pools, the
Pass's top-edge highlight, the hero sheen) and `stage-face` (`--face`, the
same lamp on a dark face: Pass body and stub, lit cards, lit top borders).
Faces also carry a black bottom shade (about 20%). Neither is gold, and
neither fills text, a control or a border on its own.

**The One Lamp Rule.** The stage has one light source, overhead and a little
to the left. Nothing glows from within, and no hue is ever used as light.

## Typography

- **Literata (book).** Headings, big numerals, and all paragraph, list and
  definition text inside a lesson sheet. 600 for headings.
- **Source Sans 3 (interface).** Everything people operate: navigation,
  buttons, labels, forms, lists, section headings at 18px, and the controls
  and quiz question inside a lesson. Loaded with `size-adjust: 106%` so it
  sits level with the mono.
- **JetBrains Mono (measurement and code).** Timers, times, problem numbers,
  code, SQL, figure values, kbd hints, Pass serials. Tabular; ligatures off,
  so `<=` and `!=` read as typed.
- **Space Grotesk** is the wordmark (and the landing headings). **Geist** is
  landing only.

| Token | Face | Size / line | Use |
|---|---|---|---|
| lesson-title | Literata 600 | 34 (28 mobile) / 1.15 | Lesson page title |
| display-md | Literata 600 | 28 / 34 | Page titles, problem title on the Arena Pass |
| title | Literata 600 | 21 / 27 | Sheet and section headings |
| numeral-xl | Literata 600 | 44 / 46 | Streak and hero counts |
| numeral-md | Literata 600 | 28 / 31 | Inline stats |
| lesson-lead | Literata 400 | 17 / 27 | Lesson summary, `text-secondary` |
| lesson-body | Literata 400 | 16 / 26 | Lesson paragraphs and lists |
| heading | Source Sans 600 | 18 / 26 | Section headings on app pages |
| body | Source Sans 400 | 15 / 24 | Default text |
| label | Source Sans 500 | 14 / 20 | Buttons, nav, tabs, forms |
| caption | Source Sans 500 | 12 / 16 | Metadata, badges |
| mono-display | JetBrains Mono 500 | 48 / 48 | Solve time on a Pass |
| mono-lg | JetBrains Mono 500 | 20 / 28 | Dock timer, leaderboard times |
| mono / code | JetBrains Mono 400 | 14 / 20, 14 / 22 | Durations, code |
| mono-caption | JetBrains Mono 500 | 12 / 16, +0.06em | Pass serials, kbd |

**Rules.**

- UI weights are 400, 500 and 600. Bold marks only a box that just changed in
  a figure. Italics only for code comments and SQL `NULL`.
- Sentence case everywhere. Uppercase is for Pass serials.
- No eyebrow or kicker text above headings.
- Times are `14:22` in mono when they are the hero, `14m 22s` in text.
- Numbers that change are tabular.

**Landing stage: statements.** The landing speaks in short sentences set
very large (the `statement-*` tokens: hero and close, default beat, and a
statement sharing its row), Space Grotesk 600, balanced, 10–16ch wide.
Measured values inside them use `statement-numeral`; words never do. Words
brighten from 12% to full as they cross the reading line, and are fully lit
at rest. The aside is Geist 400 17/28 in `text-secondary`, up to 34rem.

## Layout

**Grid.** Everything sits on an 8px grid, with 4px only for icon-to-label
gaps and tight inline clusters. Card padding is 24px on desktop and 16px on
mobile. Gaps between sections are 32–40px on desktop and 24–32px on mobile.
Give something more space above it than below it.

**Breakpoints.** Mobile is 390px (designed at iPhone width, works from
360px). Tablet is 768px. Desktop is 1280px and wider; the layout also holds
at 1024px with the sidebar collapsed to icons.

**Desktop shell (1280px+).**

- **Sidebar**: 248px, `surface`, with a hairline right edge. From top to
  bottom: the wordmark; a search button showing "Search" and ⌘K; the
  primary nav (Arena, Learn, Practice, Squad, Feed, Challenges,
  Leaderboard, Notebook); a quiet "Sheets" group listing pinned roadmaps; and pinned to
  the bottom, the user card (avatar, name, @handle, squad name, streak
  chip).
- **Header**: 56px, `canvas` at 86% with an 8px blur and a hairline. Breadcrumb on the left; on
  the right, the LeetCode sync status, the notification bell, and at most
  one contextual action for the page.
- **Content**: centered in the remaining width, max 1120px, with a 40px
  gutter. Reading pages narrow to 680px.
- **Solve dock**: floats 16px above the bottom edge, centered on the
  content column, max 720px wide, 56px tall. It's there only while a battle
  is active, or as a single quiet line when idle on practice pages. Content
  gets 96px of bottom padding so the dock never covers the last row.

**Mobile shell (390px).**

- **Top bar**: 56px with the wordmark (or the page title on inner pages),
  the streak chip, and search. A menu button opens the slide-in drawer for
  everything outside the five tabs.
- **Tab bar**: 64px plus the safe area, five tabs (Arena, Learn, Practice,
  Squad, Feed), icon over label.
- **Solve capsule**: a 48px pill floating 12px above the tab bar while a
  battle runs.
- Touch targets are at least 44px. Multi-column layouts stack in priority
  order, and the focal element always comes first.

**Reading pages.** A lesson is a 776px sheet beside a 208px sticky contents
list from 1024px (1040px together). Course pages and SQL practice are one
1040px sheet laid out as an open book. The language picker is a single 776px
column of sheets. The solve dock is hidden on all of them unless a battle is
running. Signed out, these pages add their own 16px (24px
from 768px) gutter.

**Composition pattern: focal plus rail.** Most app screens use one wide
focal column (about 2/3) and one quiet rail (about 1/3) on desktop. On
mobile the rail stacks below the focal content. The focal column leads with
the screen's single hero element. The rail holds open loops (challenges
waiting, weekly goal, streak status) as compact rows, never as competing
cards of equal weight.

**Density.** Lists show 5–7 items before a "Show all" link. No dense data
grids on general screens. The Roadmap Matrix and Leaderboard are the only
tabular screens, and even they use 48px rows with generous padding.

**Landing stage rhythm.** One `stage-max` (1200px) container with the shell
gutters. Beats use `beat-padding`, tighter for "what it isn't" and more open
at the close. From 1024px a 12-column grid alternates statement and piece;
below that they stack, statement first. The 64px nav is transparent until the
page has scrolled 12px.

## Elevation & Depth

Paper on a desk: tone separates regions, and warm brown-tinted shadows lift
what you read or what floats.

| Layer | Treatment | Examples |
|---|---|---|
| Ground | `canvas` | Page |
| Card | `surface` + `hairline` + top `edge-highlight`, no shadow | App cards, rows, Pass |
| Sheet | `surface` + `hairline-strong` + lifted | Lesson sheet, contents and course sheets |
| Floating | `surface-raised` + `hairline-strong` + lifted | Popovers; hovered interactive cards |
| Dock | `surface-raised` + `hairline-strong` + `0 12px 32px -8px rgba(40,34,20,0.28)` | Solve dock and capsule |
| Overlay | `surface-raised` + `hairline-strong` + overlay over `scrim` | Modals, ⌘K, drawer |

- **lifted:** `0 8px 24px -8px rgba(40, 34, 20, 0.2)`
- **overlay:** `0 24px 64px -16px rgba(40, 34, 20, 0.28)`
- Figures and code sit inset (`well`), never shadowed.
- No glows. The one exception is the verified seal's 12px bloom at 20%, which
  fades.
- Blur is used only on the sticky header.

**Landing stage: light and depth.** Depth on the stage comes from light and
perspective (1400–1700px), not tone alone. Each piece has a `stage-light`
pool behind it and a soft black contact shadow 34px below. Statements sit on
a far layer and pieces on a near layer that drift against each other.

**The Floor Rule.** On the stage, every piece sits on a contact shadow under
its own pool of light. Nothing floats.

## Shapes

**Radii.** `xs` 4px is for kbd keys. `sm` 6px is for badges. `md` 8px is
for buttons, inputs, and nav items. `lg` 12px is for cards and popovers.
`lg` also rounds lesson sheets, step figures and quiz blocks. `xl`
16px is for Passes, modals, and the solve dock. `full` is for avatars,
chips, and the mobile capsule. Nested elements use a radius one step
smaller than their container.

**The Pass shape.** A rounded `xl` rectangle split into a body and a stub
by a perforation:

- **Landscape (desktop and share images)**: the stub is the right ~28%.
  The perforation is a vertical dashed hairline (4px dash, 4px gap). Two
  16px semicircular notches are cut into the top and bottom edges where the
  perforation meets them, showing the canvas through.
- **Portrait (mobile)**: the stub is the bottom ~30%, with a horizontal
  perforation and notches cut into the left and right edges.
- **The body** holds the hero content: title, the hero number, the social
  line, and the action.
- **The stub** sits on `surface-raised` and holds 3–4 stacked serial lines
  in `mono-caption`, such as `NO. 518`, `12 OCT 2026`, `SQUAD KSHATRIYA`,
  and a status line or verified seal.
- **Share ratios**: 1200×630 for link previews (X, LinkedIn) and 1080×1350
  for portrait image shares.

**Icons.** Lucide, 1.5px stroke, 16px inline with text and 20px in
navigation, always `currentColor`. The streak flame is the Lucide flame
filled with `primary` when the streak is alive today, outlined in `primary`
when today isn't done yet, and outlined in `text-tertiary` when the streak
is broken. No emoji as icons.

**Avatars.** Always circles. The fallback is initials in `text-secondary`
on `surface-overlay`. In a stack, avatars overlap by 8px with a 2px
`canvas` ring, showing three at most, then a "+2" counter in the same
circle style.

**The Pass on the landing stage.** The same shape, cut for real: notches
20px across are cut through with a CSS mask so the light shows through. The
stub is 30% wide behind a dashed perforation, or below 768px a fixed 116px
(120px on the hero) under a horizontal one. Lit cards also take `xl`.

## Components

Each component has one job. The token blocks above define the default
dimensions; this section defines anatomy, states, and behavior.

### Actions

- **Primary button** (gold). The one action the screen exists for: "Start
  battle", "Accept challenge", "Join squad". 40px tall, or 48px for the hero
  action on a Pass or landing page. Hover and press darken the gold, and
  loading swaps the label for a spinner while keeping the width. Disabled
  is `surface-overlay` with `text-disabled`, never a faded gold.
- **Secondary button.** `surface-overlay`, hover `surface-hover`. Next to a
  primary, or alone on screens with no gold action.
- **Ghost button.** Tertiary actions, toolbar actions, and "Show all".
- **Danger button.** Only inside confirmation dialogs ("Leave squad").
- **Icon button.** 36px square (44px on mobile), ghost styling, and a
  tooltip naming the action.

### Inputs

- **Text input / textarea.** A `well` fill, 1px `hairline` border, and a
  2px `focus-ring` on focus. The label sits
  above in `label`. Helper or error text sits below in `caption`, with
  errors in `error` and a fix in plain words ("Handle not found on
  LeetCode. Check the spelling or skip it for now.").
- **Segmented control.** 2–4 options for switching views of the same data
  (This week / All time).
- **Tabs.** Underline tabs: a 2px `text-primary` underline marks the active
  tab. For 3–6 sibling sections of one page.
- **Filter chips.** A row of `chip-filter` items for narrowing a list.
  Selected is `surface-overlay` with `text-primary`.
- **Search / ⌘K.** A wide trigger in the sidebar and header that opens the
  command palette (see Overlays).

### Status and identity

- **Difficulty badge.** The word plus a 3-pip meter, neutral (see Colors).
- **Verification badge.** `badge-verified`: a check icon plus "Verified".
  `badge-self-reported`: a 1px `hairline-strong` outline plus
  "Self-reported". Every solve shows one of the two.
- **Pattern chip.** Pen blue, rounded full, with the pattern name ("Sliding
  window"). It links to the Pattern Hub.
- **Streak chip.** A flame and count in `primary-ink` on `primary-tint` ("14"), with a tooltip "14-day
  squad streak". In its "today not done" state the flame is outlined.
- **Avatar stack with a social line.** Up to three avatars plus one
  sentence: "Priya, Rahul and 1 more solved this · fastest 14:22". This is
  the curiosity hook and should sit right next to the primary action.
- **Presence-free.** No green "online" dots and no "typing…" indicators.
  The product is async by design.

### The four Passes (signature)

All four share the Pass shape. Body content is described top to bottom.

1. **Today's Battle Pass** (Arena hero). Body: problem title
   (`display-md`); a meta row with the difficulty badge, pattern chip, and
   `No. 518` in mono; the social line with avatar stack and fastest squad
   time; then the primary "Start battle" plus a ghost "Open on LeetCode".
   Stub: `NO. 518`, the date, the squad name, and "3 of 5 solved". Once you
   solve it, the same Pass becomes your Proof card in place, and the next
   actions appear beneath it.
2. **Verified Proof card.** Body: problem title, then the solve time in
   `mono-display` as the hero, then the previous attempt struck through
   with the improvement ("23:40 → 15:06 · 8m 34s faster"), then the
   verification badge. Stub: @handle, date, `NO. 518`, and the green
   verified seal: a 48px circle outline with a check and the word
   "Verified". If the solve is self-reported, there is no seal; the stub
   says "Self-reported" plainly.
3. **Squad Streak card.** Body: the flame plus the count in `numeral-xl`
   ("14 days"), the squad name, and a 7-day row of small dots per member
   showing who kept it alive each day (filled is solved, hollow is
   missed). Stub: the squad name, "Since 28 Sep", and the member count.
   A squad streak is the run of consecutive days on which every active
   member logged at least one solve. It is never a sum of personal
   streaks.
4. **1v1 Challenge Pass.** Body: "Rahul challenged you" in `title`, the
   problem title, the time to beat in `mono-display` ("38:11"), and
   Rahul's one-line note in quotes. Primary "Accept challenge" and ghost
   "Not now". Stub: `FROM @RAHUL`, `TO @PREM`, the date, and the status
   (Open / Beaten / Expired).

The Pass is the only place where the composition gets dramatic: the
biggest type on the screen, the most negative space, the most contrast.
Everything around it steps down.

### Learning

- **Lesson sheet.** One page of paper: `surface`, `hairline-strong`, `lg`,
  lifted; padding 16×32px, 32px from 640px, 48px from 768px; 48–56px between
  blocks, 40–48px inside the block list. Opens with the summary, then blocks,
  then "Now try these" as a ruled list. Key terms (bold) get the highlighter:
  a `primary-tint` band behind the middle 80% of the line.
- **Level tabs** (Beginner, Intermediate, Advanced; pattern lessons). Page
  tabs on the sheet's top edge. The open one is 60px, `surface`, and joins
  the paper; closed ones are 52px `surface-overlay`. Each carries a hint line
  from 768px. The choice is remembered.
- **Lesson contents.** A rail with a `hairline-strong` left rule; the current
  lesson gets a 2px ink segment, finished ones a green check.
- **Step figure.** The frame every stepped picture shares: a `well` box with
  `hairline-strong`, caption, picture, up to three mono readouts per row, one
  sentence of what just happened (live region, height reserved), then Back
  (outlined), "Step 2 of 6", and a gold Next that becomes "Start again".
  Nothing autoplays. A legend says "now" and "done".
  - **Window.** A joined row of boxes, `primary-tint` inside the window, a
    3px pen-blue frame that slides (300ms, ease-out), "in" (blue) and "out"
    (red) above, indexes below.
  - **Cells.** Separate boxes in a row or grid with blue pointer names below.
    Current: 2px blue border on `primary-tint`. Done: green border on
    `verified-tint`.
  - **Graph.** Circles and lines in one SVG, up to 460px. Lines are
    `text-tertiary`; the lit path is thicker pen blue. Current and done use
    the same colours as cells.
- **Quiz block** ("check"). A `pattern-tint` panel with the question, 48px
  option buttons, and after a pick: a green or red border, a check or cross,
  and "Right." or "Not quite." with the reason. Any option can be tried.
- **Language-only text and code.** The reader sees one of C++, Java or
  Python. Code blocks have the three tabs; paragraphs, list items,
  definitions and quiz text written for another language are left out. One
  choice drives the whole page and is remembered.
- **Other lesson blocks.** Definition lists are hairline-ruled rows (152px
  term column from 640px). Program output is a `surface-overlay` box headed
  "It prints". Hints and answers are closed disclosures with a pen-blue
  summary.
- **Course page.** An open book, never one long list. Folder tabs on the top
  edge switch course (Code from zero, DSA patterns, SQL from zero), each at its
  own address. Below a line and one gold Start or Continue, the left page
  (264px, `surface-raised`) holds the chapters with counts and the right page
  holds the open chapter: ruled, numbered lessons with a one-line summary and a
  green check. The open chapter joins the right page the way a folder tab joins
  its sheet. The highlighter marks the next lesson. Below 1024px the chapters
  are one row of chips to swipe. Arrow keys move between chapters, and the open
  one is kept in the address. SQL practice uses the same book.
- **Breadcrumbs.** Course, then chapter, each a link, above a lesson's title.
  The title itself isn't repeated in the trail.
- **Language picker.** A `pattern-tint` "not sure" box, then one sheet per
  language: the same program, four short facts, its own gold button.
- **Next lesson card.** On Home for someone still learning: one linked sheet.
- **Pattern map.** Every pattern as a tree under the one to learn first: an
  indented outline, or left to right once the container is 1000px wide, with
  1.5px `hairline-strong` connectors. Nodes are 124px wide there, 56px tall
  at least. Next: gold fill. Read or mastered: `pattern-tint`. Unwritten:
  dashed and grey. A green bar counts solves; a check or a red arrow marks
  mastered or revise.
- **SQL runner.** A mono editor on `well` (blue border on focus, ⌘/Ctrl+Enter
  runs), a gold Run, "Put it back" once edited, and a ruled result table with
  a `surface-overlay` head. A task is a `pattern-tint` panel with "Check my
  query", answering "Right." or "Not yet." and why. Errors are plain words in
  an `error-tint` box.
- **Answer box.** Ends every programming lesson: a `pattern-tint` panel with
  the language tabs, a mono editor on `well` that starts with the frame every
  program needs, and a gold "Check my program". It answers "Right." or "Not
  yet." and why, then what the program printed or the error message, and names
  the line to look at. Python runs in the browser. C++ and Java need a login.
- **Solved on another site.** A lifted sheet: the form on the left, the dated
  list on the right (stacked below 1024px). Never marked verified.

### Lists and rows

- **Problem row.** 56px. Status glyph (empty circle, half circle for
  attempted, green check for verified, neutral check for self-reported),
  title, difficulty badge, pattern chip, and on the right, the squad social
  hint ("2 solved") and best time in mono. Hover lifts to `surface-raised`
  and reveals a "Start" ghost button.
- **Leaderboard row.** 56px. Rank in `numeral-md` (top three are
  `text-primary`, the rest `text-secondary`; no medals and no gold), avatar,
  name and @handle, the metric in mono, and a change indicator (↑2 / ↓1 /
  —). The current user's row is pinned with a `surface-overlay` fill.
- **Feed item.** Avatar, a one-line sentence ("Priya solved Coin Change II
  in 14:22"), a relative timestamp, and an optional embedded mini-Pass or
  approach excerpt. When it applies, a quiet "Proven useful" note appears
  when someone acted on the post (solved, copied, or answered). Actions:
  Open, Compare, Reply (on discussions), and a ⋯ menu (Report, Block,
  Delete). No like counts and no infinite scroll; pages load in 20s with
  "Show older".
- **Matrix cell.** A 32px rounded-`sm` square. Empty is `well` with a
  hairline, attempted is `surface-overlay`, self-reported is a
  `text-secondary` outline, and verified is a `verified-tint` fill with a
  green check. Hovering shows a popover with the title, who in the squad
  solved it, and the times.

### Disclosure

- **Accordion.** For edge cases, constraints, and runtime breakdowns. A
  chevron rotates 90°, and the content fades and slides in 8px.
- **Reveal code.** Code from other people starts collapsed behind a `well`
  panel showing the language, line count, and solve time, with a secondary
  "Reveal code" button. If you haven't attempted the problem, the panel
  also says "You haven't attempted this yet." Revealing is always the
  user's choice.
- **Hover preview.** On desktop, hovering an avatar or @handle for 400ms
  shows a popover with the person's streak, solves this week, and a "View
  profile" link.

### Shell components

- **Nav item.** 36px, `md`. Active: `surface-raised`, `hairline`, gold-ink
  icon. The mobile tab bar uses the same ink for the active icon.
- **Sidebar user card.** Avatar, name, @handle, squad name, and the streak
  chip. It's an open loop: when today's battle isn't done, the chip shows
  the outlined flame and the line reads "Solve today to keep 14".
- **Solve dock (desktop).** Left: a pulsing gold dot and the elapsed time
  in `mono-lg`. Center: the problem title and difficulty badge. Right:
  Notes (ghost), Pause (icon), and the primary "Submit solve". When idle it
  collapses to one line: "No battle running" plus a "Pick a problem" ghost
  link. It's hidden on reading pages.
- **Solve capsule (mobile).** A gold dot, the time in mono, a truncated
  title, and a 36px check button to submit. Tapping it expands a bottom
  sheet with the full dock.
- **Notification bell.** A small gold dot when there's something unread. The popover groups items as
  Challenges (new, beaten), Squad (goals, weekly recaps), Practice (revenge
  due), and Contests, with "Mark all read" and a push-alerts toggle.

### Overlays

- **Modal.** For tasks that need protected focus: send a challenge, post to
  the feed, confirm leaving a squad. 480–560px wide on desktop, a bottom
  sheet on mobile. It has a title, an optional one-line description, a
  body, and a footer with the primary action on the right. Esc and the
  scrim close it, unless there's unsaved input.
- **Command palette (⌘K).** 640px wide, anchored 20% from the top. Input
  at the top; results grouped (Problems, Patterns & primers, People,
  Actions); the active row is a `surface-overlay` fill with a ⏎ kbd hint
  at its right end; a footer with ↑↓ ⏎ esc hints in kbd keys.
- **Toast.** Bottom center on desktop (above the dock), top on mobile. One
  line plus an optional action ("Undo"). Auto-dismisses after 5s.

### Empty, loading, and error states

- **Empty** states get a one-line heading and one line saying what will
  appear here and how to make it appear, plus one action. For example:
  "No approaches yet" / "When someone in your squad explains their
  solution, it shows up here." / "Explain yours". No illustrations of sad
  robots.
- **Loading** uses skeletons in `surface-raised` that match the final
  layout and shimmer once every 1.6s. A spinner is only for actions under
  2s.
- **Errors** say what happened and what to do, in human words, with a
  retry. Never show provider error strings.

### Motion

- **One authored moment: the stamp.** When a solve verifies, the Proof
  card's seal drops in (scale 1.12 → 1, opacity 0 → 1, 280ms, ease-out
  `cubic-bezier(0.16, 1, 0.3, 1)`), the seal bloom fades over 600ms,
  and the improvement line counts up. It happens once per verification.
  Everything else stays subdued.
- **Micro-interactions.** 120–160ms ease-out for hovers and presses, 200ms
  for disclosures, and 240ms for modals and sheets (fade plus an 8px rise).
- **Live timer.** Ticks once per second with tabular digits. No pulsing
  text, only the 2s gold dot pulse.
- **Reduced motion.** Respect `prefers-reduced-motion`: swap every motion
  for an opacity fade of 120ms or less.

### Landing stage

- **Statement, aside, piece.** Every beat is one statement, one aside, and
  one working piece of the product at stage scale: Today's Battle Pass with
  a real timer, the Proof card, the code reveal, Sarathi's nudges, the
  Challenge Pass, and the Squad Streak card.
- **Example tag.** Every demo person and squad carries an "Example" tag:
  Geist 500 at 11px in `text-tertiary`, a 1px `hairline` border, `xs`
  corners, 20px tall, top-right of the piece. The page makes no claims
  about real users, counts, or results.
- **Gold on the landing.** One gold button per view: "Start a squad" in the
  hero and at the close. The demo dock's gold Submit shows only while neither
  is in view. Buttons inside pieces and in the nav are secondary.
- **Solve dock and capsule.** They carry the demo clock down the page and,
  after a submit, confirm "Logged 14:22 · self-reported" briefly.

### Landing stage motion

All moves use `cubic-bezier(0.16, 1, 0.3, 1)`; scroll-linked ones read custom
properties from one passive listener.

- **Opening.** Headline lines rise from below masks, the rest fades up 14px,
  the hero Pass enters from below tilted 18°, the house lights come up, and
  one sheen crosses it. Nothing loops.
- **Scroll.** The hero lifts and dims (`--q`). Pieces enter by rising, turning
  from right or left, or dollying in (`--p`), and each beat tilts up to ±8° as
  it crosses the viewport (`--b`).
- **Inside pieces.** Hidden code clears from a 7px blur on reveal, the streak
  count rolls up, today's dot pops, the dock rises in. The stamp remains the
  one authored moment, firing when the Proof card is 70% visible.
- **Reduced motion, server render and no JavaScript** show the final frame:
  lit, square, in place.

**The Final-Frame Rule.** Every landing motion travels toward a state that
is already correct at rest.

### Browser details

- Text selection is `primary-tint` with `text-primary`.
- The caret is `pattern`.
- Scrollbars are 8px with `surface-overlay` thumbs and no track.
- Focus is a 2px `focus-ring` (pen blue) outline at a 2px offset.
- Action links ("Show all", "Practise on real questions") are pen blue with
  an underline on hover. Quiet inline links are ink with an underline.

## Do's and Don'ts

**Do**

- Give every screen one focal point and let everything else step down.
- Use gold for action and highlighting, pen blue for knowledge and links,
  green for proven or correct.
- Set lesson reading in Literata and keep controls in Source Sans.
- Keep every lesson figure under the reader's control, one step at a time.
- Show a learner only their own language.
- Put the social line ("3 of your squad solved this · fastest 14:22")
  next to the primary action. That's where curiosity turns into action.
- Show the next step after every completion: explain, challenge, compare.
- Distinguish verified from self-reported every time a solve appears.
- Write empty states that say what goes here and how to fill it.
- Use real-looking data in mockups: real LeetCode problem names and
  numbers, plausible mm:ss times, Indian and international first names
  (Priya, Rahul, Arjun, Meera, Sam, Lena), and squads of 3–7.
- Design mobile as the same product: same components, stacked by
  priority, with 44px targets.
- On the landing, tag every demo person and squad "Example".

**Don't**

- Don't set gold as text or headings, add gradient text, or make gold glow.
- Don't bring dark surfaces into the app; the dark palette is the landing's.
- Don't add eyebrows, kickers, or tracked all-caps labels above headings.
- Don't make page structure out of a grid of equal icon-plus-title cards.
  Don't nest cards inside cards.
- Don't use the hero-metric template (huge number, tiny label, row of stat
  tiles) on general screens. Big numbers belong in Passes.
- Don't use dense crypto-style data grids, sparkline walls, progress rings,
  or radar charts as decoration.
- Don't add glassmorphism, neon edges, colored left-border callouts, or
  hard offset shadows.
- Don't use emoji as icons, or mono type as a costume.
- Don't use fake gamification: no XP, coins, points wagers, loot, game levels,
  or casino-style celebrations. No countdown timers built to manufacture
  urgency. The daily pick says "New pick at midnight", not a ticking clock.
- Don't add presence theater: no "online now" dots, no fake activity.
- Don't carry the landing stage into the app: no light pools, lit faces,
  perspective, scroll-linked transforms, or statement sizes on signed-in
  screens.
- **Don't use these words or anything like them:** protocol, telemetry,
  tactical, vector (outside its DSA meaning), intel, operative, mission
  control, command center, wager, reputation points, algorithmic
  prescription, neural, quantum, synergy, unlock your potential, supercharge,
  level up, dominate, crush it, elite. Also no version-number theater like
  "Arena v2.4".
