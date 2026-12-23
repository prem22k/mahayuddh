---
version: alpha
name: Mahayuddh
description: >-
  A textbook a student owns. Warm paper, Literata for headings and lessons,
  Source Sans for the interface, gold as a highlighter and for action, pen
  blue for links and figures, green for verified proof, and one paper sheet
  per page as the signature. The public landing stays dark.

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
  sheet:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    padding: 32px
  pass:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    padding: 32px
  pass-stub:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text-secondary}"
    width: 30%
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
    typography: "{typography.label}"
  chip-pattern:
    backgroundColor: transparent
    textColor: "{colors.pattern}"
    typography: "{typography.label}"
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
    textColor: "{colors.text-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    height: 24px
    padding: 0 8px
  nav-item:
    backgroundColor: transparent
    textColor: "{colors.text-secondary}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 0 16px 0 12px
  nav-item-active:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.text-primary}"
  segmented:
    backgroundColor: "{colors.surface-overlay}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 4px
  segmented-option-active:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.sm}"
  solve-dock:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    height: 56px
    padding: 0 12px
  solve-capsule:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    height: 52px
    padding: 0 6px 0 16px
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
    typography: "{typography.caption}"
    rounded: "{rounded.xs}"
    height: 20px
    padding: 0 6px
  modal:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    padding: 24px
  popover:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    padding: 8px
  tooltip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-secondary}"
    rounded: "{rounded.md}"
    padding: 2px 8px
  toast:
    backgroundColor: "{colors.surface}"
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
  nav-edge-highlight:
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
  folder-tab:
    backgroundColor: "{colors.surface-overlay}"
    textColor: "{colors.text-secondary}"
    rounded: "{rounded.lg}"
    height: 52px
  folder-tab-active:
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
  contents-list:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text-primary}"
    width: 264px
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

**Signature move: the paper sheet.** A signed-in page is one white sheet on
the desk, with ruled rows, folder tabs on its top edge, a side page where one
is needed, breadcrumbs, and serif headings. Pages read like a textbook, not a
set of cards. See The paper sheet kit.

**Principles every screen follows.**

1. **One focal point.** Each screen has exactly one element that is
   unmistakably the reason it exists, usually a problem or a single
   primary action. Everything else is quieter in size, weight, and color.
2. **Curiosity before completeness.** Show the gap, then let people close
   it: "3 of your squad solved this · fastest 14:22 by @priya" beats a table
   of times. Code from other people is hidden behind a Reveal control until
   the viewer has made their own attempt or chooses to look.
3. **Open loops stay visible.** An unbroken streak, an unanswered challenge,
   and a weekly goal at 7/10 are always one glance away (the sidebar user
   card, the Arena side page, the mobile top bar).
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
| `canvas` | The desk: page background, header, the open sidebar tab, theme colour |
| `surface` | Sheets, modals, popovers, the solve dock, the tab bar |
| `well` | Inset regions: inputs, code, step figures |
| `surface-raised` | Side pages, the sidebar, contents lists, hovered rows, skeletons |
| `surface-overlay` | Segmented tracks, secondary buttons, closed folder tabs, table heads |
| `surface-hover` | Hover on an already overlay-toned control |

**Lines.** 1px `hairline` between rows. `hairline-strong` for sheets, the
lines that divide them, figures, floating layers and control borders.
`edge-highlight` is a white 1px inner top edge on an active nav item.

**Ink.** `text-primary` (navy-black) for what people came to read,
`text-secondary` for support, `text-tertiary` for metadata, `text-disabled`
for disabled controls only.

**The hues.**

- **Gold, `primary`: action and the highlighter.** A fill, never ink. Primary
  buttons, the streak flame, the live-timer dot, the pattern to start next,
  and, as `primary-tint`, the highlight behind key terms, the current box in
  a figure and text selection.
- **Gold as ink, `primary-ink`.** Gold text and icons (the `text-primary`
  utility; `text-text-primary` is the navy ink): the active nav icon.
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
This keeps gold and green unambiguous. Filled pips are `text-secondary`, and
empty pips have a `text-tertiary` outline.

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
  buttons, labels, forms, lists, facts on a side page, kbd hints, and the
  controls and quiz question inside a lesson. Loaded with `size-adjust: 106%`
  so it sits level with the mono.
