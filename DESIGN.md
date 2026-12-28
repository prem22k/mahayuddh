---
version: alpha
name: Mahayuddh
description: >-
  A textbook a student owns. Warm paper, Literata for headings and lessons,
  Source Sans for the interface, gold as a highlighter and for action, pen
  blue for links and figures, green for verified proof, and one paper sheet
  per page as the signature.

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
(owner's decision, 2026-12-23; see PRODUCT.md). This file replaces every earlier spec.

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
   card, the side page on Home, the mobile top bar).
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
"7 of 10 solved"). Product nouns are Battle, Revenge (re-attempting a
problem you failed), Squad, Streak, Proof, Approach, Pattern, Primer,
Notebook, and Sheet. Never use jargon written to sound impressive; the
banned list is under Do's and Don'ts.

**The landing page is a book the visitor owns.** It is called "How I Learned to
Code", and it is by whoever is reading. It stands in a gap on a shelf of
friends' books, takes their name on its spine, comes out, opens, and page 1 is
their first line of code. Every page after that is a piece of the product that
works: the figure steps, the hints open, the SQL runs. The same book is beside
the sign-up form and on their profile (`components/book/Portrait.tsx`).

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
  buttons, the streak flame, the live-timer dot, the pattern to start next, the
  solid part of the open place's menu icon, and, as `primary-tint`, the
  highlight behind key terms, the current box in a figure and text selection.
- **Gold as ink, `primary-ink`.** Gold text and icons (the `text-primary`
  utility; `text-text-primary` is the navy ink).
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

## Typography

- **Literata (book).** Headings, big numerals, and all paragraph, list and
  definition text inside a lesson sheet. 600 for headings.
- **Source Sans 3 (interface).** Everything people operate: navigation,
  buttons, labels, forms, lists, facts on a side page, kbd hints, and the
  controls and quiz question inside a lesson. Loaded with `size-adjust: 106%`
  so it sits level with the mono.
- **JetBrains Mono (code).** Code, SQL, figure values.
  Tabular; ligatures off, so `<=` and `!=` read as typed.
- The **wordmark** is Literata 650, -0.02em, the face of every heading.

### The mark

A school notebook: gold cover, ink spine like cloth tape, and a white name
label with an M in Literata. It's "a textbook a student owns".

- The cover and spine appear only here, in the 2026 rewind, and in the menu's
  Notebook icon, where the cover turns gold on the open page.
- Beside the wordmark its box is about 1.35 times the font size (9px gap at
  18px text). On desktop, hovering that link peeks the cover open.
- 16px uses its own drawing, on the pixel grid. Nothing is smaller.
- Keep space around it at least as wide as the spine.
- Never recolour the parts.
- The label holds only the M, or the reader's own name in the rewind.
- `components/landing/Brand.tsx` draws it; `node scripts/build-icons.mjs`
  builds the icon files.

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

**Rules.**

- UI weights are 400, 500 and 600. Bold marks only a box that just changed in
  a figure. Italics only for code comments and SQL `NULL`.
- Sentence case everywhere.
- No eyebrow or kicker text above headings.
- Times are `14:22` in tabular Literata when they are the hero, `14m 22s` in
  text.
- Numbers that change are tabular.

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
  a search button showing "Search" and ⌘K; the menu; a quiet "Sheets"
  group listing pinned roadmaps; and pinned to the bottom, the user card
  (avatar, name, @handle, squad name, streak chip), which opens your profile,
  with Settings and Sign out under it.
- **Menu**: Home, then three groups with quiet labels: Practise (Learn,
  Practice, Companies, Contests), Friends (Squad, Feed, Challenges, Leaderboard) and You
  (Profile, Notebook, Rewind). `components/layout/Sidebar.tsx` holds the list;
  the drawer and the tab bar read it. On the icon rail a thin line stands in
  for each label.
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
  A menu button opens the slide-in drawer: the whole menu in its groups, then
  choosing a question, stuck requests, sheets, settings and sign out.
