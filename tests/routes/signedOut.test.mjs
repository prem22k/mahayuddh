import { it } from "node:test";
import assert from "node:assert/strict";
import { isPublicSharePath } from "../../lib/publicPaths.ts";
import { door, previewImage } from "../../lib/door.ts";

it("opens exactly the signed-out list", () => {
  const open = [
    "/welcome", "/privacy", "/terms", "/offline", "/sitemap.xml", "/robots.txt",
    "/opengraph-image", "/welcome/opengraph-image", "/u/a/opengraph-image", "/squad/join/ABCDEFGH/opengraph-image", "/b/x/twitter-image",
    "/r/abc/opengraph-image",
  ];
  const closed = [
    "/", "/home", "/learn", "/learn/start", "/learn/basics", "/primers/two-pointers", "/practice", "/practice/sql",
    "/practice/two-sum", "/profile", "/settings", "/u/a", "/a/x", "/b/x", "/c/x", "/squad/join/ABCDEFGH", "/squad/x/recaps/y", "/squad/x/seasons/y",
    "/r/abc", "/welcome/x", "/privacy/x", "/welcomex", "/offline/x", "/u/opengraph-image-fan",
  ];
  for (const p of open) assert.equal(isPublicSharePath(p), true, p);
  for (const p of closed) assert.equal(isPublicSharePath(p), false, p);
});

it("names what is behind the door", () => {
  const cases = {
    "/learn": "Learn",
    "/learn/start": "your first lesson",
    "/learn/basics": /./,
    "/learn/sql": /SQL/,
    "/primers/two-pointers?via=primer%3Atwo-pointers": /two pointers/i,
    "/practice": "Practice",
    "/companies": "Company tests",
    "/companies/tcs": "what the TCS test looks like",
    "/practice/sql": "SQL practice",
    "/practice/all?q=two": "All questions",
    "/practice/patterns/two-pointers": /two pointers practice$/i,
    "/practice/two-sum": "Two Sum",
    "/u/asha": "@asha's profile",
    "/u/asha%20k/": "@asha k's profile",
    "/c/0000-1": "a challenge",
    "/b/abc": "a solve",
    "/a/abc": "an approach",
    "/squad/s1/recaps/r1": "a squad recap",
    "/rewind": "what your year is called",
    "/contests": "the contest timetable",
    "/squad/s1/rewind": "a squad's year in a notebook",
    "/squad/s1/seasons/s2": "a season result",
  };
  for (const [next, title] of Object.entries(cases)) {
    const got = door(next)?.title;
    if (title instanceof RegExp) assert.match(got ?? "", title, next);
    else assert.equal(got, title, next);
  }
});

it("names a real lesson and SQL set by their own titles", async () => {
  const { courses } = await import("../../lib/learn.ts");
  const { SQL_PRACTICE } = await import("../../content/learn/sql/practice.ts");
  const { chapterId } = await import("../../lib/learnProgress.ts");
  const lesson = courses()[0].parts[0].lessons[0];
  assert.equal(door(`/learn/${courses()[0].slug}/${lesson.slug}`)?.title, lesson.title);
  assert.equal(door(`/practice/sql/${chapterId(SQL_PRACTICE[0].title)}`)?.title, `SQL practice: ${SQL_PRACTICE[0].title}`);
});

it("says nothing for home, invites, unknown and hostile input", () => {
  const nothing = [
    null, "", "/home", "/profile", "/settings", "/nope", "/squad/join/ABCDEFGH", "/practice/review", "/primers/nope", "/learn/nope", "/learn/basics/nope",
    "//evil.com", "https://evil.com/learn", "/\\evil.com", "/learn/<script>", "/u/<script>", "/u/%E0%A4%A", "/u/%2e%2e",
    "/practice/<b>", `/u/${"a".repeat(400)}`, `/practice/${"a".repeat(400)}`,
  ];
  for (const next of nothing) assert.equal(door(next), null, String(next));
});

it("shows the year's own picture under a link to /2026, and none under other private pages", () => {
  assert.equal(previewImage("/rewind?via=cover%3A2026"), "/rewind/opengraph-image");
  for (const next of ["/home", "/profile", "/settings", "/rewind/x"]) assert.equal(previewImage(next), null, next);
});

it("names a shared year only when its signature holds", async () => {
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test key";
  const { rewindToken } = await import("../../lib/rewindLink.ts");
  const year = (name) => ({ year: 2026, name, title: "The Hard Way", mark: "peak", weeks: Array(52).fill(1), present: 52, solved: 41 });
  const next = `/r/${rewindToken(year("Ravi Kumar"))}`;
  assert.equal(door(next)?.title, 'Ravi Kumar\'s year, called “The Hard Way”');
  assert.equal(previewImage(`${next}?via=x`), `${next}/opengraph-image`);
  assert.equal(door(`/r/${rewindToken(year("\u0c30\u0c35\u0c3f"))}`)?.title, 'a friend\'s year, called “The Hard Way”');
  const forged = next.slice(0, -5) + (next.at(-5) === "A" ? "B" : "A") + next.slice(-4);
  assert.equal(door(forged), null);
  assert.equal(previewImage(forged), null);
});

it("only ever points a preview picture at this site", () => {
  assert.equal(previewImage("/u/asha?ref=x"), "/u/asha/opengraph-image");
  assert.equal(previewImage("/squad/join/ABCDEFGH"), "/squad/join/ABCDEFGH/opengraph-image");
  assert.equal(previewImage("/squad/s1/seasons/s2"), "/squad/s1/seasons/s2/opengraph-image");
  assert.equal(previewImage("/c/x"), "/c/x/opengraph-image");
  for (const next of ["/a/x", "/home", "//evil.com/u/x", "https://evil.com/u/x", null]) assert.equal(previewImage(next), null, String(next));
});
