/**
 * What we work out, count and show before anyone has an account.
 * Run: npm run test:auth
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { inAppBrowser, outsideLink } from "../../lib/inAppBrowser.ts";
import { cameForSomething } from "../../lib/auth/finishSignup.ts";

const ANDROID = "Mozilla/5.0 (Linux; Android 14; SM-A546E Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.6778.135 Mobile Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22B83";

it("names the app a page was opened inside", () => {
  const inside = [
    [`${ANDROID} Instagram 361.0.0.46.88 Android (34/14; 450dpi; 1080x2340; samsung; SM-A546E; a54x; s5e8835; en_IN)`, "Instagram"],
    [`${IPHONE} Instagram 361.0.0.35.82 (iPhone15,2; iOS 18_1; en_IN; en; scale=3.00; 1179x2556) Safari/604.1`, "Instagram"],
    [`${ANDROID} Barcelona 361.0.0.46.88 Android (34/14; 450dpi; 1080x2340)`, "Threads"],
    [`${ANDROID} [FB_IAB/Orca-Android;FBAV/487.0.0.48.109;]`, "Messenger"],
    [`${IPHONE} [FBAN/MessengerForiOS;FBAV/487.0.0.36.109;FBDV/iPhone15,2]`, "Messenger"],
    [`${ANDROID} [FB_IAB/FB4A;FBAV/493.0.0.49.77;]`, "Facebook"],
    [`${IPHONE} [LinkedInApp]/9.30.4221`, "LinkedIn"],
    [`${IPHONE} Snapchat/13.14.0.41 (like Safari/8619.2.8.10.7, panda)`, "Snapchat"],
    [`${IPHONE} Twitter for iPhone/10.71`, "X"],
    [`${ANDROID} Telegram-Android/11.4.2 (Samsung SM-A546E; Android 14; SDK 34; HIGH)`, "Telegram"],
    [ANDROID, "another app"],
  ];
  for (const [userAgent, app] of inside) assert.equal(inAppBrowser(userAgent), app, userAgent);
});

it("opens the same page in the person's own browser from Instagram on Android", () => {
  const page = "https://mahayuddh.vercel.app/login?next=%2Frewind%3Fvia%3Drewind%253A2026";
  const link = outsideLink(`${ANDROID} Instagram 361.0.0.46.88 Android`, page);
  assert.ok(link.startsWith("intent://mahayuddh.vercel.app/login?next=%2Frewind%3Fvia%3Drewind%253A2026#Intent;scheme=https;"));
  assert.ok(link.endsWith(`S.browser_fallback_url=${encodeURIComponent(page)};end`));
  assert.equal(outsideLink(`${IPHONE} Instagram 361.0.0.35.82`, page), null);
  assert.equal(outsideLink(`${ANDROID} LinkedInApp`, page), null);
});

it("leaves real browsers and home-screen apps alone", () => {
  const real = [
    "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
    "Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
    IPHONE,
    "",
  ];
  for (const userAgent of real) assert.equal(inAppBrowser(userAgent), null, userAgent);
});

it("keeps the setup away from people who followed a link someone sent", () => {
  const sent = [
    "/c/7d1", "/b/7d1?via=x", "/a/7d1", "/u/asha", "/r/00abc", "/rewind", "/rewind?via=x",
    "/squad/join/ABCDEFGH?ref=t", "/squad/s1/recaps/r1", "/squad/s1/rewind", "/squad/s1/seasons/s2",
  ];
  const plain = ["/home", "/squad", "/practice", "/practice/two-sum", "/learn/start", "/companies", "/rewinds", "/challenges"];
  for (const next of sent) assert.equal(cameForSomething(next), true, next);
  for (const next of plain) assert.equal(cameForSomething(next), false, next);
});

it("names the question on a challenge's preview picture, and reads nothing the sender typed", () => {
  const code = readFileSync(new URL("../../app/c/[id]/opengraph-image.tsx", import.meta.url), "utf8");
  const read = [...code.matchAll(/\.select\("(.*?)"\)/g)].map((m) => m[1]);
  assert.deepEqual(read, ["problem_slug,sender:from_user (username)", "title,difficulty"]);
});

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
