/** A pasted question link names the right site and question, and nothing but https gets through. */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { atcoderKey, codeforcesKey, hackerRankKey, siteKeyOf, hackerRankUrl, PLATFORMS, readQuestionLink, readQuestionLinks } from "../../lib/platforms.ts";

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
      assert.equal(siteKeyOf(url), key, url);
    for (const url of [null, "https://www.hackerrank.com/domains/sql", "https://nothackerrank.com/challenges/the-pads"]) assert.equal(siteKeyOf(url), null);
  });
  it("knows a Codeforces question from any of its links", () => {
    const paths = ["/problemset/problem/4/A", "/contest/4/problem/A", "/problemset/problem/4/a", "/problemset/problem/4/A/?locale=en"];
    for (const host of ["", "www.", "m1.", "m2.", "m3.", "mirror."])
      for (const path of paths) assert.equal(siteKeyOf(`https://${host}codeforces.com${path}`), codeforcesKey(4, "A"), host + path);
    assert.equal(siteKeyOf("https://codeforces.com/contest/1360/problem/F1"), "codeforces-1360-f1");
  });
  it("knows an AtCoder task from any contest it sits in", () => {
    for (const tail of ["abc086/tasks/abc086_a", "abc086/tasks/abc086_a?lang=en", "daily_1/tasks/ABC086_A/"])
      assert.equal(siteKeyOf(`https://atcoder.jp/contests/${tail}`), atcoderKey("abc086_a"), tail);
    assert.equal(atcoderKey("abc086_a"), "atcoder-abc086-a");
  });
  it("takes no key from a link that only looks right", () => {
    const long = "a".repeat(500);
    for (const url of [
      "https://codeforces.com.evil.com/problemset/problem/4/A",
      "https://evil.com/?u=https://codeforces.com/problemset/problem/4/A",
      "https://codeforces.com@evil.com/problemset/problem/4/A",
      "http://codeforces.com/problemset/problem/4/A",
      "https://m4.codeforces.com/problemset/problem/4/A",
      "https://codeforces.com/gym/100001/problem/A",
      "https://codeforces.com/group/abc/contest/4/problem/A",
      "https://codeforces.com/problemset/problem/4/A-B",
      `https://codeforces.com/problemset/problem/4/${long}`,
      "https://atcoder.jp.evil.com/contests/abc086/tasks/abc086_a",
      "https://evil.com/contests/abc086/tasks/abc086_a",
      "https://atcoder.jp/contests/abc086",
      "https://atcoder.jp/contests/abc086/tasks/abc086-a",
      `https://atcoder.jp/contests/abc086/tasks/${long}`,
    ]) assert.equal(siteKeyOf(url), null, url);
  });
  it("picks every question out of a pasted message, once each and in order", () => {
    const message = `Day 1 questions 🔥
1. Two Sum - https://leetcode.com/problems/two-sum/description/?envType=study-plan-v2
2) *http://www.leetcode.com/problems/3sum*, leetcode.com/problems/two-sum
[Watermelon](https://codeforces.com/problemset/problem/4/A)
https://www.hackerrank.com/challenges/the-pads/problem?isFullScreen=true,https://cses.fi/problemset/task/1068.
| Placing Marbles | https://atcoder.jp/contests/abc081/tasks/abc081_a |
https://www.geeksforgeeks.org/problems/kadanes-algorithm/1 and https://leetcode.com/studyplan/top-interview-150/
https://leetcode.com/contest/weekly-contest-400/problems/minimum-number-of-chairs-in-a-waiting-room/
see you at 5.30, mail me a@b.com or/and call`;
    assert.deepEqual(readQuestionLinks(message).map((l) => l.key), [
      "two-sum", "3sum", "codeforces-4-a", "hackerrank-the-pads", "cses-1068", "atcoder-abc081-a", null, null, "minimum-number-of-chairs-in-a-waiting-room",
    ]);
    assert.deepEqual(readQuestionLinks(message).filter((l) => !l.key).map((l) => l.link), ["https://www.geeksforgeeks.org/problems/kadanes-algorithm/1", "https://leetcode.com/studyplan/top-interview-150/"]);
  });
  it("takes no question from a pasted link that only looks right", () => {
    for (const t of ["", "two sum, 3sum", "https://leetcode.com.evil.com/problems/two-sum/", "https://notleetcode.com/problems/two-sum/", "https://evil.com/leetcode.com/problems/two-sum/", "https://leetcode.com/problems/"])
      assert.deepEqual(readQuestionLinks(t).filter((l) => l.key), [], t);
    const started = Date.now();
    readQuestionLinks("a.".repeat(30_000));
    readQuestionLinks("https://leetcode.com/" + "a/".repeat(30_000));
    assert.ok(Date.now() - started < 1000, `${Date.now() - started} ms`);
  });
  it("offers only sites the database accepts", () => {
    const sql = readFileSync("supabase/migrations/20261223000002_external_solves.sql", "utf8");
    const allowed = sql.match(/platform in\s*\(([^)]*)\)/)[1].match(/[a-z0-9]+/g);
    assert.deepEqual(PLATFORMS.map((p) => p.id), allowed);
  });
});
