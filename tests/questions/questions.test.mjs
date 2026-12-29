import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import {
  TOPICS, atcoderRow, codeforcesRow, fileRow, findQuestions, leetcodeRow, listRow, ownRows, parseKeys, parseQuery, plain, rowsByKeys, siteName, sortRows, topicsOf,
} from "../../lib/questions.ts";
import { siteKeyOf, siteOfKey, hackerRankKey, csesKey, codeforcesKey, atcoderKey } from "../../lib/platforms.ts";
import { HACKERRANK_SQL } from "../../content/learn/sql/hackerrank.ts";

const json = (name) => JSON.parse(readFileSync(new URL(`../../content/practice/${name}.json`, import.meta.url), "utf8"));
const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");

test("known questions land in the right topics", () => {
  const table = [
    ["Number of Islands", ["Array", "Depth-First Search", "Breadth-First Search", "Union-Find", "Matrix"], ["graphs-bfs", "union-find", "grids"]],
    ["Longest Common Subsequence", ["String", "Dynamic Programming", "Longest Common Subsequence"], ["dp-2d", "strings"]],
    ["Climbing Stairs", ["Math", "Dynamic Programming"], ["dp-1d", "maths"]],
    ["Daily Temperatures", ["Array", "Stack", "Monotonic Stack"], ["monotonic-stack"]],
    ["Valid Parentheses", ["String", "Stack"], ["stack", "strings"]],
    ["Merge Intervals", ["Array", "Sorting"], ["intervals", "sorting"]],
    ["Maximum Depth of Binary Tree", ["Tree", "Depth-First Search", "Breadth-First Search", "Binary Tree"], ["tree-dfs", "tree-bfs"]],
    ["Two Sum", ["Array", "Hash Table"], ["arrays-hashing"]],
    ["Partition Equal Subset Sum", ["Array", "Dynamic Programming", "0/1 Knapsack Problem"], ["dp-2d"]],
    ["Running Sum", ["Array"], []],
  ];
  for (const [title, labels, want] of table) assert.deepEqual(topicsOf("leetcode", labels, title), want, title);
  assert.deepEqual(topicsOf("hackerrank", ["trees"], "x"), ["tree-dfs"]);
  assert.deepEqual(topicsOf("hackerrank", ["cpp"], "x"), ["cpp-basics"]);
  assert.deepEqual(topicsOf("cses", ["Range Queries"], "x"), ["prefix-sum"]);
  assert.deepEqual(topicsOf("cses", ["Geometry"], "x"), ["geometry"]);
  assert.deepEqual(topicsOf("cses", ["Introductory Problems"], "x"), []);
});

test("topic ids are our 23 patterns then the other topics, with no repeats", () => {
  assert.equal(TOPICS.filter((t) => t.pattern).length, 23);
  assert.equal(new Set(TOPICS.map((t) => t.id)).size, TOPICS.length);
});

test("keys only come out of real question links", () => {
  assert.equal(siteKeyOf("https://www.hackerrank.com/challenges/two-characters/problem"), hackerRankKey("two-characters"));
  assert.equal(siteKeyOf("https://hackerrank.com/contests/x/challenges/two-characters"), hackerRankKey("two-characters"));
  assert.equal(siteKeyOf("https://cses.fi/problemset/task/1068"), csesKey("1068"));
  assert.equal(siteKeyOf("https://cses.fi/problemset/task/1068/"), csesKey("1068"));
  for (const url of [
    null, "", "javascript:alert(1)",
    "http://cses.fi/problemset/task/1068",
    "https://cses.fi.evil.com/problemset/task/1068",
    "https://evil.com/?u=https://cses.fi/problemset/task/1068",
    "https://cses.fi/problemset/task/1068abc",
    "https://cses.fi/problemset/task/../1068",
    "https://hackerrank.com.evil.com/challenges/two-sum",
    "https://www.hackerrank.com@evil.com/challenges/two-sum",
    "https://www.hackerrank.com/?next=/challenges/two-sum",
    "https://www.hackerrank.com/challenges/Two_Sum",
  ]) assert.equal(siteKeyOf(url), null, String(url));
});

const lc = (n, title, difficulty, topics = []) =>
  leetcodeRow({ title_slug: plain(title).replaceAll(" ", "-"), title, difficulty, question_id: String(n), topics });
