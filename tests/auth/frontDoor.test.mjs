/**
 * What the sign-up page works out before anyone has an account.
 * Run: npm run test:auth
 */
import { it } from "node:test";
import assert from "node:assert/strict";

it("sends each event once, even when the page is left before the answer", async () => {
  const store = new Map();
  const answers = [];
  const sent = [];
  globalThis.window = { setInterval() {}, addEventListener() {} };
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) },
  });
  globalThis.fetch = (_url, { body }) => {
    sent.push(JSON.parse(body).events.map((e) => e.event));
    return new Promise((answer) => answers.push(answer));
  };
  const { track, flushAnalytics, readAnalyticsQueue } = await import("../../lib/analytics.ts");

  track("signup_seen");
  void flushAnalytics();
  track("signup_completed");
  const refused = flushAnalytics();
  assert.deepEqual(sent, [["signup_seen"], ["signup_completed"]]);

  track("setup_finished");
  answers[1]({ ok: false });
  assert.equal(await refused, false);
  assert.deepEqual(readAnalyticsQueue().map((e) => e.event), ["signup_completed", "setup_finished"]);
});