- **JetBrains Mono (code).** Code, SQL, figure values, and the landing's Pass
  serials. Tabular; ligatures off, so `<=` and `!=` read as typed.
- **Space Grotesk** is the wordmark (and the landing headings). **Geist** is
  landing only.

| Token | Face | Size / line | Use |
|---|---|---|---|
| lesson-title | Literata 600 | 34 (28 mobile) / 1.15 | Lesson, problem and artifact titles |
| display-md | Literata 600 | 28 / 34 | Page titles |
| title | Literata 600 | 21 / 27 | Sheet and section headings |
| numeral-xl | Literata 600 | 44 / 46 | Solve time, time to beat |
| lesson-lead | Literata 400 | 17 / 27 | Lesson summary, `text-secondary` |
| lesson-body | Literata 400 | 16 / 26 | Lesson paragraphs and lists |
| body | Source Sans 400 | 15 / 24 | Default text |
| label | Source Sans 500 | 14 / 20 | Buttons, nav, tabs, forms |
| caption | Source Sans 500 | 12 / 16 | Metadata, badges |
| mono / code | JetBrains Mono 400 | 14 / 20, 14 / 22 | Code |
| mono-caption | JetBrains Mono 500 | 12 / 16, +0.06em | Landing Pass serials |

**Rules.**

- UI weights are 400, 500 and 600. Bold marks only a box that just changed in
  a figure. Italics only for code comments and SQL `NULL`.
- Sentence case everywhere. Uppercase is for the landing's Pass serials.
- No eyebrow or kicker text above headings.
- Times are `14:22` in tabular Literata when they are the hero, `14m 22s` in
  text.
- Numbers that change are tabular.

**Landing stage: statements.** The landing speaks in short sentences set
very large (the `statement-*` tokens: hero and close, default beat, and a
statement sharing its row), Space Grotesk 600, balanced, 10–16ch wide.
Measured values inside them use `statement-numeral`; words never do. Words
brighten from 12% to full as they cross the reading line, and are fully lit
at rest. The aside is Geist 400 17/28 in `text-secondary`, up to 34rem.

## Layout

**Grid.** Everything sits on an 8px grid, with 4px only for icon-to-label
gaps and tight inline clusters. Sheet padding is 16px on mobile and 32px from
640px. Gaps between sections are 32–40px on desktop and 24–32px on mobile.
Give something more space above it than below it.

**Breakpoints.** Mobile is 390px (designed at iPhone width, works from
360px). Tablet is 768px. Desktop is 1280px and wider; the layout also holds
at 1024px with the sidebar collapsed to icons.

**Desktop shell (1280px+).**

- **Sidebar**: 248px, `surface-raised`, with a `hairline-strong` right edge
  that the open section's tab cuts through. From top to bottom: the wordmark;
  a search button showing "Search" and ⌘K; the primary nav (Arena, Learn,
  Practice, Squad, Feed, Challenges, Leaderboard, Notebook); a quiet "Sheets"
  group listing pinned roadmaps; and pinned to the bottom, the user card
  (avatar, name, @handle, squad name, streak chip).
- **Header**: 56px, `canvas` at 86% with an 8px blur and a hairline. The
  section name in `title` on the left; on the right, the LeetCode sync
  status, "Choose a question" when no battle runs, and the notification bell.
- **Content**: centered in the remaining width, max 1120px (most pages hold
  their sheet to 1040px). Reading pages narrow to 680px.
- **Solve dock**: floats 16px above the bottom edge, centered on the
  content column, max 720px wide, 56px tall. It's there only while a battle
  is active, or briefly after one stops unsolved. Content gets 96px of bottom
  padding so the dock never covers the last row.

**Mobile shell (390px).**

- **Top bar**: 56px with the wordmark, the streak chip, search and the bell.
  A menu button opens the slide-in drawer for everything outside the five
  tabs.