const rows = sortRows([
  fileRow("cses", ["Tree Matching", "https://cses.fi/problemset/task/1130", null, ["Tree Algorithms"]]),
  fileRow("hackerrank", ["Café's Tree", "https://www.hackerrank.com/challenges/cafe-tree/problem", "Easy", ["trees"]]),
  lc(150, "Binary Trees 15", "Easy", ["Tree", "Depth-First Search"]),
  lc(15, "3Sum", "Medium", ["Two Pointers"]),
  lc(7, "Street Lamps", "Easy"),
  lc(2, "Treehouse", "Hard"),
]);
const find = (params, solved = [], exclude = []) =>
  findQuestions(rows, parseQuery(new URLSearchParams(params)), new Set(solved), new Set(exclude));
const titles = (params, ...rest) => find(params, ...rest).rows.map((r) => r.title);

test("easiest first, then LeetCode by number, then the other sites", () => {
  assert.deepEqual(rows.map((r) => r.title), ["Street Lamps", "Binary Trees 15", "Café's Tree", "3Sum", "Treehouse", "Tree Matching"]);
});

test("search: exact number, then title start, then word start, then the rest", () => {
  assert.deepEqual(titles("q=15"), ["3Sum", "Binary Trees 15"]);
  assert.deepEqual(titles("q=TREE"), ["Treehouse", "Tree Matching", "Binary Trees 15", "Café's Tree", "Street Lamps"]);
  assert.deepEqual(titles("q=cafes"), ["Café's Tree"]);
  assert.deepEqual(titles("q=%3F%3F"), []);
});

test("filters, hide solved and counts", () => {
  assert.deepEqual(titles("site=leetcode&level=easy"), ["Street Lamps", "Binary Trees 15"]);
  assert.deepEqual(titles("topic=tree-dfs"), ["Binary Trees 15", "Café's Tree", "Tree Matching"]);
  const r = find("topic=tree-dfs&todo=1", ["cses-1130"]);
  assert.deepEqual([r.total, r.solved], [2, 1]);
  const all = find("site=leetcode");
  assert.deepEqual(all.counts.site, { leetcode: 4, hackerrank: 1, cses: 1 });
  assert.deepEqual(all.counts.level, { Easy: 2, Medium: 1, Hard: 1 });
  assert.equal(all.counts.topic["tree-dfs"], 1);
});

test("a pattern's More questions leaves out the path and opens on the easiest unsolved level", () => {
  const r = find("pattern=tree-dfs", [], ["binary-trees-15"]);
  assert.deepEqual([r.level, r.rows.length, r.topicTotal], ["Easy", 1, 3]);
  assert.deepEqual(r.counts.level, { Easy: 1, none: 1 });
  assert.deepEqual(r.sites, ["hackerrank", "cses"]);
  assert.deepEqual(find("pattern=tree-dfs&level=none").rows.map((x) => x.key), ["cses-1130"]);
  assert.equal(typeof parseQuery(new URLSearchParams("level=none")), "string", "unrated is only for pattern pages");
  const nothingEasyLeft = find("pattern=tree-dfs", ["hackerrank-cafe-tree", "binary-trees-15"]);
  assert.equal(nothingEasyLeft.level, "none", "the only unsolved one is unrated");
  assert.equal(find("pattern=tree-dfs&level=hard").total, 0);
});

test("paging: 50 a page, 10 for a pattern, empty past the end", () => {
  const many = Array.from({ length: 61 }, (_, i) => lc(i + 1, `Q ${i + 1}`, "Easy", ["Two Pointers"]));
  const page = (s) => findQuestions(many, parseQuery(new URLSearchParams(s)), new Set());
  assert.equal(page("").rows.length, 50);
  assert.equal(page("page=2").rows.length, 11);
  assert.deepEqual([page("page=3").rows.length, page("page=3").total], [0, 61]);
  assert.equal(page("pattern=two-pointers&page=7").rows.length, 1);
});

test("bad parameters are refused in words", () => {
  for (const s of ["site=spoj", "site=__proto__", "topic=nope", "level=insane", "todo=yes", "pattern=sql", "page=0", "page=1.5", "page=-1", `q=${"a".repeat(101)}`]) {
    assert.equal(typeof parseQuery(new URLSearchParams(s)), "string", s);
  }
});

const files = [["hackerrank", "www.hackerrank.com"], ["cses", "cses.fi"]];
const sqlRows = Object.values(HACKERRANK_SQL).flat().map((q) =>
  fileRow("hackerrank", [q.title, `https://www.hackerrank.com/challenges/${q.slug}/problem`, q.difficulty, ["sql"]]));
