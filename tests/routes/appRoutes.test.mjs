/**
 * The page-route list the session gate uses must match app/ exactly. A page
 * missing from the list would be served to signed-out visitors as a 404
 * instead of sending them to /login; an extra entry would send a typo to the
 * login form.
 *
 * Run: node --no-warnings --test tests/routes/appRoutes.test.mjs
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { APP_PAGE_ROUTES, isAppPage } from "../../lib/appRoutes.ts";

const APP = fileURLToPath(new URL("../../app", import.meta.url));

function pagesUnder(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...pagesUnder(full));
    else if (name === "page.tsx") {
      const segs = relative(APP, dir).split(sep).filter(Boolean)
        // Route groups and parallel slots do not appear in the URL.
        .filter((s) => !/^\(.*\)$/.test(s) && !s.startsWith("@"));
      out.push("/" + segs.join("/"));
    }
  }
  return out;
}

describe("app page routes", () => {
  it("lists every page.tsx in app/, and nothing else", () => {
    assert.deepEqual([...APP_PAGE_ROUTES].sort(), pagesUnder(APP).sort());
  });

  it("matches real pages, with params and a trailing slash", () => {
    for (const p of ["/", "/home", "/home/", "/practice/two-sum", "/practice/two-sum/compare",
      "/squad/abc/recaps/def", "/squad/join/DEMO2026", "/u/someone"]) {
      assert.equal(isAppPage(p), true, p);
    }
  });

  it("does not match paths no page serves", () => {
    for (const p of ["/does-not-exist", "/homee", "/practice/two-sum/extra", "/squad/abc",
      "/squad/abc/wall/extra", "/u", "/u/a/b", "/api/anything", "/.env"]) {
      assert.equal(isAppPage(p), false, p);
    }
  });
});

describe("alert links", () => {
  it("send a squad's own address, which has no page, to /squad", () => {
    const config = readFileSync(new URL("../../next.config.ts", import.meta.url), "utf8");
    const id = config.match(/source: "\/squad\/:id\(([^"]+)\)", destination: "\/squad"/)?.[1];
    assert.ok(id);
    assert.match("85f37acf-91f0-4867-8311-91a7a6750666", new RegExp(`^${id}$`));
    assert.doesNotMatch("join", new RegExp(`^${id}$`));
  });
});

describe("the menu", () => {
  const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
  const places = [...read("components/layout/Sidebar.tsx").matchAll(/name: "[^"]+", href: "([^"]+)"/g)].map((m) => m[1]);
  const tabs = JSON.parse(read("components/layout/MobileTabBar.tsx").match(/FIVE = (\[.*\])/)[1]);

  it("links only to pages that exist", () => {
    assert.ok(places.length >= 11);
    for (const href of places) assert.equal(isAppPage(href), true, href);
  });

  it("has every place the phone's tab bar and the tour point at", () => {
    assert.equal(tabs.length, 5);
    for (const href of tabs) assert.ok(places.includes(href), href);
    for (const [, bar, name] of read("components/tour/steps.ts").matchAll(/data-tour="(nav|tab)-([a-z]+)"/g)) {
      assert.ok((bar === "tab" ? tabs : places).includes(`/${name}`), `${bar}-${name}`);
    }
  });
});