- **Tab bar**: 64px plus the safe area, five tabs (Home, Learn, Practice,
  Companies, Squad), 24px icon over label: what to do today, where to learn it
  and practise it, the test it's for, and the friends to do it with. Feed isn't
  a tab: it's empty until you have a squad, and Home shows its latest. It
  steps aside while a keyboard is open.
- **Solve capsule**: a 52px bar floating 12px above the tab bar while a
  battle runs.
- Touch targets are at least 44px. Multi-column layouts stack in priority
  order, and the focal element always comes first.

**Reading pages.** A lesson is a 776px sheet beside a 208px sticky contents
list from 1024px (1040px together). Course pages and SQL practice are one
1040px sheet laid out as an open book. The language picker is a single 776px
column of sheets. The solve dock is hidden on all of them unless a battle is
running.

**Composition pattern: page and side page.** A sheet with a wide main column
and a narrow `surface-raised` side page. On mobile the side page stacks below.
The main column leads with the screen's single hero element. The side page
holds open loops (challenges waiting, weekly goal) as ruled rows.

**Density.** Lists show 5–7 items before a "Show all" link. No dense data
grids on general screens. The squad table and Leaderboard are the only
tabular screens, with generous padding.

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
- No glows.
- Blur is used only on the sticky header.

## Shapes

**Radii.** `xs` 4px is for kbd keys. `sm` 6px is for badges and segments.
`md` 8px is for buttons, inputs, tabs in the sidebar, and folds. `lg` 12px is
for sheets, folder tabs, modals, popovers and the solve dock. `full` is for avatars, filter chips and round buttons. Nested
elements use a radius one step smaller than their container.

**Share images.** Link previews are 1200×630 paper with ink sans-serif type. The
site's own adds a sheet, the highlighter stroke and a sliding-window figure.

**Menu icons.** Drawn for this site (`components/layout/NavIcons.tsx`): things
from a student's desk and school bag, all with one pen. A 24-unit grid, a 1.6
line with round ends, level lines that climb a little to the right, and one part
of each thing inked in solid. On the open page that part is gold and the thing
is put to use: the lamp bends, the page turns. Under a mouse it does the same,
in 160ms. A new place gets its own drawing, never a stock icon.

**Other icons.** Lucide, 1.5px stroke, 16px inline with text, always
`currentColor`. The streak flame is the Lucide flame filled with `primary` when
the streak is alive today, outlined in `primary` when today isn't done yet, and
outlined in `text-tertiary` when the streak is broken. No emoji as icons.

**Avatars.** Always circles. The fallback is initials in `text-secondary`
on `surface-overlay`. In a stack, avatars overlap by 8px with a 2px
`canvas` ring, showing three at most, then a "+2" counter in the same
circle style.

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
- **Hold to delete.** For one small thing of your own: a note, a write-up, a
  request for help. Hold for 700ms while red fills the button from the left.
  Let go, slide off or scroll, and it drains back in 200ms. A toast says what
  happened. If the reader needs a sentence of warning, ask in a dialog instead.
- **Icon button.** 36px square (44px on mobile), ghost styling, and a
  tooltip naming the action.

### Inputs

