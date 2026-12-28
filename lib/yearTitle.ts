/**
 * What a year's book is called. Every title is true of the year it is given
 * to, and `why` shows the numbers behind it. Nothing here is a score or a rank.
 */
import type { MarkName } from "@/components/cover/marks";
import { dayName, parts, sayDays } from "@/components/rewind/words";
import { titleFor } from "./personal.ts";
import { solvedCount, type Rewind } from "./rewind.ts";

export interface YearTitle {
  /** The rule, not the words: "number" stays the same when A Hundred Questions becomes Two Hundred. */
  id: string;
  /** What is stamped: at most 28 letters, digits, spaces, hyphens and apostrophes. */
  title: string;
  /** One short sentence that proves it with a number: at most 60 characters. */
  why: string;
  /** The small shape round the cover. */
  mark: MarkName;
}

export type { MarkName };

const FITS = /^[A-Za-z0-9 '-]{1,28}$/;

const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
/** 204 as "Two Hundred and Four". From 1,000 on, whole thousands only. */
const inWords = (n: number, and = " and "): string =>
  n < 20
    ? ONES[n]
    : n < 100
      ? TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : "")
      : n < 1000
        ? `${ONES[Math.floor(n / 100)]} Hundred${n % 100 ? and + inWords(n % 100) : ""}`
        : `${inWords(Math.floor(n / 1000))} Thousand`;
/** 467 as "Four Hundred", 1,043 as "A Thousand": never more than there were. */
const roundWords = (n: number) => inWords(n < 1000 ? n - (n % 100) : Math.min(n - (n % 1000), 10_000)).replace(/^One /, "A ");
const figures = (n: number) => n.toLocaleString("en-IN");

/** Patterns that are one subject to a reader are counted together. */
const SUBJECTS: Record<string, string> = {
  "Arrays & Hashing": "Arrays",
  "Monotonic Stack": "Stacks",
  Stack: "Stacks",
  "Linked List": "Linked Lists",
  "Heap / Top-K": "Heaps",
  "Tree DFS": "Trees",
  "Tree BFS": "Trees",
  "Binary Search Tree": "Trees",
  "Graph BFS / DFS": "Graphs",
  "1D Dynamic Programming": "DP",
  "2D Dynamic Programming": "DP",
  Database: "SQL",
  Math: "Maths",
  String: "Strings",
  Matrix: "Matrices",
};
/** What a year of mostly one subject is called. Any other is "The Art of" it. */
const SUBJECT_TITLES: Record<string, string> = {
  "Prefix Sum": "The Running Total",
  "Two Pointers": "A Tale of Two Pointers",
  "Sliding Window": "Through the Sliding Window",
  Stacks: "Last In First Out",
  "Linked Lists": "One Link at a Time",
  Greedy: "The Greedy Way",
  Trees: "Root to Leaf",
  Trie: "Letter by Letter",
  Graphs: "Every Road Taken",
  "Topological Sort": "First Things First",
  "Union-Find": "Friends of Friends",
  "Shortest Path": "The Shortest Path",
  Backtracking: "Try Another Way",
  "Bit Manipulation": "Bit by Bit",
};

/** What was solved in each subject, the most first. */
export function subjectsOf(r: Rewind) {
  const all = new Map<string, number>();
  for (const { name, solved } of r.topics) all.set(SUBJECTS[name] ?? name, (all.get(SUBJECTS[name] ?? name) ?? 0) + solved);
  return [...all].map(([name, solved]) => ({ name, solved })).sort((a, b) => b.solved - a.solved);
}