- **Tab bar**: 64px plus the safe area, five tabs (Arena, Learn, Practice,
  Squad, Feed), icon over label.
- **Solve capsule**: a 52px bar floating 12px above the tab bar while a
  battle runs.
- Touch targets are at least 44px. Multi-column layouts stack in priority
  order, and the focal element always comes first.

**Reading pages.** A lesson is a 776px sheet beside a 208px sticky contents
list from 1024px (1040px together). Course pages and SQL practice are one
1040px sheet laid out as an open book. The language picker is a single 776px
column of sheets. The solve dock is hidden on all of them unless a battle is
running. Signed out, these pages add their own 16px (24px
from 768px) gutter.

**Composition pattern: page and side page.** A sheet with a wide main column
and a narrow `surface-raised` side page. On mobile the side page stacks below.
The main column leads with the screen's single hero element. The side page
holds open loops (challenges waiting, weekly goal) as ruled rows.

**Density.** Lists show 5–7 items before a "Show all" link. No dense data
grids on general screens. The squad table and Leaderboard are the only
tabular screens, with generous padding.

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
| Sheet | `surface` + `hairline-strong` + lifted | Every page's sheet, Proof and Challenge |
| Floating | `surface` + `hairline-strong` + lifted | Popovers, toast |
| Dock | `surface` + `hairline-strong` + `0 12px 32px -8px rgba(40,34,20,0.28)` | Solve dock and capsule |
| Overlay | `surface` + `hairline-strong` + overlay over `scrim` | Modals, ⌘K, drawer |

- **lifted:** `0 8px 24px -8px rgba(40, 34, 20, 0.2)`
- **overlay:** `0 24px 64px -16px rgba(40, 34, 20, 0.28)`
- Figures and code sit inset (`well`), never shadowed.
- No glows. The one exception is the landing seal's 12px bloom, which fades.
- Blur is used only on the sticky header.

**Landing stage: light and depth.** Depth on the stage comes from light and
perspective (1400–1700px), not tone alone. Each piece has a `stage-light`
pool behind it and a soft black contact shadow 34px below. Statements sit on
a far layer and pieces on a near layer that drift against each other.

**The Floor Rule.** On the stage, every piece sits on a contact shadow under
its own pool of light. Nothing floats.

## Shapes

**Radii.** `xs` 4px is for kbd keys. `sm` 6px is for badges and segments.
`md` 8px is for buttons, inputs, tabs in the sidebar, and folds. `lg` 12px is
for sheets, folder tabs, modals, popovers and the solve dock. `xl` 16px is for
landing pieces. `full` is for avatars, filter chips and round buttons. Nested
elements use a radius one step smaller than their container.

**Share images.** Link previews are 1200×630 dark cards with a warm corner,
gold accents and sans-serif type. They have no perforation or stub.

**Icons.** Lucide, 1.5px stroke, 16px inline with text and 20px in
navigation, always `currentColor`. The streak flame is the Lucide flame
filled with `primary` when the streak is alive today, outlined in `primary`
when today isn't done yet, and outlined in `text-tertiary` when the streak
is broken. No emoji as icons.

**Avatars.** Always circles. The fallback is initials in `text-secondary`
on `surface-overlay`. In a stack, avatars overlap by 8px with a 2px
`canvas` ring, showing three at most, then a "+2" counter in the same
circle style.

**The Pass on the landing stage.** The landing alone keeps the event pass: a
body and a 30% stub with notches 20px across cut through with a CSS mask, so
the light shows through. A dashed line marks the perforation, and the stub
holds serials in small mono capitals. Below 768px the stub moves underneath at
a fixed 116px (120px on the hero). Lit cards also take `xl`.

## Components

Each component has one job. The token blocks above define the default
dimensions; this section defines anatomy, states, and behavior.

### Actions

- **Primary button** (gold). The one action the screen exists for: "Start
  battle", "Accept challenge", "Join squad". 40px tall, or 48px for the hero
  action on a page. Hover and press darken the gold, and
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
  (This week / All time). The picked option is a `surface` key on a
  `surface-overlay` track.
- **Filter chips.** A row of `chip-filter` items for narrowing a list.
  Selected is `surface-overlay` with `text-primary`.
