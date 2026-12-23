/**
 * Squad rituals (Step 19, Bible §30).
 *
 * Deliberately configuration, not automation. The plan says "automation comes
 * after validation", and the product rule is that a ritual only counts if people
 * actually keep it — a scheduler that nudges on Monday when nobody practises on
 * Monday is noise, not a ritual.
 *
 * Each entry points at a surface that already exists. None of them is a
 * promise the app cannot keep.
 */
export interface Ritual {
  day: string;
  label: string;
  intent: string;
  href: string;
}

export const RITUALS: Ritual[] = [
  {
    day: "Mon",
    label: "Pattern",
    intent: "Read one lesson before anything else.",
    href: "/learn/patterns",
  },
  {
    day: "Tue",
    label: "Race the clock",
    intent: "Solve today's question with the timer on.",
    href: "/home",
  },
  {
    day: "Wed",
    label: "Challenge",
    intent: "Send one challenge, beat somebody's time.",
    href: "/challenges",
  },
  {
    day: "Thu",
    label: "Teach",
    intent: "Write down what worked. The main idea is enough.",
    href: "/practice",
  },
  {
    day: "Fri",
    label: "Revisit",
    intent: "Go back to a question that beat you.",
    href: "/practice",
  },
  {
    day: "Sat",
    label: "Contest",
    intent: "Enter a contest. Learning matters more than the rating.",
    href: "/leaderboard",
  },
  {
    day: "Sun",
    label: "Recap",
    intent: "Look at the week. What did the squad get through?",
    href: "/feed",
  },
];