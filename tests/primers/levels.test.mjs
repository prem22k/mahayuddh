/**
 * Three-level lessons: every level exists, figures and questions point at real
 * boxes and options, snippets exist in all three languages, and the numbers in
 * the beginner figure add up.
 *
 * Run: node --no-warnings --experimental-strip-types --test tests/primers/levels.test.mjs
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { checkBlock } from "./blocks.mjs";

const DIR = fileURLToPath(new URL("../../content/primers/", import.meta.url));
const slugs = readdirSync(DIR).filter((s) => existsSync(`${DIR}${s}/levels.ts`));

for (const slug of slugs) {
  const { levels } = await import(`${DIR}${slug}/levels.ts`);
  describe(slug, () => {
    it("is attached to its primer", async () => {
      const { primer } = await import(`${DIR}${slug}/primer.ts`);
      assert.equal(primer.levels, levels);
    });
    it("has all three levels", () => assert.deepEqual(Object.keys(levels), ["beginner", "intermediate", "advanced"]));
    for (const [level, { blocks }] of Object.entries(levels)) {
      it(`${level}: figures, questions and code hold together`, () => {
        for (const b of blocks) {
          checkBlock(b, `${DIR}${slug}/code`);
        }
      });
    }
  });
}
