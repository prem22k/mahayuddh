/**
 * The PostHog library is kept out of the first load, and nothing asked of it before it arrives is lost.
 * Run: node --no-warnings --test tests/posthog/client.test.mjs
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

it("is imported nowhere in the browser code until it is asked for", () => {
  const files = ["app", "components", "hooks", "lib"]
    .flatMap((dir) => readdirSync(dir, { recursive: true }).map((f) => `${dir}/${f}`))
    .filter((f) => /\.tsx?$/.test(f))
    .concat("instrumentation-client.ts");
  const early = files.filter((f) => /^import (?!type\b)[^;]*?from "posthog-js"/m.test(readFileSync(f, "utf8")));
  assert.deepEqual(early, []);
});

it("keeps what is asked before the library arrives, in order, and does nothing without PostHog", async () => {
  const { postHogArrived, withPostHog } = await import("../../lib/posthog/client.ts");
  const heard = [];
  withPostHog(() => heard.push("without PostHog"));
  process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN = "phc_test";
  process.env.NEXT_PUBLIC_POSTHOG_HOST = "http://posthog.invalid";
  withPostHog((ph) => ph.say("identify"));
  withPostHog((ph) => ph.say("$pageview"));
  assert.deepEqual(heard, []);
  postHogArrived({ say: (what) => heard.push(what) });
  withPostHog((ph) => ph.say("later"));
  assert.deepEqual(heard, ["identify", "$pageview", "later"]);
});
