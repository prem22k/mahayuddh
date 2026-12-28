/**
 * What other sites say about a person, as the profile shows it.
 *
 * Run: npm run test:rewind
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { fetchLeetCodeOwnershipFields } from "../../lib/leetcode.ts";
import { codeforcesResults, githubStats, leetcodeDetail, longestRun, ratingTicks } from "../../lib/profileStats.ts";

it("finds the longest run of days, over a month's end and in any order", () => {
  assert.equal(longestRun([]), 0);
  assert.equal(longestRun(["2026-03-01", "2026-02-27", "2026-02-28", "2026-03-01", "2026-03-04"]), 3);
});

it("puts round numbers beside the graph, under the lowest and over the highest", () => {
  assert.deepEqual(ratingTicks([352, 974]), [200, 400, 600, 800, 1000]);
  assert.deepEqual(ratingTicks([1359, 1448]), [1350, 1400, 1450]);
  assert.deepEqual(ratingTicks([1500]), [1500, 1520]);
  for (const list of [[0, 4000], [1499, 1501], [-40, 10]]) {
    const ticks = ratingTicks(list);
    assert.ok(ticks[0] <= Math.min(...list) && ticks.at(-1) >= Math.max(...list) && ticks.length <= 6, `${ticks}`);
  }
});

it("reads Codeforces contests, and nothing from an answer that isn't one", () => {
  const row = (oldRating, newRating) => ({ contestName: "Round", rank: 9, ratingUpdateTimeSeconds: 1_740_502_200, oldRating, newRating });
  assert.deepEqual(codeforcesResults([row(0, 352), row(352, 340)]).map((r) => [r.rating, r.change]), [[352, null], [340, -12]]);
  assert.equal(codeforcesResults(undefined), null);
});

it("reads LeetCode topics, contests they went to and badges, with pictures only from LeetCode", () => {
  const went = (attended, rating) => ({ attended, rating, ranking: 5, contest: { title: "Weekly", startTime: 1_711_247_400 } });
  const got = leetcodeDetail({
    matchedUser: {
      tagProblemCounts: { fundamental: [{ tagName: "Array", problemsSolved: 3 }, { tagName: "Sorting", problemsSolved: 0 }], advanced: [{ tagName: "Tree", problemsSolved: 8 }], intermediate: null },
      badges: [{ displayName: "50 Days", icon: "/static/50.png" }, { displayName: "Knight", icon: "https://assets.leetcode.com/k.png" }, { displayName: "Odd", icon: "https://leetcode.com.evil.test/x.png" }],
    },
    userContestRankingHistory: [went(true, 1447.1), went(false, 1447.1), went(true, 1420.6)],
  });
  assert.deepEqual(got.topics, [{ name: "Tree", solved: 8 }, { name: "Array", solved: 3 }]);
  assert.deepEqual(got.results.map((r) => [r.rating, r.change]), [[1447, null], [1421, -26]]);
  assert.deepEqual(got.badges.map((b) => b.icon), ["https://leetcode.com/static/50.png", "https://assets.leetcode.com/k.png", null]);
  assert.equal(leetcodeDetail({ matchedUser: null }), null);
});

it("counts a GitHub streak up to yesterday while today is empty, and never days to come", () => {
  const calendar = (days) => ({ totalContributions: days.reduce((n, [, c]) => n + c, 0), weeks: [{ contributionDays: days.map(([date, contributionCount]) => ({ date, contributionCount, contributionLevel: contributionCount ? "SECOND_QUARTILE" : "NONE" })) }] });
  const days = [["2026-12-24", 0], ["2026-12-25", 2], ["2026-12-26", 1], ["2026-12-27", 4], ["2026-12-28", 0]];
  const repo = (stars, sizes) => ({ stargazerCount: stars, languages: { edges: Object.entries(sizes).map(([name, size]) => ({ size, node: { name } })) } });
  const user = {
    databaseId: 1, login: "asha",
    contributionsCollection: { contributionYears: [2026, 2025], contributionCalendar: calendar(days) },
    pullRequests: { totalCount: 3 },
    repositories: { nodes: [repo(2, { C: 75 }), repo(1, { Java: 25 })] },
    pinnedItems: { nodes: [{}, { name: "a", url: "https://github.com/x/a", description: null }, { name: "b", url: "javascript:alert(1)" }] },
  };
  const years = [calendar([...days, ["2026-12-29", 5]]), calendar([["2025-05-01", 1], ["2025-05-02", 1], ["2025-05-03", 1], ["2025-05-04", 1]])];
  const got = githubStats(user, years);
  assert.deepEqual([got.current, got.longest, got.active, got.recent, got.stars], [3, 4, 7, 7, 3]);
  assert.deepEqual(got.languages, [{ name: "C", share: 75 }, { name: "Java", share: 25 }]);
  assert.deepEqual(got.projects.map((p) => p.name), ["a"]);
  assert.deepEqual(got.days.map((d) => d.level), [0, 2, 2, 2, 0]);
});

it("says LeetCode has no such account only when LeetCode says so", async (t) => {
  const gone = [{ message: "That user does not exist." }];
  const asha = { username: "asha", profile: { realName: "Asha", aboutMe: null } };
  for (const [answer, status, want] of [
    [{ data: { matchedUser: asha } }, 200, "ok"],
    [{ errors: gone, data: { matchedUser: null } }, 200, "not_found"],
    [{ errors: [{ message: "Too many requests" }], data: { matchedUser: null } }, 200, "unreachable"],
    [{ data: { matchedUser: null } }, 200, "unreachable"],
    [{ data: null }, 200, "unreachable"],
    [null, 200, "unreachable"],
    ["<html>Just a moment...</html>", 200, "unreachable"],
    [{ errors: gone }, 403, "unreachable"],
  ]) {
    t.mock.method(globalThis, "fetch", async () => new Response(typeof answer === "string" ? answer : JSON.stringify(answer), { status }));
    assert.equal((await fetchLeetCodeOwnershipFields("asha")).status, want, JSON.stringify(answer));
  }
});
