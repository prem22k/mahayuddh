/**
 * What a browser may send PostHog.
 * Run: node --no-warnings --test tests/posthog/browser.test.mjs
 */
import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { agreed, EVERYONE_FROM, plainEvent, plainUrl, recording } from "../../lib/posthog/browser.ts";
import { LEGAL } from "../../lib/legal.ts";

const own = "https://mahayuddh.vercel.app";

describe("plainUrl", () => {
  for (const [raw, want] of [
    [`${own}/squad/join/ABCD2345?ref=someone`, `${own}/squad`],
    [`${own}/u/someone`, `${own}/u`],
    [`${own}/r/a-secret-link#x`, `${own}/r`],
    [`${own}/auth/finish?code=abc#access_token=abc`, `${own}/auth`],
    [`${own}/learn/python/loops?via=x`, `${own}/learn/python/loops`],
    ["/practice/two-sum", "/practice/two-sum"],
    ["/squad/5b1c/wall", "/squad"],
    ["/", "/"],
    ["https://leetcode.com/u/someone/", "https://leetcode.com"],
    ["//evil.example/someone", "https://evil.example"],
    ["javascript:void(fetch('/x?token=abc'))", ""],
    ["data:image/png;base64,AAAA", ""],
    ["$direct", "$direct"],
  ]) it(raw, () => assert.equal(plainUrl(raw, own), want));
});

it("starts for people who joined after the privacy page changed, and for the rest a week later", () => {
  const changed = Date.parse(LEGAL.changedAt);
  assert.equal(agreed(new Date(changed).toISOString(), changed), true);
  assert.equal(agreed(new Date(changed - 1).toISOString(), changed + 1000), false);
  assert.equal(agreed(new Date(changed - 1).toISOString(), EVERYONE_FROM), true);
});

it("takes addresses, titles and tokens out of an event", () => {
  const e = plainEvent({
    event: "$pageview",
    properties: { title: "someone's profile", $current_url: "https://x.example/u/someone", $pathname: "/u/someone", $referrer: "$direct", note: "Bearer abc.def" },
    $set_once: { $initial_current_url: "https://x.example/squad/join/ABCD2345", $initial_pathname: "/squad/join/ABCD2345" },
  });
  assert.doesNotMatch(JSON.stringify(e), /someone|ABCD2345|abc\.def/);
  assert.equal(e.properties.$referrer, "$direct");
});

describe("text in a recording", () => {
  afterEach(() => delete globalThis.location);
  /** An element that sits inside the given selectors. */
  const inside = (...parents) => ({ tagName: "P", closest: (sel) => parents.some((p) => sel.split(", ").includes(p)) });
  const on = (pathname) => (globalThis.location = { pathname, origin: own });
  const { maskTextFn: text, maskAttributeFn: attr } = recording;

  it("shows a lesson, and hides everything written by people", () => {
    on("/learn/python/loops");
    assert.equal(text("A loop", inside("main")), "A loop");
    assert.equal(text("my output", inside("main", "pre")), "** ******");
    assert.equal(text("Ravi challenged you", inside()), "**** ********** ***");
    on("/squad");
    assert.equal(text("Night owls", inside("main")), "***** ****");
    assert.equal(text("Copy the link", inside("main", "button")), "Copy the link");
    assert.equal(text("Ravi", inside("main", "button", ".ph-mask")), "****");
    on("/a-page-made-later");
    assert.equal(text("Ravi", inside("main")), "****");
    on("/notebook");
    assert.equal(text("my secret", inside("main", "button")), "** ******");
    assert.equal(text("orphan", null), "******");
  });

  it("hides names and links kept in attributes, and keeps our stylesheets", () => {
    on("/feed");
    assert.equal(attr("title", "Ravi", inside("main")), "****");
    assert.equal(attr("href", "/u/ravi", inside("main")), "/u");
    assert.equal(attr("src", "https://lh3.example/a/ravi", inside("main")), "https://lh3.example");
    assert.equal(attr("class", "flex gap-1", inside("main")), "flex gap-1");
    assert.equal(attr("class", "block", { ...inside(), tagName: "CANVAS", getAttribute: () => "img" }), "block drawing-in-recording");
    assert.equal(attr("href", "/_next/static/chunks/a.css?dpl=1", { ...inside(), tagName: "LINK" }), "/_next/static/chunks/a.css?dpl=1");
  });
});
