/**
 * Which of our practice pages has hints for each question, first page in
 * lesson order when a question is on two. Writes content/practice/places.json.
 *
 *   node --no-warnings --experimental-strip-types scripts/practice-places.mjs
 *
 * tests/primers/guides.test.mjs fails when the file is out of date.
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ROADMAP } from "../content/primers/roadmap.ts";
import { SQL_PRACTICE } from "../content/learn/sql/practice.ts";
import { chapterId } from "../lib/learnProgress.ts";

export async function practicePlaces() {
  const seen = new Set();
  const fresh = (slugs) => slugs.filter((s) => !seen.has(s) && seen.add(s));
  const places = {};
  for (const { slug } of ROADMAP) {
    const { primer } = await import(`../content/primers/${slug}/primer.ts`);
    places[`patterns/${slug}`] = fresh(primer.ladder.map((l) => l.slug));
  }
  for (const g of SQL_PRACTICE) places[`sql/${chapterId(g.title)}`] = fresh(g.questions.map((q) => q.slug));
  return places;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL("../content/practice/places.json", import.meta.url), `${JSON.stringify(await practicePlaces())}\n`);
}
