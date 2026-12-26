/**
 * Lessons teach the pattern: every level has a recipe filled in for several
 * questions, and every practice question has a guide that fits the recipe.
 *
 * Run: node --no-warnings --experimental-strip-types --test tests/primers/guides.test.mjs
 * One pattern, SQL lesson or SQL group: SLUG=stack (several: SLUG=stack,trie)
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { ROADMAP } from "../../content/primers/roadmap.ts";
import { SQL_PRACTICE } from "../../content/learn/sql/practice.ts";
import { HACKERRANK_SQL } from "../../content/learn/sql/hackerrank.ts";
import { sql } from "../../content/learn/sql/index.ts";
import { chapterId } from "../../lib/learnProgress.ts";
import { basics } from "../../content/learn/basics/index.ts";
import { NEED_NAMES, NEEDS } from "../../content/primers/needs.ts";
import { practicePlaces } from "../../scripts/practice-places.mjs";
import { checkBlock } from "./blocks.mjs";

const DIR = fileURLToPath(new URL("../../content/", import.meta.url));
const only = process.env.SLUG?.split(",");
const wanted = (slug) => !only || only.includes(slug);
const words = (s) => s.split(/\s+/).length;

/** Words that sell instead of explaining, and dashes the rest of the lessons don't use. */
const BANNED = /—|\b(simply|just use|trick question|obviously|powerful|master the|dive in|elegant|naive|leverag\w+|utili[sz]\w+)\b/i;

it("every question knows which practice page has its hints", async () => {
  const places = JSON.parse(readFileSync(`${DIR}practice/places.json`, "utf8"));
  assert.deepEqual(places, await practicePlaces(), "run scripts/practice-places.mjs");
});

it("every pattern names the basics it needs, in the order the course teaches them", () => {
  const order = basics.parts.flatMap((p) => p.lessons.map((l) => l.slug));
  assert.deepEqual(Object.keys(NEEDS).sort(), ROADMAP.map((p) => p.slug).sort());
  for (const [pattern, needs] of Object.entries(NEEDS)) {
    const at = needs.map((s) => order.indexOf(s));
    assert.ok(needs.length && !at.includes(-1), `${pattern}: every need is a lesson`);
    assert.deepEqual(at, [...at].sort((a, b) => a - b), `${pattern}: course order`);
    for (const s of needs) assert.ok(NEED_NAMES[s], `${s} has a name`);
  }
});

function checkGuide(guide, slugs) {
  assert.deepEqual(Object.keys(guide.questions).sort(), [...slugs].sort(), "one entry for each practice question");
  assert.ok(guide.signs.length >= 3 && guide.signs.length <= 6, "3 to 6 signs");
  assert.ok(guide.same.length >= 2 && guide.same.length <= 5, "2 to 5 steps");
  assert.ok(guide.decide.length >= 1 && guide.decide.length <= 4, "1 to 4 choices");
  for (const d of guide.decide) assert.ok(d.name.length <= 26 && d.ask.endsWith("?"), `${d.name}: short name, and ask is a question`);
  for (const [slug, q] of Object.entries(guide.questions)) {
    assert.equal(q.picks.length, guide.decide.length, `${slug}: one pick for each choice`);
    assert.ok(words(q.about) <= 45, `${slug}: about is ${words(q.about)} words, 45 at most`);
    for (const t of [q.about, q.spot, q.extra ?? "", ...q.picks]) {
      assert.doesNotMatch(t, BANNED, slug);
      assert.ok(words(t) <= 75, `${slug}: "${t.slice(0, 40)}..." is ${words(t)} words, 75 at most`);
    }
  }
  assert.doesNotMatch([guide.use, ...guide.signs, ...guide.same, ...guide.decide.map((d) => d.ask)].join(" "), BANNED);
}

function checkRecipe(blocks, rows, where) {
  const recipe = blocks.find((b) => b.kind === "recipe");
  assert.ok(recipe, `${where}: no recipe block`);
  assert.ok(recipe.rows.length >= rows, `${where}: the recipe fits ${recipe.rows.length} questions, at least ${rows} needed`);
}

