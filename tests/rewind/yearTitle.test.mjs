/**
 * A year's title is stamped on a picture people share, so it has to be true:
 * each rule at its edge, no two that contradict each other, and words that fit
 * the cover.
 *
 * Run: npm run test:rewind
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { MARKS } from "../../components/cover/marks.ts";
import { inFirstPerson } from "../../lib/yearCaption.ts";
import { yearTitles } from "../../lib/yearTitle.ts";
import { all, at, event, from, lc, NEW_YEARS_EVE, randomFrom, weekdayOf, year } from "./_years.mjs";

const FITS = /^[A-Z0-9][A-Za-z0-9 '-]{0,27}$/;
const weekends = all.filter((d) => weekdayOf(d) % 6 === 0);
const workdays = all.filter((d) => weekdayOf(d) % 6 !== 0);

const some = lc(from("03-01", 10));
/** The same year with `total` questions solved, out of `done` things in all. */
const solved = (total, over, done = total) => ({ ...some, solved: { total, easy: 0, medium: total, hard: 0 }, longDay: { on: "2026-03-01", count: 1, of: done }, ...over });
const hard = (total, n, done) => solved(total, { solved: { total, easy: 0, medium: total - n, hard: n } }, done);
const topics = (total, counts) => solved(total, { topics: Object.entries(counts).map(([name, n]) => ({ name, solved: n })) });
const missed = (n) => year({ events: [...from("03-01", n).map((d) => event("ladder", "failed", d)), event("ladder", "solved", "03-20")] });

const titles = (r) => yearTitles(r).map((t) => t.title);
const byId = (r, id) => yearTitles(r).find((t) => t.id === id);
const why = (r, title) => yearTitles(r).find((t) => t.title === title)?.why;

