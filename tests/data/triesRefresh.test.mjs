/**
 * "Your tries" must show the try as soon as the timer starts, and after it is
 * stopped without a result, not only after a reload.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const dock = readFileSync("components/layout/NowSolvingBar.tsx", "utf8");

it("reads the tries again when the server row is created", () => {
  assert.match(dock, /setBattleId\(res\.battle\.id\);\s*refreshTries\(\);/);
});

it("reads them again after a try is stopped without a result", () => {
  assert.match(dock, /endBattle\(battleId, "abandoned"[^;]*;\s*refreshTries\(\);/);
});

it("includes the whole-history count, not only the list", () => {
  assert.match(dock, /"battles-for-slug", "battle-summary-for-slug"/);
});