const cfFile = json("codeforces");
const atFile = json("atcoder");
const cfRows = cfFile.map(codeforcesRow);
const atRows = atFile.map(atcoderRow);
const fileRows = [...files.flatMap(([site]) => json(site).map((r) => fileRow(site, r))), ...cfRows, ...atRows];

test("every row in the question files is complete, on its own site, and listed once", () => {
  for (const [site, host] of files) {
    for (const [title, url, level, groups] of json(site)) {
      assert.ok(title.trim(), url);
      assert.equal(new URL(url).protocol, "https:", url);
      assert.equal(new URL(url).hostname, host, url);
      assert.ok(level === null || ["Easy", "Medium", "Hard"].includes(level), url);
      assert.ok(groups.length, url);
    }
  }
  const all = [...fileRows, ...sqlRows];
  assert.equal(new Set(all.map((r) => r.key)).size, all.length);
});

test("only these patterns have nothing in the files (LeetCode is their only source)", () => {
  const empty = TOPICS.filter((t) => t.pattern && !fileRows.some((r) => r.topics.includes(t.id))).map((t) => t.id);
  assert.deepEqual(empty, ["monotonic-stack", "intervals", "tree-bfs", "topological-sort", "dp-2d"]);
});

test("the question API turns away anyone signed out, and reads solves as the person", () => {
  const route = read("app/api/questions/route.ts");
  const auth = route.indexOf('await requireUser(request, "/api/questions")');
  assert.ok(auth > 0 && route.indexOf("if (auth.response) return auth.response;") > auth);
  assert.ok(auth < route.indexOf("questionIndex(),"), "nothing is read before the login check");
  assert.ok(!route.includes("getServiceClient"), "solves are read with the person's own session");
  assert.ok(route.includes("private, no-store"));
});

test("every Codeforces and AtCoder row has a title, a level or none, a real link and its own key", () => {
  for (const [rows, host] of [[cfRows, "codeforces.com"], [atRows, "atcoder.jp"]]) {
    for (const r of rows) {
      assert.ok(r.title.trim(), r.url);
      assert.equal(new URL(r.url).protocol, "https:", r.url);
      assert.equal(new URL(r.url).hostname, host, r.url);
      assert.equal(siteKeyOf(r.url), r.key, r.url);
      assert.match(r.key, /^[a-z0-9-]{1,80}$/);
      assert.ok(r.level === null || ["Easy", "Medium", "Hard"].includes(r.level), r.url);
      assert.ok(r.code, r.url);
    }
    assert.equal(new Set(rows.map((r) => r.key)).size, rows.length, host);
  }
  assert.ok(atRows.every((r) => r.url.endsWith("?lang=en")));
  assert.ok(!cfFile.some((r) => r[3].includes("*special")), "no April Fools or one-language rounds");
  assert.ok(!cfFile.some((r) => /\p{Script=Cyrillic}/u.test(r[0])));
  // A broken refresh fails here.
  assert.ok(cfRows.length > 10_800, String(cfRows.length));
  assert.ok(atRows.length > 4_100, String(atRows.length));
  assert.ok(atRows.filter((r) => r.topics.includes("easy-start")).length > 850);
});

test("known Codeforces and AtCoder questions land in the right topics", () => {
  const by = new Map([...cfRows, ...atRows].map((r) => [r.key, r]));
  const melon = by.get(codeforcesKey(4, "A"));
  assert.deepEqual([melon.title, melon.level, melon.code, melon.topics], ["Watermelon", "Easy", "4A", ["maths"]]);
  assert.ok(by.get(codeforcesKey(20, "C")).topics.includes("shortest-path"));
  assert.deepEqual(by.get(codeforcesKey(1385, "E")).topics, ["graphs-bfs"]);
  assert.deepEqual(topicsOf("codeforces", ["trees", "dfs and similar", "graphs"], "x"), ["tree-dfs"]);
  assert.deepEqual(by.get(atcoderKey("abc086_a")).topics, ["easy-start"]);
  assert.deepEqual(by.get(atcoderKey("abc300_g")).topics, []);
  // Question C of an ABC, borrowed from an ARC under the name "arc089_a".
  const borrowed = by.get(atcoderKey("arc089_a"));
  assert.deepEqual([borrowed.topics, borrowed.code], [[], "ABC086 C"]);
});

test("search finds a question by its code, whatever the case and spaces", () => {
  const all = sortRows(fileRows);
  const first = (q) => findQuestions(all, parseQuery(new URLSearchParams({ q })), new Set()).rows[0]?.key;
  for (const q of ["4a", "4 A"]) assert.equal(first(q), codeforcesKey(4, "A"), q);
  for (const q of ["abc 086 a", "abc086a", "ABC086 A"]) assert.equal(first(q), atcoderKey("abc086_a"), q);
});