- **Text input / textarea.** A `well` fill, 1px `hairline` border, and a
  2px `focus-ring` on focus. The label sits
  above in `label`. Helper or error text sits below in `caption`, with
  errors in `error` and a fix in plain words ("Handle not found on
  LeetCode. Check the spelling or skip it for now.").
- **Segmented control.** 2–4 options for switching views of the same data
  (This week / All time). The picked option is a `surface` key, 4px inside a
  `surface-overlay` track. It slides to a new pick, front edge first.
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

Home is one sheet: today's question with its gold button, a side page of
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
  address. After the first finished lesson, "6 of 24 lessons done", its
  percentage and a green bar sit under the line of intro, never 0%. Below that
  and one gold Start or Continue sits the contents list (see The paper sheet
  kit). SQL practice uses the same book.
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
- **Tables a query uses.** One `surface` box right above the query, in examples
  and questions alike: a 44px line per table with its name in pen blue, its
  column names and a chevron. A line opens in place to show the rows, only when
  pressed. How two tables match is written under the box. Nothing follows the
  reader down the page.
- **Answer box.** Ends every programming lesson: a `pattern-tint` panel with
  the language tabs, a mono editor on `well` that starts with the frame every
  program needs, and a gold "Check my program". It answers "Right." or "Not
  yet." and why, then what the program printed or the error message, and names
  the line to look at. Python runs in the browser; C++ and Java run on our server.
- **Solved on another site.** A lifted sheet: the form on the left, the dated
  list on the right (stacked below 1024px). Never marked verified.

### Lists and rows

Rows are ruled lines on a sheet, not boxes.

- **Question row.** Status control, title with a second metadata line,
  difficulty, and a pen-blue text action. The next one to do has its title
  highlighted in `primary-tint`.
- **Leaderboard row.** A 64px table row: place (15px 600, no medals and no
  gold; a quiet en dash at no points), avatar (from 640px), username linking
  to their page, how many easy, medium and hard, points (17px 600) and a
  pen-blue "Challenge". Zero counts are quiet. Below 768px the three counts
  move under the name ("2 hard, 1 medium, 4 easy"), and below 640px
  "Challenge" moves under the points. Your row is
  `primary-tint` with "(you)" and no "Challenge". The page says your points
  in one line above the table, with its only gold button; contest ratings (one
  list per site) and your college sit on the side page from 1280px, below it
  on anything narrower.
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

- **Nav item.** 36px index tab in the sidebar with a 20px icon: 32px in a window
  under 780px tall, so the whole menu fits a small laptop, and 44px on the icon
  rail. The open section's tab is cut from the page: `canvas` fill,
  `hairline-strong` edge, no right border, 600 weight, ink icon with its solid
  part in gold. Hover is `surface-overlay`.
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
- **Notification bell.** A small gold dot when there's something unread. Opening it marks what it
  shows as read; those stay listed until it closes. The popover groups items as
  Challenges (new, beaten), Squad (goals, weekly recaps), Practice (revenge
  due), and Contests, with "Mark all read" and a push-alerts toggle.

### Overlays

- **Modal.** For tasks that need protected focus: send a challenge, post to
  the feed, choose a question. A `surface` panel with `hairline-strong`, `lg`
  and the overlay shadow over `scrim`, 520–640px wide. Composers and pickers
  dock to the bottom as a sheet with a grab handle below 768px. Esc and the
  scrim close it.
- **Popover.** `surface`, `hairline-strong`, `lg`, lifted. It grows out of the
  button that opened it. A row's ⋯ menu (`OverflowMenu`) takes the focus, moves
  with the arrow keys, and gives the focus back when it closes.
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
  final layout and fade once every 1.6s. When a list inside a page arrives, its
  skeleton is wiped off from left to right, never over data we already had. A
  spinner is only for short actions. A button that asks several sites counts
  the answers ("2 of 3 checked"). Never show a made-up percentage.
- **Errors** are an `error-tint` box (`lg`, 12×16px) with the message in
  `text-primary`, what to do in human words, and a secondary "Try again".
  Never show provider error strings.

### Motion

- **Micro-interactions.** 120–160ms ease-out for hovers and presses, 200ms
  for disclosures and menus, and 240ms for modals and sheets (an 8px rise). A
  panel is solid within 100ms, so its words never show over the page's words.
  Modals and menus close at once.
- **Switch.** The knob stretches as it sets off, then settles.
- **Pen tick.** Mark a question solved and the tick is written the way a
  teacher does it: a short press down, a breath, a quick flick past the ring,
  then it settles inside. 300ms, only for that press, never when a page opens.
- **Live timer.** Ticks once per second with tabular digits. No pulsing
  text, only the 2s gold dot pulse.
- **Reduced motion.** Respect `prefers-reduced-motion`: things are simply
  there, with no fade instead. Nothing may wait for an animation to end.

### Landing page

- **Example label.** The names on the shelf and the demo squad are made up and
  labelled so. The page makes no claims about real users, counts, or results;
  every number on it comes from the content itself.
- **One big moment.** The book comes out, turns, opens and becomes page 1, in
  about four seconds; a tap opens it at once. With reduced motion, or where the
  browser can't draw it, page 1 is simply there.
- **Pages.** Paper with its number at the foot, one idea on each. The back cover
  is the same blue cloth.
- **The shelf** is a finished picture (`components/landing/shelf/pictures`);
  only the visitor's own book is drawn live. `scripts/shelf` makes the picture.

### Sign in and join

- **The only way in.** Every page but the landing page, privacy and terms
  needs an account, so a signed-out visitor to any other page lands here.
- **The door says what is behind it.** Under the wordmark, one line names what
  they came for ("You're opening Binary Search. It's free, you just need an
  account.", the name in ink, semibold). Otherwise it reads "Learn coding,
  DSA and SQL from zero, with your friends." A squad invite shows its own banner instead.
- **Google before the form.** The social buttons sit above the email form, with
  the consent line under them. Google refuses to sign anyone in inside another
  app's browser, so its button is gone there: one line says why, and a button
  copies the page's link to open in a real browser.
- **The right tab first.** `?mode=` wins, an invite opens Create account, and
  so does a shared page on a device that has never signed in. Otherwise Sign
  in. The tab is right in the first paint, and signing in lands on that page.

### Rewind

`/rewind` and `/squad/[id]/rewind` are the one place that shows the whole
notebook instead of a sheet from it: no app frame, the closed cover from the
mark with the reader's name on its label, then one opening at a time (two
pages on a laptop, one on a phone).

- **Print, pen, teacher.** Every page is a printed sentence with a gap. The
  drawing makes the case, the pen fills the gap, then a teacher adds a short
  note. Only here and on shared pictures is there handwriting (Literata
  Italic, pen blue), and only here is `error` red praise instead of an error.
- **Its other exceptions.** The gold cover and strips of tape are objects, not
  actions, and the "Promoted to 2027" stamp is pen blue. One row or column on a
  page may carry the highlighter.
- **One clock.** Page turns, drawing and music share a 600ms beat, 16 to a
  page. Music is made in the browser, starts only from "Open the notebook",
  and stops with pause, mute or a hidden tab. With reduced motion every page is
  already drawn and waits to be turned.
- **What it may say.** Only dated, recorded work, on Indian days. No ranks,
  percentiles or comparisons, and nothing that singles out who did less: a
  squad's register is in joining order. With nothing to show it is a cover and
  a blank first page.
- **Season.** From 15 December to 15 January, Home and the squad page point to
  it, and the menu shows its year and the icon's gold. The rest of the year
  it's only a place in the menu. On Home it's the notebook itself, lying half
  under the first sheet (the squad's beside it on a laptop), until the reader
  hides it; then it's a row in "Waiting on you". Nothing else on Home may look
  like this.

### Profile

`/profile` is your own page. `/u/[username]` is the same sheet the way others
get it. It reads like a page of a class register: the numbers first, then each
part that explains one of them.

- **The numbers.** Two to four big figures under the name. Each says what a part
  below says, so a hidden part has no number either. One figure alone is left out.

- **The register.** A row for each month and a column for each day, a heavier
  line every fifth day, and the total over a double line. A filled box was
  checked with the site. An outlined one comes from your own marks, and only
  you see it. The shape tells them apart, not the colour. The boxes start on
  the day someone joined, or on their first mark if a site shows an earlier
  one. On your own page today's box is `primary-tint` until it has a mark.
- **Contests.** One graph for each site, each on its own scale, never two on one.
  A step is a contest, not a date. The line above the graph reads the last contest,
  or the one you point at or tap; nothing floats over the page. A place in a
  contest gives the account away, so others see the graphs only with your usernames.
- **Bars** (`Bars` in `components/profile/parts.tsx`). Pen blue, one number at the
  end, longest first. Ten topics, the rest behind "Show all".
- **Easy, medium, hard** are three steps of ink in one thin bar. Difficulty is not
  a colour.
- **GitHub.** A box for each day in four steps of pen blue, a year on a laptop and
  six months on a phone. Off for others until its owner turns it on.
- **Sites that only count.** CodeChef, HackerRank, GeeksforGeeks, Code360,
  InterviewBit and HackerEarth say how many questions someone solved, not which.
  They add to the numbers and the table, never to streaks, points or the
  leaderboard. A site that gives no levels has empty cells, not noughts. Kaggle's
  medals and TensorTonic's machine learning problems aren't coding questions, so
  they are with the badges, never in the table or its total.
- **Badges** keep the site's own picture, its stars filled with gold, or a number
  in the display face where the picture would be, with the site's name under them.
- **What it may say.** To others, only what a site has shown us. No points,
  ranks or levels. A part with nothing in it is left out for them; for you it
  says how to fill it.
- **Hidden parts.** You read "Only you see this." under the heading. Others
  aren't told that anything is hidden.
- **Its gold action.** "Share" when others would find something, otherwise
  "Connect a site". Someone else's page has none.
- **The book.** `CoverSlot` keeps 120×180px beside the name for the reader's
  cover.

### Shared pictures

Link previews (1200×630) are pages of the same notebook: ruled paper, a printed
sentence, what the person did filled in by pen, the mark and the site's address
in print. Names the drawing library can't spell are left out. A profile's
picture has the register under its sentence, with checked days only.

**The rewind ends on finished cards**, and one of them is shared. Each is a real
thing, photographed, with the person's own words printed on it so that the
light, the wear and the weave go over the words too:

1. **A cloth book.** The year gets a title that is true of it ("The Hard Way"),
   stamped in foil, with one mark for each week.
2. **A cricket scoreboard.** Every question solved is a run, and the innings
   isn't over: "137 not out".
3. **A newspaper's front page**, with their best numbers as its stories.

- **Nothing to set, and no two alike.** No colours, titles or layouts to pick.
  The title and the headline come from how they practised, in one of several
  wordings that are all as true. That wording, the cloth, the colour of the
  scoreboard and the table under the newspaper are picked by the person's name
  and the year (`lib/personal.ts`), so they stay the same each time. Black with
  gold is never picked: it is for 100 days or more, and it says so.
- **Making your cards.** Between the last page and the cards, a slip of paper lists
  six silly jobs in handwriting ("Waking up the scorer") and ticks them off. The
  last tick waits until the cards are really made. A press skips ahead.
- **Never an empty card.** A card checks that it was drawn. Until it is there it
  says it is on its way, and one that can't load says so and offers to try again.
- Each card leads with a number its owner is glad to show. A weak number is left
  out, never softened, and nothing compares them with anyone.
- The table under the active card is the page: its colour floods the screen, and
  the buttons take the card's print colour instead of gold.
- One button shares. On a phone it opens the phone's own menu with the finished
  picture (a website can't open an Instagram story with a picture in it), and
  copies the link for a sticker. On a laptop it saves the picture. App logos are
  one colour, the text's own.
- The pictures are 1080×1920, with every word between 250 and 1640 so that no app
  covers it. What is seen on the page is the same drawing as the file.
- They hold only the person's own facts, never a friend's name, and leave only
  when they share them.
- A shared link shows the book. It carries the year itself, signed: name, title,
  the days practised in each week, and how many questions were solved. Anyone
  who has it can see them, and it can't be taken back.
- The mark is never recoloured. The book's cloth and the photos are the only
  colours outside the palette.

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
- On the landing page, say that demo people and squads are examples.

**Don't**

- Don't set gold as text or headings, add gradient text, or make gold glow.
- Don't bring dark surfaces in. There is no dark page.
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
- **Don't use these words or anything like them:** protocol, telemetry,
  tactical, vector (outside its DSA meaning), intel, operative, mission
  control, command center, wager, reputation points, algorithmic
  prescription, neural, quantum, synergy, unlock your potential, supercharge,
  level up, dominate, crush it, elite. Also no version-number theater like
  "Arena v2.4".
