/**
 * The four made-up people in rewind.json, built by the real buildRewind.
 * Regenerate: node --experimental-strip-types tests/fixtures/rewind.build.mjs
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { buildRewind } from "../../lib/rewind.ts";

const now = Date.parse("2026-12-26T12:00:00+05:30");
const at = (day, time = "20:00:00") => `2026-${day}T${time}+05:30`;
const ev = (slug, kind, day, sec = null) => ({ slug, kind, at: at(day), sec, imported: false, battleId: null });
const unix = (day) => String(Date.parse(`2026-${day}T00:00:00Z`) / 1000);

const problems = {
  "two-sum": { title: "Two Sum", level: "Easy", topics: ["Array", "Hash Table"] },
  "valid-parentheses": { title: "Valid Parentheses", level: "Easy", topics: ["String", "Stack"] },
  "best-time-to-buy-and-sell-stock": { title: "Best Time to Buy and Sell Stock", level: "Easy", topics: ["Array", "Dynamic Programming"] },
  "3sum": { title: "3Sum", level: "Medium", topics: ["Array", "Two Pointers"] },
  "longest-substring-without-repeating-characters": { title: "Longest Substring Without Repeating Characters", level: "Medium", topics: ["String", "Sliding Window"] },
  "number-of-islands": { title: "Number of Islands", level: "Medium", topics: ["Array", "Depth-First Search", "Graph"] },
  "word-ladder": { title: "Word Ladder", level: "Hard", topics: ["String", "Breadth-First Search"] },
  "trapping-rain-water": { title: "Trapping Rain Water", level: "Hard", topics: ["Array", "Two Pointers"] },
};
const base = { year: 2026, now, problems, paths: {}, calendar: null, events: [], sessions: [], external: [], lessonsReadAt: [], squad: null };

// Meera: LeetCode all year with a spring break, a squad of four, one question missed twice.
const calendar = {};
for (let t = Date.parse("2026-01-03T00:00:00Z"); t <= Date.parse("2026-12-25T00:00:00Z"); t += 86_400_000) {
  const d = new Date(t);
  const month = d.getUTCMonth() + 1;
  if (month === 4 || month === 5) continue;
  if (month === 9 || d.getUTCDate() % 3 === 0 || d.getUTCDay() === 6) calendar[String(t / 1000)] = 1 + (d.getUTCDate() % 4);
}
calendar[unix("09-14")] = 11;
const meeraEvents = [
  ev("two-sum", "solved", "01-03", 540),
  ev("valid-parentheses", "solved", "02-06", 420),
  ev("best-time-to-buy-and-sell-stock", "solved", "03-12", 660),
  ev("word-ladder", "failed", "06-09", 2400),
  ev("word-ladder", "failed", "07-18", 2100),
  ev("word-ladder", "solved", "08-21", 1860),
  ev("3sum", "solved", "09-03", 1500),
  ev("longest-substring-without-repeating-characters", "solved", "09-12", 900),
  ev("number-of-islands", "solved", "10-15", 1100),
  ev("trapping-rain-water", "solved", "11-27", 2700),
];
const friend = (name, events) => ({ name, avatar: null, events });

export const fixtures = {
  rich: buildRewind({
    ...base,
    name: "Meera",
    joinedAt: "2025-08-01T10:00:00+05:30",
    leetcode: "yes",
    calendar,
    events: meeraEvents,
    lessonsReadAt: [at("01-02"), at("02-05"), at("06-01")],
    squad: {
      id: "00000000-0000-4000-8000-000000000001",
      name: "Night Owls",
      friends: [
        friend("Arjun", meeraEvents.filter((_, i) => i % 2 === 0)),
        friend("Priya", meeraEvents.slice(4)),
        friend("Rahul", meeraEvents.slice(8)),
      ],
    },
  }),
  middle: buildRewind({
    ...base,
    name: "Arjun",
    joinedAt: at("11-12", "09:00:00"),
    leetcode: "none",
    events: [
      ev("two-sum", "solved", "11-12", 780),
      ev("valid-parentheses", "solved", "11-14", 600),
      ev("best-time-to-buy-and-sell-stock", "attempted", "11-21"),
      ev("best-time-to-buy-and-sell-stock", "solved", "11-22", 900),
      ev("3sum", "solved", "11-29", 2220),
      ev("number-of-islands", "solved", "12-05"),
      ev("longest-substring-without-repeating-characters", "failed", "12-13", 1300),
      ev("valid-parentheses", "revisited", "12-19", 300),
    ],
    external: [{ key: "geeksforgeeks:kadane", difficulty: "Medium", at: at("12-20") }],
    lessonsReadAt: [at("11-12")],
  }),
  learner: buildRewind({
    ...base,
    name: "Priya",
    joinedAt: at("10-02", "09:00:00"),
    leetcode: "prove",
    lessonsReadAt: ["10-02", "10-03", "10-10", "10-17", "10-28"].map((d) => at(d)),
  }),
  empty: buildRewind({ ...base, name: "Rahul", joinedAt: at("12-20", "09:00:00"), leetcode: "none" }),
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL("./rewind.json", import.meta.url), JSON.stringify(fixtures, null, 2) + "\n");
}
