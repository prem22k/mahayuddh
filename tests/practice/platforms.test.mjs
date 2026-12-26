/** A pasted question link names the right site and question, and nothing but https gets through. */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { hackerRankKey, hackerRankKeyOf, hackerRankUrl, PLATFORMS, readQuestionLink } from "../../lib/platforms.ts";

const read = (u) => {
  const r = readQuestionLink(u);
  return r && [r.platform, r.title];
};

describe("question links from other sites", () => {
  for (const [url, want] of [
    ["https://www.geeksforgeeks.org/problems/kadanes-algorithm-1587115620/1?page=1", ["geeksforgeeks", "Kadanes algorithm"]],
    ["https://practice.geeksforgeeks.org/problems/two-sum/0", ["geeksforgeeks", "Two sum"]],
    ["https://codeforces.com/problemset/problem/4/A", ["codeforces", "4A"]],
    ["https://codeforces.com/contest/1520/problem/B1", ["codeforces", "1520B1"]],
    ["https://codeforces.com/", ["codeforces", ""]],
    ["https://www.codechef.com/problems/FLOW001", ["codechef", "FLOW001"]],
    ["https://www.hackerrank.com/challenges/solve-me-first/problem", ["hackerrank", "Solve me first"]],
    ["https://atcoder.jp/contests/abc300/tasks/abc300_a", ["atcoder", "ABC300 A"]],
    ["https://cses.fi/problemset/task/1068", ["cses", "Task 1068"]],
    ["https://www.naukri.com/code360/problems/reverse-linked-list_920513", ["code360", "Reverse linked list"]],
    ["https://leetcode.com/problems/two-sum/", ["leetcode", ""]],
    ["https://example.com/x", ["other", ""]],
    ["https://notcodeforces.com/problemset/problem/4/A", ["other", ""]],
    ["http://codeforces.com/problemset/problem/4/A", null],
    ["javascript:alert(1)", null],
    ["two sum", null],
  ])
    it(url, () => assert.deepEqual(read(url), want));

  it("drops the query and trailing slash, so one question is one link", () => {
    assert.equal(readQuestionLink("https://cses.fi/problemset/task/1068/?x=1#y").url, "https://cses.fi/problemset/task/1068");
  });
  it("keeps the query on a site it doesn't know", () => {
    assert.equal(readQuestionLink("https://example.com/q?id=12").url, "https://example.com/q?id=12");
  });
  it("knows a HackerRank question from any of its links", () => {
    const key = hackerRankKey("the-pads");
    const pasted = readQuestionLink("https://www.hackerrank.com/challenges/the-pads/problem?isFullScreen=true").url;
    for (const url of [hackerRankUrl("the-pads"), pasted, "https://www.hackerrank.com/challenges/the-pads", "https://www.hackerrank.com/contests/x/challenges/the-pads"])
      assert.equal(hackerRankKeyOf(url), key, url);
    for (const url of [null, "https://www.hackerrank.com/domains/sql", "https://nothackerrank.com/challenges/the-pads"]) assert.equal(hackerRankKeyOf(url), null);
  });
  it("offers only sites the database accepts", () => {
    const sql = readFileSync("supabase/migrations/20261223000002_external_solves.sql", "utf8");
    const allowed = sql.match(/platform in\s*\(([^)]*)\)/)[1].match(/[a-z0-9]+/g);
    assert.deepEqual(PLATFORMS.map((p) => p.id), allowed);
  });
});
