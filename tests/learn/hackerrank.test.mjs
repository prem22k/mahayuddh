/**
 * The small HackerRank exercises under "Code from zero": each one is complete,
 * links to HackerRank, shows once per language and is written in plain words.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { basics } from "../../content/learn/basics/index.ts";
import { hackerrank, starterPrograms } from "../../content/learn/basics/hackerrank.ts";
import { hackerRankKeyOf } from "../../lib/platforms.ts";

const LANGS = ["cpp", "java", "python"];
// DESIGN.md's list. "vector" is left out: here it has its DSA meaning.
const BANNED =
  /\b(protocol|telemetry|tactical|intel|operative|mission control|command center|wager|reputation points|neural|quantum|synergy|unlock|supercharge|level up|dominate|crush it|elite)\b/i;

const lessons = basics.parts.flatMap((p) => p.lessons);
const exercises = lessons.flatMap((l) => (l.practice ?? []).filter((q) => q.hint));
/** What a reader of this language sees: its own exercises and the ones for everyone. */
const shown = (lesson, lang) => (lesson.practice ?? []).filter((q) => q.hint && (!q.lang || q.lang === lang));

describe("code from zero: HackerRank exercises", () => {
  it("is filed under real lessons", () => {
    const slugs = new Set(lessons.map((l) => l.slug));
    for (const slug of Object.keys(hackerrank)) assert.ok(slugs.has(slug), slug);
  });

  it("every exercise is complete, short and plain", () => {
    for (const q of exercises) {
      assert.ok(q.note && q.hint && q.difficulty, q.title);
      assert.ok(hackerRankKeyOf(q.href), q.href);
      if (q.lang) assert.ok(LANGS.includes(q.lang), q.href);
      assert.ok(q.note.split(/\s+/).length <= 25, `long note: ${q.title}`);
      for (const text of [q.note, q.hint, q.watch ?? ""]) {
        assert.ok(!text.includes("\u2014"), `em dash: ${q.title}`);
        assert.doesNotMatch(text, BANNED);
      }
    }
  });

  it("anything that links to HackerRank is one of ours, with a hint", () => {
    for (const q of lessons.flatMap((l) => l.practice ?? [])) {
      if (q.href.includes("hackerrank.com")) assert.ok(q.hint, q.href);
    }
  });

  it("shows a full program for an empty editor in every language", () => {
    assert.deepEqual(Object.keys(starterPrograms).sort(), [...LANGS].sort());
    assert.match(starterPrograms.java, /public class Solution\b/);
  });

  for (const lang of LANGS) {
    it(`${lang}: no question twice, 2 to 4 at most, most lessons covered`, () => {
      const hrefs = lessons.flatMap((l) => shown(l, lang).map((q) => q.href));
      assert.equal(new Set(hrefs).size, hrefs.length, hrefs.filter((h, i) => hrefs.indexOf(h) !== i).join(" "));
      for (const l of lessons) assert.ok(shown(l, lang).length <= 4, `${l.slug}: ${shown(l, lang).length}`);
      const covered = lessons.filter((l) => shown(l, lang).length).length;
      assert.ok(covered >= 18, `${covered} lessons`);
    });
  }
});
