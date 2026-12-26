# PRODUCT.md — Mahayuddh

> Source: `Mahayuddh_Product_Operating_System_v2.md` (Product Bible v2, 2026-09-30),
> `MAHAYUDDH_EXECUTION_PLAN.md`, `design.md` v2.0.0, plus user confirmation
> 2026-10-05 on accessibility posture, success metric, and brand latitude.
> Facts inferred without a source are marked [inferred].

## Users

- Primary: students and developers preparing for technical interviews, practicing
  in small squads of 2–7 people they know (college crews, coworkers, friends).
- Also primary since 2026-12-23: students who have never written code and want to
  learn DSA from nothing. They pick C++, Java or Python and see only that one.
- Situation: solo grinding on LeetCode is lonely and stalls; they want
  accountability and to learn how their people think.
- Job: practice DSA consistently with their people, prove what they can do,
  challenge each other, get better together.

## Product

- A place to learn DSA from zero, and a social practice layer around LeetCode.
  Not a judge, not a social network. LeetCode owns judging; Mahayuddh owns the
  teaching and the loop around actual practice:
  **Learn → Battle → Prove → Explain → Challenge → Compare → Improve → Return.**
- What it teaches (Learn): "Code from zero" (programming, speed, the STL and its
  Java and Python equivalents), 23 patterns at Beginner, Intermediate and Advanced,
  and "SQL from zero" with queries that run on the page. Seeing any of it needs
  a free account (owner's decision, 2026-12-26): signed out, only the landing
  page, sign in, privacy and terms open. Rules for the writing:
  content/primers/WRITING.md and content/learn/WRITING.md.
- Core loops: the Battle Loop (daily pick → timed solve → proof → revision),
  the Squad Loop (formation → shared goals → challenges → streaks), the
  Knowledge Loop (approaches, lessons, notebook), the Community Loop (feed,
  suggestions, leaderboard segments).
- Positioning: proof over vanity (no fake gates, no invented stats), async by
  default, private first with explicit sharing, use LeetCode rather than
  becoming it.

## Success

- North-star behavior: squads forming and sticking — **squad retention** is
  the metric design optimizes for (confirmed 2026-10-05). Battles/week and
  explanations written are supporting signals, not the target.

## Constraints (durable)

- Never gate the product on LeetCode: every surface works without a connected
  handle; sync is enhancement, not entry.
- Never invent data: durations, reasons, and standings shown must be measured.
  A one-reason recommendation must not look like a strong one.
- Questions added from other sites are self-reported: they count for a person's
  own streak, and never for leaderboards, squads or the feed.
- No game-UI slop: streaks, flames, and ranks are information, not decoration.
- Every important action has a next action (solve → explain → challenge).
- Honest empty states: nothing is back-filled; unfilled surfaces say so.

## Terminology

- Home ("arena" in code only), Battle (timed solve), Revenge (re-attempt of a failed problem),
  Squad, Sheets/roadmaps, Patterns/topics, Learn, Lessons ("primers" in code and URLs only), Notebook/vault,
  Suggestions/challenges, Streak flame, Contest rating.

## Platform

- Web (Next.js app). Mobile web is the same product at <768px with a drawer,
  5-tab bar, and 44px touch floor — not a separate design language.

## Accessibility

- WCAG 2.2 AA is an **aspiration, fixed opportunistically** (confirmed
  2026-10-05) — not a release gate. New work should clear AA; grandfathered
  failures are tech debt, not blockers. [The Oct 2026 frontend passes
  incidentally brought 11 audited routes to zero AA failures.]

## Brand

- Visual world: a textbook a student owns. Warm paper, Literata for headings and
  lesson text, Source Sans for the interface, gold as a highlighter and for
  action, pen blue for links and figures, green for verified proof, one paper
  sheet per page with ruled rows and folder tabs as the signature, on the
  landing page too. Chosen by the owner on 2026-12-23, replacing the dark
  interface of 2026-10-12. DESIGN.md owns the tokens and rules.
- Wordmark, "Developer Arena" descriptor, taglines, and brand copy **may
  evolve with design passes** (confirmed 2026-10-05).
- Voice: plain, honest, no internal jargon in user-facing copy (no "Bible §N",
  no provider error strings, no fake presence).

## Stack

- Next.js 16 (App Router) + TypeScript + Tailwind + Supabase (Postgres, Auth).
  [inferred from repo; delegated — never explicitly chosen in interview.]