describe("each title at its edge", () => {
  /** Each of `yes` is only just enough, and each of `no` only just too little. `anyway`: still true when LeetCode didn't answer. */
  const edge = (title, yes, no, { anyway = false } = {}) =>
    it(title, () => {
      for (const [i, r] of [yes].flat().entries()) {
        assert.ok(titles(r).includes(title), `case ${i} should be offered it, not ${titles(r)}`);
        assert.equal(titles({ ...r, leetcode: "failed" }).includes(title), anyway, `case ${i} when LeetCode didn't answer`);
      }
      no.forEach((r, i) => assert.ok(!titles(r).includes(title), `case ${i} should not be offered it`));
    });

  edge("Every Day of 2026", lc(from("01-01", 365), 1, { now: NEW_YEARS_EVE }), [lc(from("01-02", 364), 1, { now: NEW_YEARS_EVE }), lc(from("01-01", 364), 1, { now: NEW_YEARS_EVE })]);
  // Today can still be missing.
  edge("Every Day So Far", lc(all.slice(0, 359)), [lc(all.slice(0, 358)), lc(all.slice(1))]);
  const since = (first, n, read = n) => year({ joinedAt: at(first), lessonsReadAt: from(first, read).map((d) => at(d)) });
  edge("Every Day Since I Began", since("12-22", 5), [since("12-23", 4), since("12-22", 5, 3)]);

  const fourInFive = all.filter((_, i) => i % 5 !== 4);
  edge("A Little Every Day", lc(fourInFive, 3), [lc(fourInFive.slice(1), 3), lc(fourInFive, 4), lc({ ...Object.fromEntries(fourInFive.map((d) => [d, 3])), "03-01": 400 })]);
  edge("Almost Every Day", [lc(fourInFive, 4), { ...lc(from("11-27", 30), 4), from: "2026-11-25" }], [
    lc(fourInFive.slice(1), 4),
    lc(all.filter((d) => d < "03-01" || d > "03-14"), 4),
    lc(all.filter((d) => weekdayOf(d) !== 0), 4),
    { ...lc(from("11-28", 29), 4), from: "2026-11-27" },
  ]);

  edge("Until It Worked", missed(3), [missed(2)], { anyway: true });
  edge("Third Time Lucky", missed(2), [
    missed(1),
    missed(3),
    // All on one day is someone trying out the tick box.
    year({ events: [event("ladder", "attempted", "03-20", "20:00:01"), event("ladder", "attempted", "03-20", "20:00:05"), event("ladder", "solved", "03-20", "20:00:09")] }),
  ], { anyway: true });

  const clock = (days, night, early, n = 20) => ({ ...lc(from("03-01", n)), clock: { days, night, early } });
  edge("The Night Shift", [clock(20, 9, 0), clock(5, 5, 0, 50)], [clock(18, 8, 0), clock(4, 4, 0), clock(5, 5, 0, 51)], { anyway: true });
  edge("Before Breakfast", [clock(20, 0, 7), clock(5, 0, 5)], [clock(23, 0, 8), clock(4, 0, 4), clock(10, 5, 5)], { anyway: true });

  const noSundays = all.filter((d) => weekdayOf(d) !== 0);
  edge("Closed on Sundays", lc(noSundays.slice(0, 25)), [lc(noSundays.slice(0, 24)), lc([...noSundays.slice(0, 25), "12-20"])]);
  const week = (free, busy) => lc([...weekends.slice(0, free), ...workdays.slice(0, busy)]);
  edge("The Weekend Edition", [week(9, 6), week(7, 1)], [week(10, 7), week(6, 1)]);
  edge("Weekends Only", week(7, 0), [week(6, 0), week(20, 1)]);

  edge("The Hard Way", hard(32, 8, 160), [hard(33, 8), hard(7, 7), hard(32, 8, 161)]);

  const three = ["01-26", "08-15", "10-02"];
  edge("Even on Holidays", lc([...three, ...from("03-01", 27)]), [lc([...three, ...from("03-01", 26)]), lc([...three.slice(1), ...from("03-01", 28)]), lc([...three, ...noSundays.slice(40, 70)])], { anyway: true });

  edge("SQL and Other Stories", solved(20, { sql: 8 }), [solved(21, { sql: 8 }), solved(17, { sql: 7 }), solved(20, { sql: 18 }), solved(20, { sql: 8 }, 101)]);
  edge("Select Star From 2026", solved(20, { sql: 18 }), [solved(20, { sql: 17 })]);
  const trees = { "Tree DFS": 5, "Tree BFS": 4 };
  edge("Root to Leaf", [topics(30, { ...trees, Greedy: 6, Trie: 6, Intervals: 6, Backtracking: 3 }), topics(8, { "Tree DFS": 8 })], [
    topics(31, { ...trees, Greedy: 6, Trie: 6, Intervals: 6, Backtracking: 4 }),
    topics(30, { ...trees, Greedy: 7, Trie: 6, Intervals: 6, Backtracking: 2 }),
    // Seven questions from other sites have no topic, and could all be one.
    topics(30, { ...trees, Greedy: 6, Trie: 6, Intervals: 2 }),
    topics(7, { "Tree DFS": 7 }),
  ]);

  const ones = (n) => Object.fromEntries(from("04-01", n).map((d) => [d, 1]));
  edge("One Very Long Day", lc({ "03-01": 10, ...ones(30) }), [lc({ "03-01": 10, ...ones(31) }), lc({ "03-01": 9 })]);
  const big = (n) => ({ ...ones(4), ...Object.fromEntries(from("05-01", n).map((d) => [d, 8])) });
  edge("All or Nothing", [lc(from("03-01", 119), 8), lc(from("03-01", 8), 8), lc(big(5))], [lc(from("03-01", 120), 8), lc(from("03-01", 119), 7), lc(from("03-01", 7), 8), lc(big(4))]);

  const january = from("01-27", 5);
  edge("The January Plan", [lc([...january, "03-31", "04-01", "12-26"]), lc([...january, ...from("02-01", 5)])], [
    lc([...january, "04-01", ...from("12-25", 2)]),
    lc([...january, ...from("02-01", 6)]),
    lc([...january.slice(1), "02-01"]),
    // They came back.
    lc([...from("01-01", 20), ...from("02-25", 5)]),
  ]);
  // Nine days up to both ends of the three months, and six others with the days just outside. Never five before a long break, so nobody has come back.
  const seasons = {
    "A Strong Start": [[...from("01-01", 4), "03-15", ...from("03-28", 4)], ["04-01", "05-20", "07-10", "08-20", "10-05", "11-20"]],
    "That Summer": [[...from("04-01", 4), "06-15", ...from("06-27", 4)], ["03-31", "07-01", "01-20", "08-20", "10-05", "11-20"]],
    "That Monsoon": [[...from("07-01", 4), "09-15", ...from("09-27", 4)], ["06-30", "10-01", "01-20", "03-10", "05-05", "11-20"]],
    "Better Late": [[...from("10-01", 4), "11-10", ...from("12-23", 4)], ["09-30", "01-20", "03-10", "04-20", "06-05", "07-20"]],
  };
  for (const [title, [inside, others]] of Object.entries(seasons)) edge(title, lc([...inside, ...others]), [lc([...inside.slice(1), ...others]), lc(inside.slice(0, 7))]);
  it("is only late for someone who could have started by July", () => {
    const late = lc(from("11-02", 8));
    assert.ok(titles({ ...late, from: "2026-07-31" }).includes("Better Late"));
    assert.ok(!titles({ ...late, from: "2026-08-01" }).includes("Better Late"));
  });

  // Five days, thirty without any, then three in two weeks and two more.
  const back = (before, on, soon, later) => lc([...from("03-01", 5).slice(5 - before), ...from(on, soon), ...from("04-25", later)]);
  // The third day on the fourteenth is still within two weeks.
  const slow = (third) => lc([...from("03-01", 5), ...from("04-05", 2), ...from(third, 3)]);
  edge("The Comeback", [back(5, "04-05", 3, 2), slow("04-18")], [back(5, "04-04", 3, 2), back(4, "04-05", 3, 2), back(5, "04-05", 3, 1), back(5, "04-05", 2, 3), slow("04-19")]);
  edge("Three Comebacks", lc([...from("02-01", 3), ...from("02-18", 3), ...from("03-07", 3), ...from("03-24", 3)]), [lc([...from("02-01", 3), ...from("02-18", 3), ...from("03-07", 3), ...from("03-23", 3)])]);

  const friend = (n, together) => ({ ...lc(from("03-01", n)), squad: { name: "Hostel 4", friends: [{ name: "Asha", avatar: null, together }] } });
  edge("Side by Side", friend(40, 10), [friend(41, 10), friend(9, 9)], { anyway: true });

  const read = (lessons, others) => year({ lessonsReadAt: from("03-01", lessons).map((d) => at(d)), external: from("05-01", others).map((d) => ({ key: d, difficulty: "Easy", at: at(d) })) });
  edge("Theory First", read(5, 4), [read(5, 5), read(4, 0)]);

  edge("The Long Run", lc(from("03-01", 14)), [lc(from("03-01", 13))], { anyway: true });
  const mixed = (small, big) => lc({ ...Object.fromEntries(from("03-01", small).map((d) => [d, 2])), ...Object.fromEntries(from("05-01", big).map((d) => [d, 3])) });
  edge("Drop by Drop", mixed(16, 14), [mixed(15, 15), mixed(29, 0), lc({ ...ones(40), "03-01": 40 })]);
  const monthly = ["02-10", "03-10", "04-10", "05-10"];
  edge("Whenever I Could", lc([...from("01-05", 3), ...monthly]), [lc([...from("01-05", 4), ...monthly]), lc([...from("01-05", 3), ...monthly.slice(1)])]);

  edge("A Hundred Questions", solved(100, {}, 500), [solved(99), solved(100, {}, 501)]);
  edge("Three Hundred Tries", { ...some, submissions: 300 }, [{ ...some, submissions: 299 }], { anyway: true });
  edge("Chapter One", lc(from("03-01", 7)), [lc(from("03-01", 8))]);
  it("is also the first chapter for someone new since October", () => {
    const joined = (day) => titles(year({ joinedAt: at(day), lessonsReadAt: from("11-01", 20).map((d) => at(d)) }));
    assert.ok(joined("10-01").includes("Chapter One"));
    assert.ok(!joined("09-30").includes("Chapter One"));
    const cameBack = year({ joinedAt: at("10-01"), lessonsReadAt: [...from("10-01", 5), ...from("11-10", 5)].map((d) => at(d)) });
    assert.deepEqual(yearTitles(cameBack).map((t) => t.id), ["comeback", "reader", "days"]);
  });
});

