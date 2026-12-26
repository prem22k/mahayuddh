/**
 * The profile page counts a day once, tells what a site showed us from what
 * only its owner sees, and agrees with the recap.
 *
 * Run: npm run test:rewind
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { monthRows, othersSee, patternChapters, yearMarks } from "../../lib/profileRecord.ts";
import { buildRewind } from "../../lib/rewind.ts";

const at = (day, time = "20:00") => new Date(`${day}T${time}:00+05:30`).toISOString();
const unix = (day) => String(Date.parse(`${day}T00:00:00Z`) / 1000);
const event = (slug, when, extra) => ({ slug, kind: "solved", at: when, sec: null, imported: false, battleId: null, ...extra });
const NOTHING = { events: [], sessions: [], external: [], lessonsReadAt: [] };
const year = { from: "2026-01-01", today: "2026-12-26" };
const marks = (over, calendar = null, done = null) => Object.fromEntries([...yearMarks({ ...year, days: [], ...over }, calendar, done)].sort());

it("fills what a site showed us and leaves the rest to its owner", () => {
  const days = [{ day: "2026-12-01", leetcode: false }, { day: "2026-12-02", leetcode: true }];
  const done = { ...NOTHING, external: [{ at: at("2026-12-01") }, { at: at("2026-12-03") }], lessonsReadAt: [at("2026-12-04")] };
  assert.deepEqual(marks({ days }), { "2026-12-01": "checked", "2026-12-02": "checked" });
  assert.deepEqual(marks({ days }, null, done), { "2026-12-01": "checked", "2026-12-02": "checked", "2026-12-03": "own", "2026-12-04": "own" });
});

it("takes LeetCode's days from its calendar when there is one, on the days it names", () => {
  // Solved at 1 at night in India, which is still the day before on LeetCode.
  const days = [{ day: "2026-12-11", leetcode: true }, { day: "2026-12-11", leetcode: false }, { day: "2026-12-14", leetcode: true }];
  const calendar = { [unix("2026-12-10")]: 2, [unix("2025-12-31")]: 1, [unix("2026-12-13")]: 1 };
  assert.deepEqual(marks({ days }, calendar), { "2026-12-10": "checked", "2026-12-11": "checked", "2026-12-13": "checked" });
  assert.deepEqual(marks({ days }), { "2026-12-11": "checked", "2026-12-14": "checked" });
});

it("counts one solve at night once, also when it was timed or ticked here", () => {
  const night = at("2026-12-11", "01:00");
  const done = { ...NOTHING, events: [event("two-sum", night), event("3sum", night, { battleId: "b" })], sessions: [{ id: "b", endedAt: night }] };
  assert.deepEqual(marks({}, { [unix("2026-12-10")]: 2 }, done), { "2026-12-10": "checked" });
  assert.deepEqual(marks({}, null, done), { "2026-12-11": "own" });
  // The first night of the year is still the last day of the year before on LeetCode.
  assert.deepEqual(marks({}, {}, { ...NOTHING, events: [event("two-sum", at("2026-01-01", "01:00"))] }), {});
});

it("has as many days as the recap, with and without LeetCode", () => {
  const solves = ["2026-02-03", "2026-02-28", "2026-12-25"];
  const done = {
    events: [event("a", at("2026-02-03")), event("b", at("2026-03-10", "02:00")), event("c", at("2026-07-01"), { imported: true }), event("d", at("2026-07-02"), { battleId: "s1" })],
    sessions: [{ id: "s1", endedAt: at("2026-07-02") }, { id: "s2", endedAt: at("2026-07-09", "03:00") }],
    external: [...solves.map((d) => ({ key: d, difficulty: null, at: at(d) })), { key: "x", difficulty: null, at: at("2026-05-05") }],
    lessonsReadAt: [at("2026-12-26", "00:10")],
  };
  const days = solves.map((day) => ({ day, leetcode: false }));
  for (const calendar of [null, { [unix("2026-03-09")]: 1, [unix("2026-07-08")]: 4, [unix("2026-08-08")]: 1 }]) {
    const rewind = buildRewind({
      year: 2026, now: Date.parse(at(year.today, "12:00")), name: "R", joinedAt: at("2026-01-05"), leetcode: calendar ? "yes" : "none", calendar,
      squad: null, problems: {}, paths: {}, ...done,
    });
    assert.deepEqual([...yearMarks({ ...year, days }, calendar, done).keys()].sort(), Object.keys(rewind.days).sort());
  }
});

it("starts the register at the first marked month and stops at today", () => {
  const rows = monthRows(new Map([["2027-02-10", "own"], ["2026-12-31", "checked"]]), "2026-05-05", "2027-02-10");
  assert.deepEqual(rows.map((r) => [r.month, r.days.length, r.total, r.before]), [["2026-12", 31, 1, 0], ["2027-01", 31, 0, 0], ["2027-02", 10, 1, 0]]);
  assert.deepEqual([rows[0].days[30], rows[1].days[0], rows[2].days[9]], ["checked", null, "own"]);
});

it("leaves out the days before someone came", () => {
  const before = (marks, joined, today = "2028-02-29") => monthRows(new Map(marks), joined, today).map((r) => [r.month, r.days.length, r.before]);
  assert.deepEqual(before([], "2028-02-29"), [["2028-02", 29, 28]]);
  assert.deepEqual(before([], "2027-01-10"), [["2028-02", 29, 0]]);
  assert.deepEqual(before([["2028-02-12", "own"]], "2028-02-10"), [["2028-02", 29, 9]]);
  // A connected site knows about days from before they joined us.
  assert.deepEqual(before([["2028-01-05", "checked"]], "2028-02-10"), [["2028-01", 31, 4], ["2028-02", 29, 0]]);
});

it("counts each question under every pattern it uses, and none we don't list", () => {
  const questions = [
    { key: "two-sum", topics: ["arrays-hashing"] },
    { key: "3sum", topics: ["arrays-hashing", "two-pointers", "math"] },
    { key: "word-search", topics: ["backtracking"] },
  ];
  const [list, ...others] = patternChapters(["two-sum", "3sum", "codeforces-1-a"], questions);
  assert.deepEqual([list.title, list.started, list.patterns.length], ["Walking through a list", 2, 5]);
  assert.deepEqual(list.patterns.filter((p) => p.solved).map((p) => [p.slug, p.solved]), [["arrays-hashing", 2], ["two-pointers", 1]]);
  assert.ok(others.every((c) => c.started === 0));
});

it("offers a link to send only when others would find something", () => {
  const none = { easy: 0, medium: 0, hard: 0, unrated: 0 };
  const see = (record, mark, started = 0) => othersSee({ record: { solved: [], ratings: [], sites: [], hidden: ["sites"], ...record }, marks: new Map(mark && [["2026-12-01", mark]]), chapters: [{ started }] });
  assert.equal(see({}), false);
  assert.equal(see({}, "own"), false);
  assert.equal(see({}, "checked"), true);
  assert.equal(see({ hidden: ["activity"] }, "checked"), false);
  assert.equal(see({ solved: [none] }), false);
  assert.equal(see({ solved: [{ ...none, unrated: 1 }] }), true);
  assert.equal(see({}, undefined, 1), true);
  assert.equal(see({ ratings: [{}], hidden: ["ratings"] }), false);
  assert.equal(see({ sites: [{}] }), false);
  assert.equal(see({ sites: [{}], hidden: [] }), true);
});
