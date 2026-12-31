/**
 * "Challenge a friend" after a solve must open the composer on that question,
 * with its level and the time the button names.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { challengeHref } from "../../lib/challengeHref.ts";

it("carries the question, its level and the time", () => {
  const url = new URL(challengeHref({ slug: "valid-anagram", title: "Valid Anagram & more", difficulty: "Easy", sec: 19 }), "https://m.test");
  assert.equal(url.pathname, "/challenges");
  assert.deepEqual(Object.fromEntries(url.searchParams), { problem: "valid-anagram", title: "Valid Anagram & more", difficulty: "Easy", time: "19" });
});

it("leaves out a time nobody has", () => {
  assert.equal(challengeHref({ slug: "a", title: "A", sec: null }), "/challenges?problem=a&title=A");
});

it("is what Home and the question page use after a solve", () => {
  for (const file of ["app/home/page.tsx", "app/practice/[slug]/page.tsx"]) {
    const source = readFileSync(file, "utf8");
    assert.match(source, /challengeHref\(\{[^}]*difficulty[^}]*sec:/, file);
  }
});