/** Every title that is true of the year, the rarest and most personal first and the plain one last. Empty only when nothing was done. */
export function yearTitles(r: Rewind): YearTitle[] {
  const n = r.present;
  if (n === 0) return [];
  const make = (id: string, title: string, mark: MarkName, why: string): YearTitle => ({ id, title, why, mark });
  const share = (k: number, of: number, what: string) => (k === of ? `All ${figures(of)} of your ${what}` : `${figures(k)} of your ${figures(of)} ${what}`);

  const days = Object.keys(r.days).sort();
  /** Days from one to the other, both counted. */
  const span = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / 86_400_000 + 1;
  const inMonths = (first: number, last: number) => days.filter((d) => parts(d)[1] >= first && parts(d)[1] <= last).length;
  /** More than half the days had at least this much. */
  const usual = days.map((d) => r.days[d]).sort((a, b) => a - b)[(n - 1) >> 1];
  const mostlyUpTo = (count: number) => days.filter((d) => r.days[d] <= count).length > n / 2;
  // Today isn't over: it counts once something is done.
  const recorded = span(r.from, r.to) - (r.soFar && !r.days[r.to] ? 1 : 0);

  // LeetCode didn't answer this time, so a day that isn't here proves nothing.
  const whole = r.leetcode !== "failed";
  const total = r.solved.total;
  const done = r.longDay?.of ?? 0;
  const known = whole && solvedCount(r) > 0;

  const long = whole && !!r.longDay && r.longDay.count >= 10 && r.longDay.count >= done * 0.25;
  const every = whole && n >= 5 && n === recorded;
  const allYear = n === span(`${r.year}-01-01`, `${r.year}-12-31`);
  const sundays = r.weekdays[6];
  const daily = whole && n >= 30 && n >= recorded * 0.8 && sundays > 0 && !r.comeback;
  const run = r.longestRun?.days ?? 0;

  const q = r.question;
  const it = q && q.title.length <= 23 ? q.title : "one question";
  // Misses and a solve on one day can be someone trying out the tick box.
  const misses = q?.story.kind === "tries" && q.story.misses[0] < q.story.solvedOn ? q.story.misses.length : 0;

  const { night, early } = r.clock;
  const often = (k: number, part: number) => k >= 5 && k >= r.clock.days * part && k >= n * 0.1;
  const weekend = r.weekdays[5] + sundays;

  const [{ name: subject, solved: inIt } = { name: "", solved: 0 }, { solved: second } = { solved: 0 }] = subjectsOf(r);
  // Questions from other sites have no topic. Even if they all shared one, this one must be ahead.
  const others = Math.max(second, total - r.topics.reduce((sum, t) => sum + t.solved, 0));
  const subjectTitle = SUBJECT_TITLES[subject] ?? `The Art of ${subject}`;

  // Coming back means staying: a day or two after a break is not enough to say it.
  const returns = days
    .map((on, before) => ({ on, before, gap: before ? span(days[before - 1], on) - 2 : 0 }))
    .filter(({ on, gap }) => gap >= 14 && days.filter((d) => d >= on && span(on, d) <= 14).length >= 3);
  const [comeback] = returns.filter(({ before, gap }) => gap >= 30 && before >= 5 && n - before >= 5).sort((a, b) => b.gap - a.gap);
  const back = returns.length >= 3 || !!comeback;
  const season = (first: number, last: number) => whole && inMonths(first, last) >= 8 && inMonths(first, last) >= n * 0.6;

  const months = new Set(days.map((d) => d.slice(0, 7))).size;
  const together = r.squad?.friends[0]?.together ?? 0;

  // At most one title from each row: two that contradict each other, or say the same thing, are never offered together.
  const rows: (YearTitle | false)[][] = [
    [
      every && make("every", allYear ? `Every Day of ${r.year}` : r.from.endsWith("01-01") ? "Every Day So Far" : "Every Day Since I Began", "link", `You practised on all ${n} days ${allYear ? `of ${r.year}` : `since ${dayName(r.from)}`}.`),
      daily && make("daily", mostlyUpTo(3) && !long ? "A Little Every Day" : "Almost Every Day", "drop", `You practised on ${n} of ${recorded} days.`),
    ],
    [
      misses >= 3 && make("until", "Until It Worked", "bulb", `You missed ${it} ${misses} times, then solved it.`),
      misses === 2 && make("third", "Third Time Lucky", "clover", `You missed ${it} twice, then solved it.`),
    ],
    [
      often(early, 0.35) && early > night && make("early", "Before Breakfast", "sunrise", `You practised before 9 am on ${early} mornings.`),
      often(night, 0.45) && make("night", "The Night Shift", "moon", `You practised after 10 pm on ${night} nights.`),
    ],
    [
      whole && n >= 25 && sundays === 0 && make("sundays", "Closed on Sundays", "leaf", `None of your ${n} days was a Sunday.`),
      whole && weekend >= 7 && weekend >= n * 0.6 && make("weekend", weekend === n ? "Weekends Only" : "The Weekend Edition", "kite", `${share(weekend, n, "days")} were a Saturday or Sunday.`),
    ],
    [known && r.solved.hard >= 8 && r.solved.hard >= total * 0.25 && make("hard", "The Hard Way", "peak", `${share(r.solved.hard, total, "questions")} were Hard.`)],
    [
      n >= 30 && sundays > 0 && ["01-26", "08-15", "10-02"].every((d) => r.days[`${r.year}-${d}`]) &&
        make("holidays", "Even on Holidays", "kite", "You practised on 26 January, 15 August and 2 October."),
    ],
    [
      known && r.sql >= 8 && r.sql >= total * 0.4 && make("sql", r.sql >= total * 0.9 ? `Select Star From ${r.year}` : "SQL and Other Stories", "drum", `${share(r.sql, total, "questions")} were SQL.`),
      known && inIt >= 8 && inIt >= total * 0.3 && inIt >= others * 1.5 && FITS.test(subjectTitle) && make("topic", subjectTitle, "nib", `${share(inIt, total, "questions")} were on ${subject}.`),
    ],
    [long && make("longday", "One Very Long Day", "candle", `${n === 1 ? "All" : `${Math.floor((100 * r.longDay!.count) / done)}% of`} your practice was on one day, ${dayName(r.longDay!.on)}.`)],
    [whole && n >= 8 && n <= recorded / 3 && usual >= 8 && make("nothing", "All or Nothing", "firework", `On most of your ${n} days you made ${usual} tries or more.`)],
    [
      whole && !back && inMonths(1, 1) >= 5 && inMonths(1, 1) >= n / 2 && inMonths(4, 12) <= n / 4 && make("january", "The January Plan", "firework", `${share(inMonths(1, 1), n, "days")} were in January.`),
      !back && season(1, 3) && make("strong", "A Strong Start", "sunrise", `${share(inMonths(1, 3), n, "days")} were before April.`),
      season(4, 6) && make("summer", "That Summer", "sunrise", `${share(inMonths(4, 6), n, "days")} were from April to June.`),
      season(7, 9) && make("monsoon", "That Monsoon", "chai", `${share(inMonths(7, 9), n, "days")} were from July to September.`),
      season(10, 12) && parts(r.from)[1] <= 7 && make("late", "Better Late", "snail", `${share(inMonths(10, 12), n, "days")} came after September.`),
    ],
    [
      whole && returns.length >= 3 && make("comeback", `${inWords(returns.length)} Comebacks`, "boomerang", `You came back ${returns.length} times after two weeks or more away.`),
      whole && !!comeback && make("comeback", "The Comeback", "boomerang", `You came back after ${comeback.gap} days, and practised on ${n - comeback.before} more.`),
    ],
    [together >= 10 && together >= n * 0.25 && make("together", "Side by Side", "chai", `You and one friend practised on the same ${together} days.`)],
    [whole && r.lessons >= 5 && r.lessons * 2 > done && make("reader", "Theory First", "book", `You read ${r.lessons} lessons in ${r.year}.`)],
    [!every && run >= 14 && make("run", "The Long Run", "link", `You practised ${run} days in a row from ${dayName(r.longestRun!.from)}.`)],
    [whole && n >= 30 && mostlyUpTo(2) && !daily && !long && make("drops", "Drop by Drop", "drop", `You practised on ${n} days, mostly 1 or 2 questions a day.`)],
    [whole && months >= 5 && run <= 3 && make("whenever", "Whenever I Could", "leaf", `Your ${n} days are spread over ${months} different months.`)],
    [
      known && total >= 100 && make("number", `${roundWords(total)} Questions`, "question", `You solved ${figures(total)} different questions.`),
      r.submissions >= 300 && make("number", `${roundWords(r.submissions)} Tries`, "question", `You pressed Submit on LeetCode ${figures(r.submissions)} times.`),
    ],
    [whole && !back && (n <= 7 || (r.leetcode !== "yes" && parts(r.from)[1] >= 10)) && make("start", "Chapter One", "sprout", `Your book has its first ${n === 1 ? "day" : sayDays(n)} in it.`)],
  ];

  const plain = [`${inWords(n)} ${n === 1 ? "Day" : "Days"}`, inWords(n), inWords(n, " ")].find((t) => FITS.test(t))!;
  return [...rows.flatMap((row) => row.find((t) => !!t) || []), make("days", plain, "tick", `You practised on ${sayDays(n)} in ${r.year}.`)];
}

/** The best thing the year can truly be called, in this person's words. None for a year with nothing in it. */
export function titleOf(r: Rewind): YearTitle | undefined {
  const [best] = yearTitles(r);
  return best && { ...best, title: titleFor(r, best.title) };
}
