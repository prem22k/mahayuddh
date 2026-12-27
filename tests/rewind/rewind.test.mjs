/**
 * The year in review says only what was recorded: IST days, no imported
 * history, nothing about squadmates they can't already see, exact sentences.
 *
 * Run: npm run test:rewind
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseYearActivity } from "../../lib/leetcode.ts";
import { buildRewind, buildSquadRewind } from "../../lib/rewind.ts";
import { rewindSeason, rewindYear, yearBoundsUTC } from "../../lib/rewindSeason.ts";
import { fixtures } from "../fixtures/rewind.build.mjs";

const problems = {
  a: { title: "Two Sum", level: "Easy", topics: ["Array", "Hash Table"] },
  w: { title: "Word Ladder", level: "Hard", topics: ["Hash Table", "Breadth-First Search"] },
  s: { title: "Longest Substring", level: "Medium", topics: ["Array", "Sliding Window"] },
  t: { title: "Max Depth", level: "Easy", topics: ["Tree", "Depth-First Search"] },
  x: { title: "Odd One", level: "Easy", topics: ["Database"] },
};
const NOW = Date.parse("2026-12-26T12:00:00+05:30");
const at = (day, time = "20:00:00") => `2026-${day}T${time}+05:30`;
const ev = (slug, kind, day, extra = {}) => ({ slug, kind, at: at(day), sec: null, imported: false, battleId: null, ...extra });
const solved = (day, slug = "a", extra) => ev(slug, "solved", day, extra);
const unix = (date) => String(Date.parse(`${date}T00:00:00Z`) / 1000);
const build = (over = {}) =>
  buildRewind({
    year: 2026, now: NOW, name: "Meera", joinedAt: "2025-01-01T00:00:00Z", leetcode: "none", calendar: null,
    events: [], sessions: [], external: [], lessonsReadAt: [], squad: null, problems, paths: {}, ...over,
  });
const lessons = (...days) => ({ lessonsReadAt: days.map((d) => at(d)) });

describe("days", () => {
  it("turns over at IST midnight", () => {
    const r = build({ events: [{ ...solved("01-01"), at: "2026-03-09T18:29:00Z" }, { ...solved("01-01", "s"), at: "2026-03-09T18:31:00Z" }] });
    assert.deepEqual(r.days, { "2026-03-09": 1, "2026-03-10": 1 });
  });

  it("keeps only the year, up to today", () => {
    const r = build({ events: [{ ...solved("01-01"), at: "2025-12-31T18:29:00Z" }, { ...solved("01-01"), at: "2025-12-31T18:30:00Z" }, solved("12-28")] });
    assert.deepEqual(r.days, { "2026-01-01": 1 });
    assert.equal(r.soFar, true);
    assert.equal(build({ now: Date.parse("2027-01-01T00:00:00+05:30") }).soFar, false);
    assert.deepEqual(yearBoundsUTC(2026), { from: "2025-12-31T18:30:00.000Z", to: "2026-12-31T18:30:00.000Z" });
  });

  it("takes the larger of LeetCode and our own, not the sum", () => {
    const r = build({
      leetcode: "yes",
      calendar: { [unix("2026-03-09")]: 3, [unix("2026-03-10")]: 1, [unix("2025-03-09")]: 9 },
      events: [solved("03-09"), solved("03-10"), solved("03-10", "s")],
    });
    assert.deepEqual(r.days, { "2026-03-09": 3, "2026-03-10": 2 });
  });

  it("counts a timed session and its event once, and ignores imports", () => {
    const r = build({
      events: [solved("03-09", "a", { battleId: "b1" }), solved("03-11", "s", { imported: true }), ev("a", "explained", "03-12")],
      sessions: [{ id: "b1", endedAt: at("03-09") }, { id: "b2", endedAt: at("03-10") }],
    });
    assert.deepEqual(r.days, { "2026-03-09": 1, "2026-03-10": 1 });
    assert.equal(r.solved.total, 1);
  });

  it("treats five solves at one instant as an old import", () => {
    const burst = ["a", "w", "s", "t", "x"].map((s) => solved("03-09", s));
    assert.equal(build({ events: burst }).present, 0);
    assert.equal(build({ events: burst.slice(1) }).solved.total, 4);
  });

  it("starts at the first solve on a connected site when that came before joining", () => {
    const external = [{ key: "codeforces-4-a", difficulty: "Easy", at: at("02-03") }];
    const r = build({ joinedAt: at("11-12"), external });
    assert.deepEqual([r.from, r.present, r.solved.easy], ["2026-02-03", 1, 1]);
    assert.equal(build({ joinedAt: at("01-05"), external }).from, "2026-01-05");
  });

  it("starts at 1 January with LeetCode, else the day they joined", () => {
    assert.equal(build({ joinedAt: at("11-12") }).from, "2026-11-12");
    assert.equal(build({ joinedAt: at("11-12"), leetcode: "yes" }).from, "2026-01-01");
    assert.equal(build().from, "2026-01-01");
  });
});

describe("runs, breaks and busiest", () => {
  it("runs over a month end and the latest wins a tie", () => {
    const r = build(lessons("01-10", "01-11", "01-12", "03-31", "04-01", "04-02"));
    assert.deepEqual(r.longestRun, { days: 3, from: "2026-03-31", to: "2026-04-02" });
    assert.deepEqual(r.busiest, { on: "2026-04-02", count: 1 });
    assert.equal(build().longestRun, null);
  });

  it("needs 14 absent days for a comeback", () => {
    assert.equal(build(lessons("03-01", "03-15")).comeback, null);
    assert.deepEqual(build(lessons("03-01", "03-16")).comeback, { gap: 14, on: "2026-03-16" });
    assert.deepEqual(build(lessons("01-01", "02-10", "02-11", "04-30")).comeback, { gap: 77, on: "2026-04-30" });
  });

  it("counts weekdays Monday first", () => {
    assert.deepEqual(build(lessons("03-09", "03-15")).weekdays, [1, 0, 0, 0, 0, 0, 1]);
  });
});

describe("solved and topics", () => {
  it("counts different questions once, external ones without a topic", () => {
    const r = build({
      events: [solved("03-09"), solved("03-10"), ev("w", "revisited", "03-10")],
      external: [
        { key: "https://x/1", difficulty: "Hard", at: at("03-11") },
        { key: "https://x/1", difficulty: "Hard", at: at("03-12") },
        { key: "other:y", difficulty: null, at: at("03-12") },
      ],
    });
    assert.deepEqual(r.solved, { total: 3, easy: 1, medium: 0, hard: 1 });
    assert.deepEqual(r.topics, [{ name: "Arrays & Hashing", solved: 1 }]);
  });

  it("uses the pattern's path first, then the most specific topic", () => {
    const events = ["a", "w", "s", "t", "x"].map((slug, i) => solved(`03-0${i + 1}`, slug));
    assert.deepEqual(
      build({ events, paths: { a: "Two Pointers" } }).topics.map((t) => t.name),
      ["Database", "Graph BFS / DFS", "Sliding Window", "Tree DFS", "Two Pointers"]
    );
  });
});

describe("the question", () => {
  const story = (over) => build(over).question?.story;

  it("tries: most misses, then the harder one", () => {
    const events = [
      ev("a", "failed", "03-01"), solved("03-02", "a"),
      ev("w", "attempted", "03-03"), solved("03-04", "w", { sec: 90 }),
    ];
    assert.equal(build({ events }).question.slug, "w");
    assert.deepEqual(story({ events }), { kind: "tries", misses: ["2026-03-03"], solvedOn: "2026-03-04", sec: 90 });
    assert.equal(build({ events: [...events, ev("s", "failed", "03-05"), ev("s", "failed", "03-06"), solved("03-07", "s")] }).question.slug, "s");
  });

  it("long, then hard, then first", () => {
    const events = [solved("03-01", "a", { sec: 1199 }), solved("03-02", "w"), solved("03-03", "s", { sec: 1200 }), solved("03-04", "t", { sec: 21601 })];
    assert.deepEqual(story({ events }), { kind: "long", sec: 1200, solvedOn: "2026-03-03" });
    assert.deepEqual(story({ events: [events[0], events[1], events[3]] }), { kind: "hard", solvedOn: "2026-03-02" });
    assert.deepEqual(story({ events: [events[0], events[3]] }), { kind: "first", solvedOn: "2026-03-01" });
    assert.equal(build({ events: [ev("a", "failed", "03-01")] }).question, null);
  });
});

describe("the remark", () => {
  const remark = (over) => build(over).remark;

  it("comeback", () => {
    assert.equal(remark(lessons("03-01", "03-25")), "Took a 23-day break, then came back. Coming back is the hard part.");
  });

  it("misses, twice and more", () => {
    const events = [ev("w", "failed", "03-01"), ev("w", "failed", "03-02"), solved("03-03", "w")];
    assert.equal(remark({ events }), "Missed Word Ladder twice, then solved it. Keep that habit.");
    assert.equal(remark({ events: [ev("w", "failed", "03-01"), ...events] }), "Missed Word Ladder 3 times, then solved it. Keep that habit.");
  });

  it("a run, in one month, two or three", () => {
    const run = (from, n) => ({ lessonsReadAt: Array.from({ length: n }, (_, i) => new Date(Date.parse(at(from)) + i * 86_400_000).toISOString()) });
    assert.equal(remark(run("03-01", 11)), "Practised 11 days in a row in March. Regular work shows.");
    assert.equal(remark(run("03-28", 7)), "Practised 7 days in a row in March and April. Regular work shows.");
    assert.equal(remark(run("03-30", 40)), "Practised 40 days in a row from March to May. Regular work shows.");
  });

  it("weekends, lessons, a start, nothing", () => {
    assert.equal(remark(lessons("03-07", "03-08", "03-14", "03-15", "03-18", "03-19")), "Most of the work was done on weekends. It still counts.");
    const read = build(lessons("03-02", "03-03", "03-04"));
    assert.equal(read.remark, "Read 3 lessons. The next step is one question a day.");
    assert.equal(read.lessons, 3);
    assert.equal(read.question, null);
    assert.equal(remark({ events: [solved("03-02")] }), "Made a start this year. The next page is blank and ready.");
    assert.equal(remark({}), "A new notebook. The first page is blank and ready.");
    assert.equal(remark({ events: [solved("03-02", "a", { imported: true })] }), "A new notebook. The first page is blank and ready.");
  });
});

describe("squad", () => {
  const member = (id, events) => ({ id, name: id, avatar: null, you: id === "m1", joinedAt: at("02-01"), events });
  const squad = (members, challenges = []) =>
    buildSquadRewind({ year: 2026, now: NOW, id: "sq", name: "Owls", members, challenges, problems, paths: {} });

  it("counts together only on days both solved or revisited", () => {
    const r = build({
      events: [solved("03-01"), ev("a", "failed", "03-02"), solved("03-03")],
      squad: {
        id: "sq", name: "Owls",
        friends: [
          { name: "Arjun", avatar: null, events: [solved("03-01"), solved("03-02"), solved("03-03", "s", { imported: true })] },
          { name: "Priya", avatar: null, events: [] },
        ],
      },
    });
    assert.deepEqual(r.squad.friends, [{ name: "Arjun", avatar: null, together: 1 }]);
  });

  it("of one", () => {
    const r = squad([member("m1", [solved("03-01"), ev("w", "failed", "03-02")])]);
    assert.deepEqual(r.members[0].days, { "2026-03-01": 1 });
    assert.deepEqual([r.solved, r.bestMonth, r.from, r.duel], [1, "2026-03", "2026-02-01", null]);
    assert.equal(r.remark, "The register has its first ticks. The next page is blank and ready.");
    assert.equal(squad([member("m1", [])]).remark, "A new register. The first page is blank and ready.");
  });

  it("of seven", () => {
    const members = Array.from({ length: 7 }, (_, i) => member(`m${i + 1}`, [solved("03-01"), ...(i < 3 ? [solved("04-02", "s")] : [])]));
    const challenge = (from, to, status = "pending") => ({ from, to, status, at: at("03-05") });
    const r = squad(members, [
      challenge("m2", "m1"), challenge("m2", "m1", "completed"), challenge("m1", "m2"),
      challenge("m3", "m4", "completed"), challenge("m5", "m6"), challenge("m5", "m6"), challenge("m5", "m6"), challenge("m5", "m6"),
    ]);
    assert.deepEqual(r.allPresent, ["2026-03-01"]);
    assert.deepEqual(r.bestDay, { on: "2026-03-01", members: 7 });
    assert.equal(r.bestMonth, "2026-03");
    assert.equal(r.solved, 10);
    assert.deepEqual(r.topics, [{ name: "Arrays & Hashing", solved: 7 }, { name: "Sliding Window", solved: 3 }]);
    assert.deepEqual(r.duel, { a: "m2", b: "m1", sent: 3, answered: 1 });
    assert.equal(r.remark, "Everyone showed up on 1 day. That's how a squad stays.");
  });
});

describe("LeetCode's year", () => {
  it("keeps only sane entries of that year", () => {
    const raw = JSON.stringify({
      [unix("2024-02-29")]: 2, [unix("2023-12-31")]: 4, [unix("2025-02-28")]: 1,
      [unix("2024-03-01")]: 0, [unix("2024-03-02")]: 1.5, [unix("2024-03-03")]: 10001, [unix("2024-03-04")]: "3", nope: 1,
    });
    assert.deepEqual(parseYearActivity(raw, 2024), { [unix("2024-02-29")]: 2 });
  });

  it("refuses what isn't a calendar", () => {
    const huge = JSON.stringify(Object.fromEntries(Array.from({ length: 367 }, (_, i) => [String(1_767_225_600 + i), 1])));
    for (const raw of [huge, "[1]", "null", "not json", 5, undefined]) assert.equal(parseYearActivity(raw, 2026), null);
    assert.deepEqual(parseYearActivity("{}", 2026), {});
  });
});

describe("fixtures", () => {
  it("rewind.json is what buildRewind makes today", () => {
    const saved = JSON.parse(readFileSync(new URL("../fixtures/rewind.json", import.meta.url), "utf8"));
    assert.deepEqual(saved, JSON.parse(JSON.stringify(fixtures)));
    assert.equal(saved.middle.present, 9);
    assert.equal(saved.rich.squad.friends.length, 3);
  });
});

it("looks back on this year from 1 December, and points to it from 15 December to 15 January, on Indian days", () => {
  const seen = (iso) => [rewindYear(Date.parse(iso)), rewindSeason(Date.parse(iso))];
  assert.deepEqual(seen("2026-11-30T23:59:00+05:30"), [2025, false]);
  assert.deepEqual(seen("2026-12-01T00:00:00+05:30"), [2026, false]);
  assert.deepEqual(seen("2026-12-15T00:00:00+05:30"), [2026, true]);
  assert.deepEqual(seen("2027-01-15T23:59:00+05:30"), [2026, true]);
  assert.deepEqual(seen("2027-01-16T00:00:00+05:30"), [2026, false]);
});