describe("the words", () => {
  it("always ends with the number of days, in words", () => {
    const said = { 1: "One Day", 2: "Two Days", 21: "Twenty-One Days", 45: "Forty-Five Days", 100: "One Hundred Days", 101: "One Hundred and One Days", 173: "One Hundred Seventy-Three", 204: "Two Hundred and Four Days", 365: "Three Hundred and Sixty-Five" };
    const seen = new Set();
    for (let n = 1; n <= 365; n++) {
      const plain = yearTitles(lc(from("01-01", n), 1, { now: NEW_YEARS_EVE })).at(-1);
      assert.deepEqual([plain.id, plain.mark], ["days", "tick"]);
      assert.match(plain.title, FITS);
      if (said[n]) assert.equal(plain.title, said[n]);
      seen.add(plain.title);
    }
    assert.equal(seen.size, 365);
    assert.deepEqual(yearTitles(year()), []);
  });

  it("rounds a number down, never up", () => {
    const said = { 100: "A Hundred", 199: "A Hundred", 200: "Two Hundred", 999: "Nine Hundred", 1000: "A Thousand", 1999: "A Thousand", 2000: "Two Thousand", 987654: "Ten Thousand" };
    for (const [n, words] of Object.entries(said)) assert.ok(titles(solved(Number(n))).includes(`${words} Questions`), n);
    for (const few of [solved(99), { ...some, submissions: 299 }]) assert.equal(byId(few, "number"), undefined);
    assert.equal(why({ ...some, submissions: 1043 }, "A Thousand Tries"), "You pressed Submit on LeetCode 1,043 times.");
  });

  it("has a title for every pattern, and only ones that fit for LeetCode's other tags", () => {
    const patterns = [...readFileSync(new URL("../../lib/rewind.ts", import.meta.url), "utf8").matchAll(/^ {2}\["([^"]+)", \[/gm)].map((m) => m[1]);
    assert.equal(patterns.length, 21);
    const topicOf = (name) => byId(topics(10, { [name]: 10 }), "topic");
    for (const name of [...patterns, "Tree DFS", "Tree BFS"]) assert.match(topicOf(name)?.title ?? "", FITS, name);
    const tags = "Math, String, Matrix, Database, Simulation, Sorting, Enumeration, Design, Counting, Number Theory, Ordered Set, Segment Tree, Divide and Conquer, Combinatorics, Queue, Recursion, Bitmask, Geometry, Binary Indexed Tree, Memoization, Hash Function, String Matching, Rolling Hash, Game Theory, Interactive, Data Stream, Monotonic Queue, Brainteaser, Doubly-Linked List, Merge Sort, Randomized, Counting Sort, Iterator, Concurrency, Quickselect, Suffix Array, Sweep Line, Probability and Statistics, Minimum Spanning Tree, Bucket Sort, Shell, Reservoir Sampling, Strongly Connected Component, Eulerian Circuit, Radix Sort, Rejection Sampling, Biconnected Component";
    for (const name of tags.split(", ")) {
      const t = topicOf(name);
      if (t) assert.match(t.title, FITS);
      if (t) assert.ok(t.why.length <= 60, t.why);
    }
    assert.equal(topicOf("Biconnected Component"), undefined);
  });

  it("says why with the real numbers", () => {
    assert.equal(why(missed(3), "Until It Worked"), "You missed Word Ladder 3 times, then solved it.");
    const called = (length) => why({ ...missed(12), question: { ...missed(12).question, title: "Q".repeat(length) } }, "Until It Worked");
    assert.deepEqual([called(23).length, called(24)], [60, "You missed one question 12 times, then solved it."]);
    assert.equal(why(lc(all), "Even on Holidays"), "You practised on 26 January, 15 August and 2 October.");
    assert.equal(why(lc(weekends.slice(0, 9)), "Weekends Only"), "All 9 of your days were a Saturday or Sunday.");
    assert.equal(why(lc({ "03-01": 12 }), "One Very Long Day"), "All your practice was on one day, 1 March.");
    assert.equal(why(lc({ "03-01": 1000, "03-04": 1 }), "One Very Long Day"), "99% of your practice was on one day, 1 March.");
    assert.equal(why(lc([...from("03-01", 5), ...from("06-01", 8)]), "The Comeback"), "You came back after 87 days, and practised on 8 more.");
    assert.equal(why(year({ joinedAt: at("12-20"), lessonsReadAt: from("12-20", 7).map((d) => at(d)) }), "Every Day Since I Began"), "You practised on all 7 days since 20 December.");
  });
});

describe("any year at all", () => {
  const random = randomFrom(7);
  const upTo = (n) => Math.floor(random() * (n + 1));
  const chance = (p) => random() < p;
  const person = () => {
    const [start, length, often, off] = [upTo(359), chance(0.4) ? 360 : upTo(200), random() ** 2, chance(0.2) ? upTo(6) : 9];
    const only = chance(0.1) ? [0, 6] : [0, 1, 2, 3, 4, 5, 6];
    const most = chance(0.5) ? 2 : upTo(30) + 1;
    const mine = all.slice(chance(0.4) ? 0 : start).slice(0, length).filter((d) => weekdayOf(d) !== off && only.includes(weekdayOf(d)) && (often > 0.7 || chance(often)));
    const r = lc(Object.fromEntries((mine.length ? mine : ["12-26"]).map((d) => [d, 1 + upTo(most)])));
    const [total, days] = [upTo(150), upTo(r.present)];
    const other = chance(0.5) ? {} : {
      leetcode: ["yes", "none", "prove"][upTo(2)], from: chance(0.3) ? Object.keys(r.days).sort()[0] : r.from,
      clock: { days, night: upTo(days), early: upTo(days) }, lessons: upTo(60), sql: upTo(total),
      solved: { total, easy: 0, medium: 0, hard: upTo(total) }, topics: [{ name: "Trie", solved: upTo(total) }],
      squad: { name: "Hostel 4", friends: [{ name: "Asha", avatar: null, together: upTo(r.present) }] }, question: missed(1 + upTo(5)).question,
    };
    return { ...r, ...other };
  };
  const people = Array.from({ length: 4000 }, person);

  it("gets at least one title, the plain one last, and every one fits", () => {
    const seen = new Set();
    for (const r of people) {
      const before = JSON.stringify(r);
      const list = yearTitles(r);
      assert.equal(JSON.stringify(r), before);
      assert.equal(list.findIndex((t) => t.id === "days"), list.length - 1);
      assert.equal(new Set(list.map((t) => t.id)).size, list.length);
      for (const t of list) {
        seen.add(t.id);
        assert.match(t.title, FITS);
        assert.ok(t.mark in MARKS, t.mark);
        assert.match(t.why, /^[A-Z0-9].*(\d|twice|first).*\.$/);
        // The same sentence goes in the caption, said by the person.
        assert.doesNotMatch(inFirstPerson(t.why), /\byour?\b/i);
        assert.ok(t.why.length <= 60, t.why);
      }
    }
    // Every rule had its turn here, so the checks above and below mean something.
    assert.equal(seen.size, 28, [...seen].join(" "));
  });

  it("never gets two that contradict each other", () => {
    const never = [
      ["every", "daily", "drops", "run", "whenever", "nothing", "comeback", "weekend", "sundays"],
      ["daily", "drops", "whenever", "nothing", "comeback", "weekend", "sundays"],
      ["early", "night"], ["sundays", "weekend"], ["sundays", "holidays"], ["nothing", "drops"], ["run", "whenever"],
      ["comeback", "january", "strong", "start"], ["january", "strong", "summer", "monsoon", "late"], ["strong", "summer"], ["summer", "monsoon"], ["monsoon", "late"], ["start", "late"], ["longday", "drops"],
    ];
    for (const r of people) {
      const ids = yearTitles(r).map((t) => t.id);
      for (const [one, ...others] of never) if (ids.includes(one)) assert.deepEqual(others.filter((id) => ids.includes(id)), [], `${one}, ${r.present} days`);
      if (ids.includes("longday")) assert.ok(!titles(r).includes("A Little Every Day"));
    }
  });

  it("puts what is rare and personal before what many share", () => {
    const owl = { ...lc(from("06-10", 40), 9), clock: { days: 30, night: 20, early: 0 }, question: missed(3).question };
    assert.deepEqual(yearTitles(owl).map((t) => t.id), ["until", "night", "nothing", "run", "number", "days"]);
  });
});

describe("the facts behind them", () => {
  it("counts a night from 10 pm to 4 am as the evening's, and mornings from 5 to 9", () => {
    const clock = (...times) => year({ lessonsReadAt: times.map(([day, time]) => at(day, time)) }).clock;
    const each = (...times) => clock(...times.map((time, i) => [from("03-01", 20)[i * 2], time]));
    assert.deepEqual(each("21:59:59", "22:00:00", "23:59:59", "00:00:00", "03:59:59", "04:00:00"), { days: 6, night: 4, early: 0 });
    assert.deepEqual(each("04:59:59", "05:00:00", "08:59:59", "09:00:00"), { days: 4, night: 0, early: 2 });
    assert.deepEqual(clock(["03-09", "23:30:00"], ["03-10", "00:30:00"], ["03-10", "03:00:00"]), { days: 1, night: 1, early: 0 });
  });

  it("takes no time from an import, a burst or the same session twice", () => {
    const burst = Array.from({ length: 5 }, (_, i) => event(`p${i}`, "solved", "03-11", "23:00:00"));
    const r = year({
      events: [event("ladder", "solved", "03-09", "23:00:00", { imported: true }), ...burst, event("ladder", "solved", "03-13", "23:00:00", { battleId: "b1" })],
      sessions: [{ id: "b1", endedAt: at("03-13", "23:00:00") }],
    });
    assert.deepEqual([r.clock, r.longDay], [{ days: 1, night: 1, early: 0 }, { on: "2026-03-13", count: 1, of: 1 }]);
  });

  it("sees old solves ticked off a list as one thing, not a long day", () => {
    const ticks = Array.from({ length: 20 }, (_, i) => event(`p${i}`, "solved", "03-09", `20:${String(i).padStart(2, "0")}:00`));
    const r = year({ events: [...ticks, event("ladder", "solved", "03-10", "20:00:00"), event("orders", "solved", "03-10", "20:02:00")] });
    assert.deepEqual([r.busiest.count, r.longDay], [20, { on: "2026-03-10", count: 2, of: 3 }]);
    // LeetCode's own count for the day is not a list.
    assert.deepEqual(lc({ "03-09": 12 }, 1, { events: ticks }).longDay, { on: "2026-03-09", count: 12, of: 12 });
  });

  it("adds up LeetCode's tries for this year only, and knows the last day", () => {
    const r = lc({ "03-09": 3, "03-10": 4 });
    assert.deepEqual([r.submissions, r.to, year().submissions], [7, "2026-12-26", 0]);
    assert.equal(lc(["03-09"], 1, { now: Date.parse("2027-01-02T10:00:00+05:30") }).to, "2026-12-31");
    const calendar = { [String(Date.parse("2025-12-31T00:00:00Z") / 1000)]: 9, [String(Date.parse("2026-01-01T00:00:00Z") / 1000)]: 2 };
    assert.equal(year({ leetcode: "yes", calendar }).submissions, 2);
  });

  it("counts SQL from LeetCode and HackerRank, each question once", () => {
    const sql = (key, day) => ({ key, difficulty: "Easy", at: at(day), sql: true });
    const r = year({ events: [event("orders", "solved", "03-09"), event("orders", "solved", "03-12"), event("ladder", "solved", "03-10")], external: [sql("h1", "03-11"), sql("h1", "03-13"), { ...sql("h2", "03-14"), sql: false }] });
    assert.deepEqual([r.sql, r.solved.total], [2, 4]);
  });
});
