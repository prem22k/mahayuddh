/**
 * Course lessons: slugs are unique and fit the progress table, every block is
 * well formed, and every SQL query and answer runs on the course's tables.
 * (scripts/check-learn-code.mjs runs the C++, Java and Python programs.)
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { TRACKS } from "../../content/learn/index.ts";
import { ROADMAP, ROADMAP_PARTS } from "../../content/primers/roadmap.ts";
import { chapterId, learnKey, lessonHref } from "../../lib/learnProgress.ts";
import { compareResults, tablesIn } from "../../lib/sqlRunner.ts";
import { partAt } from "../../lib/tableDock.ts";
import { checkBlock } from "../primers/blocks.mjs";

const DIR = fileURLToPath(new URL("../../content/learn/", import.meta.url));

/** Rows of the last statement, on fresh tables. */
function run(setup, sql) {
  const db = new DatabaseSync(":memory:");
  db.exec(setup);
  const parts = sql.split(";").filter((s) => s.trim());
  for (const s of parts.slice(0, -1)) db.exec(s);
  const last = db.prepare(parts.at(-1));
  last.setReturnArrays(true);
  return { columns: last.columns().map((c) => c.name), rows: last.all() };
}

for (const track of TRACKS) {
  const lessons = track.parts.flatMap((p) => p.lessons);
  describe(track.slug, () => {
    it("has unique slugs the progress table accepts", () => {
      assert.equal(new Set(lessons.map((l) => l.slug)).size, lessons.length);
      for (const l of lessons) assert.match(learnKey(track.slug, l.slug), /^[a-z0-9-]{1,80}$/);
    });
    for (const lesson of lessons) {
      it(lesson.slug, () => {
        for (const b of [lesson, ...Object.values(lesson.levels ?? {})].flatMap((l) => l.blocks)) {
          checkBlock(b, `${DIR}${track.slug}/code`);
          if (b.kind === "table") assert.ok(run(track.setup, `select * from ${b.table}`).rows.length > 0, b.table);
          if (b.kind === "sql") assert.doesNotThrow(() => run(track.setup, b.query), b.query);
          if (b.kind === "sqltask") {
            const got = run(track.setup, b.look ? `${b.answer};${b.look}` : b.answer);
            assert.ok(got.rows.length > 0, `${b.heading}: the answer returns no rows`);
            assert.equal(compareResults(got, got, true), null);
            const own = /create table/i.test(b.answer);
            assert.ok(own || tablesIn(track.setup, `${b.answer}\n${b.look ?? ""}`).names.length > 0, `${b.heading}: no table to show beside it`);
          }
        }
        for (const q of lesson.practice ?? []) assert.match(q.href, /^https:\/\//);
      });
    }
  });
}

describe("chapters", () => {
  for (const [course, parts] of [...TRACKS.map((t) => [t.slug, t.parts]), ["patterns", ROADMAP_PARTS]])
    it(`${course}: each has its own address`, () => {
      const ids = parts.map((p) => chapterId(p.title));
      assert.equal(new Set(ids).size, ids.length);
      for (const id of ids) assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    });
  it("holds every pattern once, under its own progress key and page", () => {
    assert.equal(new Set(ROADMAP.map((p) => p.slug)).size, 23);
    assert.equal(learnKey("patterns", "stack"), "stack");
    assert.equal(lessonHref("patterns", "stack"), "/primers/stack");
    assert.equal(lessonHref("sql", "joins"), "/learn/sql/joins");
  });
});

describe("the tables shown beside a question", () => {
  const setup = "create table pets (id integer primary key); create table visits (id integer primary key, pet_id integer not null references pets(id), pets text);";
  it("are the ones the answer uses, with how they link", () => {
    assert.deepEqual(tablesIn(setup, "SELECT * FROM visits JOIN pets ON pets.id = pet_id"), { names: ["pets", "visits"], links: [["visits.pet_id", "pets.id"]] });
    assert.deepEqual(tablesIn(setup, "SELECT pets FROM visits"), { names: ["visits"], links: [] });
  });
});

describe("the table that follows the reader", () => {
  const parts = (...tops) => tops.map((top, i) => ({ tables: `t${i}`, top, bottom: top + 400, held: false }));
  const at = (p) => partAt(p, 300, 500)?.tables;
  it("belongs to the last part that has come up", () => {
    assert.equal(at(parts(-100, 450)), "t1");
    assert.equal(at(parts(100, 600)), "t0");
  });
  it("belongs to the part the reader pressed, wherever that is on the screen", () => {
    const [a, b, c] = parts(-50, 400, 900);
    assert.equal(at([{ ...a, held: true }, b, c]), "t0");
    assert.equal(at([a, b, { ...c, held: true }]), "t2");
  });
  it("leaves when no part that needs one is showing", () => {
    assert.equal(at(parts(-200, 900)), undefined);
  });
});

describe("checking a reader's answer", () => {
  const t = (rows, columns = ["a"]) => ({ columns, rows });
  it("accepts the same rows in any order unless order matters", () => {
    assert.equal(compareResults(t([[1], [2]]), t([[2], [1]]), false), null);
    assert.match(compareResults(t([[1], [2]]), t([[2], [1]]), true), /wrong order/);
  });
  it("says what is different", () => {
    assert.match(compareResults(t([[1]]), t([[1], [2]]), false), /1 row\. It should have 2/);
    assert.match(compareResults(t([[1, 2]], ["a", "b"]), t([[1]]), false), /2 columns/);
    assert.match(compareResults(t([[1], [3]]), t([[1], [2]]), false), /values are different/);
    assert.match(compareResults(t([[null]]), t([[0]]), false), /values are different/);
    assert.match(compareResults(null, t([[1]]), false), /SELECT/);
  });
});
