/** A link to a list that isn't there must say so, not show a list named after the address with nothing in it. */
import { it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync("app/sheets/[slug]/page.tsx", "utf8");

it("says the list isn't there", () => {
  assert.match(page, /if \(!list\) \{[^]*?This list isn't here/);
});

it("does not make a title out of the address", () => {
  assert.doesNotMatch(page, /slug\.split\("-"\)/);
});

it("shows a failed read as an error, not as a missing list", () => {
  assert.match(readFileSync("lib/data/sheets.ts", "utf8"), /if \(error && !curated\) throw new DataError/);
});
