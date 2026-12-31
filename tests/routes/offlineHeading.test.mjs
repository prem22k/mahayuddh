/** Once the server answers, the offline page must not still head itself "You're offline". */
import { it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

it("changes its heading when the server is back", () => {
  assert.match(readFileSync("app/offline/page.tsx", "utf8"), /<h1[^>]*>\{primaryBack \? "You're back online" : "You're offline"\}<\/h1>/);
});
