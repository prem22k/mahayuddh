/** The leaderboard's sentences. Pure, so every case is tested. */

export const pointsWord = (n: number) => `${n} ${n === 1 ? "point" : "points"}`;

export function countsLine({ easy, medium, hard }: { easy: number; medium: number; hard: number }): string {
  const parts = [hard && `${hard} hard`, medium && `${medium} medium`, easy && `${easy} easy`].filter(Boolean);
  return parts.join(", ") || "Nothing yet";
}

const SOLVE = { label: "Solve a question", href: "/practice" };

export function aboutYou(a: {
  window: "week" | "last_week";
  thisWeek: number;
  lastWeek: number;
  /** A LeetCode name is typed but nobody has checked it is theirs. */
  unchecked: boolean;
  /** A checked LeetCode name, or a connected Codeforces or AtCoder account. */
  connected: boolean;
}): { line: string; note: string; action: { label: string; href: string } } {
  if (!a.unchecked && !a.connected) {
    return {
      line: "You have no points yet.",
      note: "Points come from solves we can see on LeetCode, Codeforces or AtCoder. Connect one, and your new solves count.",
      action: { label: "Connect an account", href: "/settings?tab=practice" },
    };
  }
  const { thisWeek: n, lastWeek: m } = a;
  const line =
    a.window === "week"
      ? n ? `You have ${pointsWord(n)} this week.` : "No points yet this week."
      : m ? `You had ${pointsWord(m)} last week.` : "You had no points last week.";
  if (a.unchecked) {
    return {
      line,
      note: "Your LeetCode solves don't count yet, because we haven't checked that the account is yours. It takes a few minutes.",
      action: { label: "Check my account", href: "/settings#leetcode" },
    };
  }
  const note =
    a.window === "week"
      ? m ? `Last week you had ${m}.` : n ? "Last week you had none." : "One easy question gets you your first."
      : n ? `So far this week you have ${n}.` : "So far this week you have none.";
  return { line, note, action: SOLVE };
}