- **Search / ⌘K.** A trigger in the sidebar (and an icon in the mobile top
  bar) that opens the command palette (see Overlays).

### Status and identity

- **Difficulty.** The word plus a 3-pip meter, no box (see Colors).
- **Verification badge.** `badge-verified`: a check icon plus "Verified".
  `badge-self-reported`: a 1px `hairline-strong` outline plus
  "Self-reported". Every solve shows one of the two.
- **Pattern name.** Plain pen-blue text, no pill ("Sliding window"), underlined
  on hover where it links.
- **Streak chip.** A flame and the count in ink on `primary-tint` ("14"). In
  its "today not done" state the flame is outlined.
- **Avatar stack with a social line.** Up to three avatars plus one
  sentence: "Priya, Rahul and 1 more solved this · fastest 14:22". This is
  the curiosity hook and should sit right next to the primary action.
- **Presence-free.** No green "online" dots and no "typing…" indicators.
  The product is async by design.

### The paper sheet kit (signature)

Every signed-in page is built from these. They live in `components/ui/Paper`,
`components/learn` and `components/pass`.

- **Sheet.** One per page: `surface`, `hairline-strong`, lifted, `lg`. Padding
  24×16px, 32px sides from 640px, 32px top and bottom from 768px. A strip for
  intro or filters sits at the top behind a `hairline-strong` line. Sections
  inside are divided by lines, never by more cards. Use it for every page's
  main content.
- **Ruled rows.** `hairline` above, below and between. Use for any list on a
  sheet.
- **Folder tabs.** Tabs on the sheet's top edge: the open one is 60px,
  `surface` and joins the paper; closed ones are 52px `surface-overlay`. 600
  weight with an optional 12px hint. Links when each tab has an address,
  buttons with arrow keys otherwise. Use for sibling views of one page. The
  sheet loses its top corners below 768px.
- **Sheet heading.** A `title` heading, one optional note (15/24,
  `text-secondary`, up to 62ch) and an optional aside.
- **Side page.** A `surface-raised` column behind a `hairline-strong` line
  (above, on mobile), 300–340px wide. Use for what belongs beside the main
  content: what is waiting on you, the squad on a problem. The two shareable
  artifacts (Verified Proof and 1v1 Challenge) are a sheet with a side page
  holding labelled facts (the `Pass` component).
- **Breadcrumbs.** `label` links in `text-secondary` with "/" between them,
  above the page heading. The current page isn't repeated. Use below the top
  level.
- **Contents list.** A 264px left page on `surface-raised` with chapters and
  counts; the open one joins the right page like a folder tab. A green check
  marks a finished chapter, and "Next: …" ends the page. Below 1024px the
  chapters are a row of chips. Use for courses, where reading order matters.

The Arena is one sheet: today's question with its gold button, a side page of
what is waiting on you, and below a line, what is up next and the squad feed.

### Learning

- **Lesson sheet.** One page of paper: `surface`, `hairline-strong`, `lg`,
  lifted; padding 16×32px, 32px from 640px, 48px from 768px; 48–56px between
  blocks, 40–48px inside the block list. Opens with the summary, then blocks,
  then "Now try these" as a ruled list. Key terms (bold) get the highlighter:
  a `primary-tint` band behind the middle 80% of the line.
- **Level tabs** (Beginner, Intermediate, Advanced; pattern lessons). Folder
  tabs on the lesson sheet, with a hint line from 768px. The choice is
  remembered.
- **Lesson contents.** A sticky side list from 1024px: chapters split by
  `hairline-strong` lines, one open at a time; the current lesson is a
  `surface` row at 600, finished ones get a green check.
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
- **Course page.** An open book, never one long list. Folder tabs switch
  course (Code from zero, DSA patterns, SQL from zero), each at its own
  address. Below a line of intro and one gold Start or Continue sits the
  contents list (see The paper sheet kit). SQL practice uses the same book.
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

Rows are ruled lines on a sheet, not boxes.

- **Question row.** Status control, title with a second metadata line,
  difficulty, and a pen-blue text action. The next one to do has its title
  highlighted in `primary-tint`.
