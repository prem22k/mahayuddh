import { beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { getGoalsProgress } from "../../lib/data/goals.ts";
import { getSquadDays, getTodayOnSlug } from "../../lib/data/squadActivity.ts";
import { squadMidnightUtcISOFromDayNum, squadTodayDayNum } from "../../lib/squadDays.ts";
import { toggleObjective } from "../../lib/objectives.ts";

// Answers every query on a table with that table's rows, and counts the queries.
let tables, reads;
beforeEach(() => {
  reads = [];
  globalThis.__testSupabase = {
    from(table) {
      reads.push(table);
      const query = new Proxy({}, {
        get: (_, name) => (name === "then" ? (done) => done({ data: tables[table], error: null }) : () => query),
      });
      return query;
    },
  };
});

// Noon in India, some days ago.
const daysAgo = (n) => new Date(Date.parse(squadMidnightUtcISOFromDayNum(squadTodayDayNum() - n)) + 12 * 3_600_000).toISOString();
const solve = (user_id, n, more = {}) => ({ user_id, problem_slug: "two-sum", kind: "solved", duration_sec: null, metadata: null, created_at: daysAgo(n), ...more });

describe("squad reads", () => {
  it("counts every goal from one read, each in its own window and pattern", async () => {
    tables = {
      problem_events: [solve("a", 0), solve("b", 1, { problem_slug: "word-ladder" }), solve("a", 9)],
      problems: [{ title_slug: "two-sum", topics: ["Array"] }, { title_slug: "word-ladder", topics: ["Graph"] }],
    };
    const goal = (starts, pattern, target_count) => ({ starts_at: daysAgo(starts).slice(0, 10), pattern, target_count, deadline: null });
    const [recent, all, graph] = await getGoalsProgress([goal(3, null, 4), goal(20, null, 3), goal(20, "Graph", 50)], ["a", "b"]);
    assert.deepEqual([recent.done, recent.participants, recent.nudge], [2, 2, "2 solves away from this goal."]);
    assert.deepEqual([all.done, all.pct, all.nudge], [3, 100, null]);
    assert.deepEqual([graph.done, graph.participants, graph.nudge], [1, 1, null]);
    assert.deepEqual(reads, ["problem_events", "problems"]);
  });

  it("gets the streak and the week from one read", async () => {
    // Everyone solved on the last three days before today; today only one did.
    tables = { problem_events: [solve("a", 0), ...[1, 2, 3].flatMap((n) => [solve("a", n), solve("b", n)]), solve("a", 4)] };
    const { streak, grid } = await getSquadDays(["a", "b"]);
    assert.equal(streak.days, 3);
    assert.deepEqual(grid, { a: [false, false, true, true, true, true, true], b: [false, false, false, true, true, true, false] });
    assert.deepEqual(reads, ["problem_events"]);
  });

  it("gets today's times and solvers from one read; a revisit is a time, not a solve", async () => {
    tables = { problem_events: [solve("a", 0, { duration_sec: 90, metadata: { source: "leetcode" } }), solve("b", 0, { kind: "revisited", duration_sec: 40 }), solve("b", 1)] };
    const { times, solved } = await getTodayOnSlug("two-sum", ["a", "b"]);
    assert.deepEqual(times, { a: { bestSec: 90, verified: true }, b: { bestSec: 40, verified: false } });
    assert.deepEqual([...solved], ["a"]);
    assert.deepEqual(reads, ["problem_events"]);
  });
});

it("goals: several at once, always in the same order, and off again", () => {
  assert.equal(toggleObjective("", "fulltime"), "fulltime");
  assert.equal(toggleObjective("fulltime", "internship"), "internship,fulltime");
  assert.equal(toggleObjective("internship,fulltime", "internship"), "fulltime");
  assert.equal(toggleObjective("fulltime", "fulltime"), "");
});