test("a key says which site it belongs to", () => {
  assert.equal(siteOfKey("two-sum"), "leetcode");
  assert.equal(siteOfKey(hackerRankKey("two-characters")), "hackerrank");
  assert.equal(siteOfKey(codeforcesKey(4, "A")), "codeforces");
  assert.equal(siteOfKey(atcoderKey("abc086_a")), "atcoder");
  assert.equal(siteOfKey(csesKey("1068")), "cses");
});

test("asking by key: at most 100 good keys, order kept, unknown ones left out", () => {
  assert.deepEqual(parseKeys("two-sum,cses-1068"), ["two-sum", "cses-1068"]);
  assert.equal(parseKeys(Array(100).fill("a").join()).length, 100);
  for (const bad of [Array(101).fill("a").join(), "", "a,", "A", "a b", "../x", "a".repeat(81)]) assert.equal(typeof parseKeys(bad), "string", bad);
  assert.deepEqual(rowsByKeys(rows, ["cses-1130", "nope", "3sum"]).map((r) => r.key), ["cses-1130", "3sum"]);
});

test("a stored list row has a level and a category even when the question has neither", () => {
  const tree = rows.find((r) => r.key === "cses-1130");
  assert.deepEqual(listRow({ ...tree, topics: [] }, 0), { title: "Tree Matching", title_slug: "cses-1130", difficulty: "Medium", category: "CSES", order_index: 1, url: tree.url });
  assert.equal(listRow(rows.find((r) => r.site === "leetcode") ?? { key: "two-sum", site: "leetcode", title: "Two Sum", url: "https://leetcode.com/problems/two-sum/", level: "Easy", topics: [] }, 0).url, null);
  assert.equal(listRow(tree, 4).category, TOPICS.find((t) => t.id === tree.topics[0]).name);
});

test("a list draws an unknown LeetCode question from what was stored and only counts another site's", () => {
  const stored = ["paid-one", "cses-1130", "atcoder-gone"].map((k) => ({ title: k, title_slug: k, difficulty: "Hard" }));
  const { rows: drawn, unknown } = ownRows(stored, rowsByKeys(rows, ["cses-1130"]));
  assert.deepEqual(drawn.map((r) => [r.key, r.level]), [["paid-one", "Hard"], ["cses-1130", null]]);
  assert.equal(drawn[0].url, "https://leetcode.com/problems/paid-one/");
  assert.equal(unknown, 1);
});

test("a stored link is drawn on its own site, with no level and nowhere it isn't", () => {
  const link = (url) => ({ title: "Q", title_slug: "link-1", difficulty: "Medium", url });
  const draw = (url) => ownRows([link(url)], []).rows.map((r) => [r.site, siteName(r), r.level, r.url])[0];
  assert.deepEqual(draw("https://www.geeksforgeeks.org/problems/k/1"), ["geeksforgeeks", "GeeksforGeeks", null, "https://www.geeksforgeeks.org/problems/k/1"]);
  assert.deepEqual(draw("https://www.example.com/q").slice(0, 2), ["other", "example.com"]);
  // Drawn as a link out, never as one of our own LeetCode pages.
  assert.deepEqual(draw("https://leetcode.com/problems/two-sum").slice(0, 2), ["other", "leetcode.com"]);
  for (const bad of ["https://[", "https://%zz/", "javascript:alert(1)"]) assert.deepEqual(ownRows([link(bad)], []), { rows: [], unknown: 1 }, bad);
});

test("every key in the question files fits the list_problems slug check", () => {
  const dir = new URL("../../content/practice/", import.meta.url);
  const known = { codeforces: codeforcesRow, atcoder: atcoderRow, cses: (r) => fileRow("cses", r), hackerrank: (r) => fileRow("hackerrank", r) };
  let checked = 0;
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".json"))) {
    const name = file.slice(0, -5);
    const data = json(name);
    // places.json is page to slugs, titles.json is slug to its name. A new file must be added here.
    const keys = known[name]
      ? data.map((r) => known[name](r).key)
      : name === "places" ? Object.values(data).flat() : name === "titles" ? Object.keys(data) : assert.fail(`no keys read from ${file}`);
    for (const key of keys) assert.match(key, /^[a-z0-9-]{1,80}$/, `${file}: ${key}`);
    checked += keys.length;
  }
  assert.ok(checked > 15_000, String(checked));
});