for (const { slug } of ROADMAP.filter((p) => wanted(p.slug)))
  describe(slug, () => {
    it("every practice question has a guide", async () => {
      const [{ guide }, { primer }] = await Promise.all([import(`${DIR}primers/${slug}/guide.ts`), import(`${DIR}primers/${slug}/primer.ts`)]);
      checkGuide(guide, primer.ladder.map((l) => l.slug));
    });
    it("every level teaches the pattern", async () => {
      const { levels } = await import(`${DIR}primers/${slug}/levels.ts`);
      checkRecipe(levels.beginner.blocks, 2, "beginner");
      checkRecipe(levels.intermediate.blocks, 3, "intermediate");
      checkRecipe(levels.advanced.blocks, 3, "advanced");
      assert.equal(levels.intermediate.blocks[0].kind, "recipe", "intermediate opens with the pattern, not one question");
      assert.ok(levels.intermediate.blocks.some((b) => b.heading === "When you meet a new question" && b.ordered), "intermediate: how to start on a new question");
    });
  });

for (const group of SQL_PRACTICE.filter((g) => wanted(chapterId(g.title))))
  it(`SQL group ${chapterId(group.title)}: every question has a guide`, async () => {
    const { guide } = await import(`${DIR}learn/sql/guides/${chapterId(group.title)}.ts`);
    checkGuide(guide, group.questions.map((q) => q.slug));
  });

it("all 58 HackerRank questions are in an SQL group, once each", () => {
  const slugs = Object.values(HACKERRANK_SQL).flat().map((q) => q.slug);
  assert.equal(slugs.length, 58);
  assert.equal(new Set(slugs).size, 58);
  const groups = SQL_PRACTICE.map((g) => chapterId(g.title));
  for (const g of Object.keys(HACKERRANK_SQL)) assert.ok(groups.includes(g), `${g} is not an SQL group`);
});

for (const [group, questions] of Object.entries(HACKERRANK_SQL).filter(([g]) => wanted(g)))
  it(`HackerRank questions in ${group}: every one has a guide, easiest first`, async () => {
    const { guide } = await import(`${DIR}learn/sql/guides/${group}.ts`);
    checkGuide({ ...guide, questions: Object.fromEntries(questions.map((q) => [q.slug, q.guide])) }, questions.map((q) => q.slug));
    const level = questions.map((q) => ["Easy", "Medium", "Hard"].indexOf(q.difficulty));
    assert.deepEqual(level, [...level].sort((a, b) => a - b));
  });

const run = (query) => {
  const db = new DatabaseSync(":memory:");
  db.exec(sql.setup);
  const parts = query.split(";").filter((s) => s.trim());
  for (const s of parts.slice(0, -1)) db.exec(s);
  return db.prepare(parts.at(-1)).all();
};

for (const lesson of sql.parts.flatMap((p) => p.lessons).filter((l) => wanted(l.slug)))
  it(`SQL lesson ${lesson.slug}: three levels that teach the pattern`, async () => {
    const file = `${DIR}learn/sql/levels/${lesson.slug}.ts`;
    assert.ok(existsSync(file), "no levels file");
    const { levels } = await import(file);
    assert.deepEqual(Object.keys(levels), ["intermediate", "advanced"]);
    checkRecipe(lesson.blocks, 2, "beginner");
    for (const [level, { intro, blocks }] of Object.entries(levels)) {
      checkRecipe(blocks, 3, level);
      assert.ok(words(intro) >= 8, `${level}: intro`);
      assert.ok(blocks.filter((b) => b.kind === "sqltask").length >= 2, `${level}: at least 2 tasks to answer`);
      for (const b of blocks) {
        checkBlock(b, "");
        if (b.kind === "sql") assert.doesNotThrow(() => run(b.query), b.query);
        if (b.kind === "sqltask") assert.ok(run(b.look ? `${b.answer};${b.look}` : b.answer).length > 0, `${b.heading}: the answer returns no rows`);
      }
    }
  });
