/**
 * `params` is a Promise. Reading `params.id` off it compiles when the type says
 * otherwise and silently gives undefined, so every share picture turns generic.
 *
 * Run: node --no-warnings --test tests/routes/ogParams.test.mjs
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const APP = fileURLToPath(new URL("../../app", import.meta.url));

it("every opengraph-image awaits params before reading it", () => {
  const files = readdirSync(APP, { recursive: true }).filter((f) => f.endsWith("opengraph-image.tsx"));
  assert.ok(files.length >= 7);
  for (const file of files) {
    const code = readFileSync(`${APP}/${file}`, "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
    if (!/\bparams\b/.test(code)) continue;
    assert.match(code, /params: Promise</, `${file}: type params as a Promise`);
    assert.match(code, /await params\b/, `${file}: await params`);
    assert.doesNotMatch(code, /(?<!await )\bparams\??(\.|\[)/, `${file}: params read without await`);
    assert.doesNotMatch(code, /=\s*params\b/, `${file}: params destructured without await`);
  }
});