- **Leaderboard row.** A 64px table row: rank (15px 600, no medals and no
  gold), avatar, name, the value (17px 600) and a pen-blue "Challenge". Your
  row is `primary-tint`, repeated in a bar stuck to the bottom.
- **Feed item.** Avatar, a one-line sentence ("Priya solved Coin Change II
  in 14:22"), a relative timestamp, and an optional approach excerpt. When
  it applies, a quiet "Proven useful" note appears when someone acted on the post (solved, copied, or answered). Actions:
  Open, Compare, Reply (on discussions), and a ⋯ menu (Report, Block,
  Delete). No like counts and no infinite scroll; pages load in 20s with
  "Show older".
- **Squad table cell.** 32px (44px on mobile), `md`. Hovering shows a
  `surface-overlay` popover with who in the squad solved it.

### Disclosure

- **Fold.** An `md` box with `hairline-strong` and a pen-blue summary. The
  chevron turns 180°.
- **Reveal code.** Code from other people starts hidden, with one line saying
  why and a secondary "Reveal code" button. If you haven't attempted the
  problem, it says so. Revealing is always the user's choice.

### Shell components

- **Nav item.** 40px index tab in the sidebar. The open section's tab is cut
  from the page: `canvas` fill, `hairline-strong` edge, no right border, 600
  weight, gold-ink icon. Hover is `surface-overlay`.
- **Sidebar user card.** Avatar, name, @handle, squad name, and the streak
  chip. It's an open loop: when today isn't done, the chip shows the outlined
  flame and the line reads "Solve today to keep 14".
- **Solve dock (desktop).** A `surface` strip with `hairline-strong` and `lg`.
  Left: a pulsing gold dot (grey when paused) and the time in Literata 600
  22px. Center: the problem title and difficulty. Right: "Notes", "I'm stuck"
  (pen blue), pause, open on LeetCode, the gold "I solved it", and a menu.
  After a stopped, unsolved run it reads "Saved as not solved" with a "Next
  question" button. It's hidden on reading pages.
- **Solve capsule (mobile).** 52px, same surface. A gold dot, the time, a
  truncated title that opens a popover menu, and a 40px round gold check.
- **Solve slip.** Results and questions from the dock open as a 440px popover
  above it, with a `title` heading.
- **Notification bell.** A small gold dot when there's something unread. The popover groups items as
  Challenges (new, beaten), Squad (goals, weekly recaps), Practice (revenge
  due), and Contests, with "Mark all read" and a push-alerts toggle.

### Overlays

- **Modal.** For tasks that need protected focus: send a challenge, post to
  the feed, choose a question. A `surface` panel with `hairline-strong`, `lg`
  and the overlay shadow over `scrim`, 520–640px wide. Composers and pickers
  dock to the bottom as a sheet with a grab handle below 768px. Esc and the
  scrim close it.
- **Popover.** `surface`, `hairline-strong`, `lg`, lifted.
- **Command palette (⌘K).** A 640px modal anchored 20% from the top. Input at
  the top, filter row, results in named groups on `surface-raised` strips; the
  active row is `primary-tint` with a return-key hint.
- **Toast.** One line, bottom center: `surface`, `hairline-strong`, `lg`,
  lifted. It leaves after 5s.

### Empty, loading, and error states

- **Empty** states have no box, icon or illustration. They sit on the sheet:
  a `title` heading, one or two lines (15/24, `text-secondary`, up to 56ch)
  saying what will appear here and how, then the action.
- **Loading** uses `surface-raised` skeletons with `md` corners that match the
  final layout and fade once every 1.6s. A spinner is only for short actions.
- **Errors** are an `error-tint` box (`lg`, 12×16px) with the message in
  `text-primary`, what to do in human words, and a secondary "Try again".
  Never show provider error strings.
  retry. Never show provider error strings.

### Motion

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
  count rolls up, today's dot pops, the dock rises in. The stamp is the one
  authored moment: the Proof card's seal drops in when the card is 70%
  visible.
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
  tiles). A big number stands alone on a sheet with one line that explains it.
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
