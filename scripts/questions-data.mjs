/**
 * Writes content/practice/hackerrank.json and cses.json: one row per question,
 * [title, link, level, [the site's own groups]].
 *
 *   node scripts/questions-data.mjs <hackerrank.json> <cses.json>
 *
 * HackerRank comes as {"track/subdomain": {items: [{title, url, difficulty}]}},
 * CSES as a list of {title, url, tags}. A question filed twice gets one row
 * with both groups. SQL is left out: it lives in content/learn/sql/hackerrank.ts.
 */
import { readFileSync, writeFileSync } from "node:fs";

const [hrFile, csesFile] = process.argv.slice(2);
if (!hrFile || !csesFile) throw new Error("usage: node scripts/questions-data.mjs <hackerrank.json> <cses.json>");

const json = (file) => JSON.parse(readFileSync(file, "utf8"));

// Not questions to solve.
const SKIP = ["algo-debugging", "py-debugging", "cpp-debugging", "multiple-choice"];
const LEVEL = { Easy: "Easy", Medium: "Medium", Hard: "Hard", Advanced: "Hard", Expert: "Hard" };

function write(name, questions) {
  const byUrl = new Map();
  for (const { title, url, level, group } of questions) {
    const row = byUrl.get(url) ?? byUrl.set(url, [title.trim(), url, level, []]).get(url);
    if (!row[3].includes(group)) row[3].push(group);
  }
  const rows = [...byUrl.values()].map((r) => JSON.stringify(r));
  writeFileSync(new URL(`../content/practice/${name}.json`, import.meta.url), `[\n${rows.join(",\n")}\n]\n`);
  console.log(name, rows.length);
}

write(
  "hackerrank",
  Object.entries(json(hrFile)).flatMap(([key, { items }]) => {
    const [track, sub] = key.split("/");
    if (track === "sql" || SKIP.includes(sub)) return [];
    // Algorithms and data structures are filed by subdomain, the language tracks as a whole.
    const group = ["algorithms", "data-structures"].includes(track) ? sub : track;
    return items.map((q) => ({ title: q.title, url: q.url, level: LEVEL[q.difficulty] ?? null, group }));
  })
);
write("cses", json(csesFile).map((q) => ({ title: q.title, url: q.url, level: null, group: q.tags[0] })));
