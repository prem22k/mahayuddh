/**
 * Writes the question files in content/practice/: one compact row per question,
 * in a stable order, so a later refresh makes a small diff.
 *
 *   node scripts/questions-data.mjs <hackerrank.json> <cses.json>
 *   node scripts/questions-data.mjs codeforces
 *   node scripts/questions-data.mjs atcoder
 *
 * HackerRank comes as {"track/subdomain": {items: [{title, url, difficulty}]}},
 * CSES as a list of {title, url, tags}. A question filed twice gets one row
 * with both groups. SQL is left out: it lives in content/learn/sql/hackerrank.ts.
 *
 * Codeforces rows are [name, "4/A", rating, tags], AtCoder rows are
 * [name, "abc086/abc086_a", estimated difficulty], then the letter when the task has another
 * contest's name ("abc086/arc089_a" is ABC086 C). Both are fetched from the site.
 */
import { readFileSync, writeFileSync } from "node:fs";

const [first, csesFile] = process.argv.slice(2);
const json = (file) => JSON.parse(readFileSync(file, "utf8"));

function save(name, list) {
  const rows = list.map((r) => JSON.stringify(r));
  writeFileSync(new URL(`../content/practice/${name}.json`, import.meta.url), `[\n${rows.join(",\n")}\n]\n`);
  console.log(name, rows.length);
}

async function get(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} from ${url}`);
  return res.json();
}

const byText = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// The tags that feed a topic in lib/questions.ts.
const CF_TAGS = new Set([
  "two pointers", "binary search", "greedy", "dsu", "shortest paths", "bitmasks", "dp", "trees", "dfs and similar",
  "graphs", "strings", "string suffix structures", "sortings", "implementation", "games", "geometry", "math",
  "number theory", "combinatorics", "probabilities", "matrices", "fft", "chinese remainder theorem",
]);

async function codeforces() {
  // Their official API. It allows one call every 2 seconds; this makes one.
  const { status, result } = await get("https://codeforces.com/api/problemset.problems");
  if (status !== "OK") throw new Error("Codeforces didn't answer OK");
  const id = (p) => `${p.contestId}/${p.index}`;
  const solved = new Map(result.problemStatistics.map((s) => [id(s), s.solvedCount]));
  const keep = result.problems.filter(
    // *special is April Fools rounds and rounds tied to one language.
    (p) => p.type === "PROGRAMMING" && !p.tags.includes("*special") && !/\p{Script=Cyrillic}/u.test(p.name)
  );
  keep.sort(
    (a, b) =>
      (a.rating ?? Infinity) - (b.rating ?? Infinity) || (solved.get(id(b)) ?? 0) - (solved.get(id(a)) ?? 0) ||
      a.contestId - b.contestId || byText(a.index, b.index)
  );
  save("codeforces", keep.map((p) => [p.name.trim(), id(p), p.rating ?? null, p.tags.filter((t) => CF_TAGS.has(t))]));
}

async function atcoder() {
  const [problems, pairs, models] = await Promise.all(
    ["problems", "contest-problem", "problem-models"].map((f) => get(`https://kenkoooo.com/atcoder/resources/${f}.json`))
  );
  const names = new Map(problems.map((p) => [p.id, p.name]));
  // problems.json often names a daily training contest, so contests come from the pairs.
  // Before ABC 042 and ARC 058 there is no English text.
  const from = { abc: 42, arc: 58, agc: 1 };
  const tasks = new Map();
  for (const { contest_id, problem_id, problem_index } of pairs) {
    const [, series, n] = contest_id.match(/^(abc|arc|agc)(\d+)$/) ?? [];
    if (!series || Number(n) < from[series] || !names.has(problem_id)) continue;
    if (tasks.has(problem_id) && series !== "abc") continue;
    const beginner = series === "abc" && (problem_index === "A" || problem_index === "B");
    const difficulty = models[problem_id]?.difficulty;
    tasks.set(problem_id, {
      row: [
        names.get(problem_id).trim(),
        `${contest_id}/${problem_id}`,
        difficulty === undefined ? null : Math.round(difficulty),
        ...(problem_id === `${contest_id}_${problem_index.toLowerCase()}` ? [] : [problem_index]),
      ],
      order: difficulty ?? (beginner ? 0 : Infinity),
    });
  }
  const sorted = [...tasks.values()].sort((a, b) => Math.round(a.order) - Math.round(b.order) || byText(a.row[1], b.row[1]));
  save("atcoder", sorted.map((t) => t.row));
}

// Not questions to solve.
const SKIP = ["algo-debugging", "py-debugging", "cpp-debugging", "multiple-choice"];
const LEVEL = { Easy: "Easy", Medium: "Medium", Hard: "Hard", Advanced: "Hard", Expert: "Hard" };

function write(name, questions) {
  const byUrl = new Map();
  for (const { title, url, level, group } of questions) {
    const row = byUrl.get(url) ?? byUrl.set(url, [title.trim(), url, level, []]).get(url);
    if (!row[3].includes(group)) row[3].push(group);
  }
  save(name, [...byUrl.values()]);
}

if (first === "codeforces") await codeforces();
else if (first === "atcoder") await atcoder();
else {
  if (!first || !csesFile) throw new Error("usage: node scripts/questions-data.mjs <hackerrank.json> <cses.json> | codeforces | atcoder");
  write(
    "hackerrank",
    Object.entries(json(first)).flatMap(([key, { items }]) => {
      const [track, sub] = key.split("/");
      if (track === "sql" || SKIP.includes(sub)) return [];
      // Algorithms and data structures are filed by subdomain, the language tracks as a whole.
      const group = ["algorithms", "data-structures"].includes(track) ? sub : track;
      return items.map((q) => ({ title: q.title, url: q.url, level: LEVEL[q.difficulty] ?? null, group }));
    })
  );
  write("cses", json(csesFile).map((q) => ({ title: q.title, url: q.url, level: null, group: q.tags[0] })));
}
