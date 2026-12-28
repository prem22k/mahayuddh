/**
 * A shared year travels in its own address: what goes in comes back out, and
 * nothing this server didn't write is believed.
 *
 * Run: npm run test:rewind
 */
import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { BLACK_FROM, coverOf, lookOf, weeksOf, yearPlate } from "../../components/cover/year.ts";
import { MARKS } from "../../components/cover/marks.ts";
import { TRACK } from "../../components/cover/plate.ts";
import { FACE } from "../../components/cover/scene.ts";
import { emsOf } from "../../components/cover/widths.ts";
import { readRewindLink, rewindToken, yearToken } from "../../lib/rewindLink.ts";
import { yearTitles } from "../../lib/yearTitle.ts";
import { lc } from "./_years.mjs";

beforeEach(() => {
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test key";
});

const year = (over = {}) => ({
  year: 2026,
  name: "Ravi Kumar",
  title: "The Hard Way",
  mark: "peak",
  weeks: Array.from({ length: 52 }, (_, i) => i % 8),
  present: 32,
  solved: 137,
  ...over,
});
const days = (from, to) => {
  const out = {};
  for (let t = Date.parse(`${from}T00:00:00Z`); t <= Date.parse(`${to}T00:00:00Z`); t += 86_400_000) out[new Date(t).toISOString().slice(0, 10)] = 3;
  return out;
};

describe("there and back", () => {
  const cases = {
    "a year": year(),
    "every day of it": year({ weeks: Array(52).fill(7), present: 366, solved: 2548 }),
    "nothing in it": year({ name: "", weeks: Array(52).fill(0), present: 0, solved: 0 }),
    "only the last week": year({ weeks: [...Array(51).fill(0), 1], present: 1 }),
    "a Telugu name": year({ name: "రవి కుమార్" }),
    "the moon, which is drawn as phases": year({ mark: "moon" }),
  };
  for (const [label, y] of Object.entries(cases)) it(label, () => assert.deepEqual(readRewindLink(rewindToken(y)), y));

  it("reads the longest name we allow, 50 characters of it", () => {
    for (const name of ["ర".repeat(50), "కి".repeat(25), "👨‍👩‍👧‍👦".repeat(7), "W".repeat(50)]) {
      const cover = coverOf({ year: 2028, name, days: days("2028-01-01", "2028-12-31"), present: 366, solved: { total: 1e6 } }, year());
      assert.deepEqual(readRewindLink(rewindToken(cover)), cover);
    }
  });

  it("shows the plain mark for one it no longer has", () => {
    assert.equal(readRewindLink(rewindToken(year({ mark: "anchor" }))).mark, "tick");
  });
});

describe("refused", () => {
  it("a year nobody has proven is theirs", () => {
    const days = ["03-01", "03-02", "07-15"];
    const [proven, typed] = [lc(days), lc(days, 1, { leetcode: "unproven" })];
    assert.deepEqual(typed.days, proven.days);
    assert.ok(readRewindLink(yearToken(proven, yearTitles(proven)[0])));
    assert.equal(yearToken(typed, yearTitles(typed)[0]), null);
  });

  it("any one changed character", () => {
    const token = rewindToken(year());
    for (let i = 0; i < token.length; i++) {
      for (const c of "Aa0-_z9") if (c !== token[i]) assert.equal(readRewindLink(`${token.slice(0, i)}${c}${token.slice(i + 1)}`), null, `${i} ${c}`);
    }
  });

  it("wrong length, empty, huge and not base64", () => {
    const token = rewindToken(year());
    for (const bad of ["", "00", token.slice(0, -1), `${token}A`, `${token}=`, `${token.slice(0, 8)} ${token.slice(8)}`, "A".repeat(100_000), "!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!"]) {
      assert.equal(readRewindLink(bad), null, bad.slice(0, 40));
    }
  });

  it("another version, though signed by us", () => {
    const body = Buffer.concat([Buffer.alloc(20), Buffer.from(JSON.stringify([2, 2026, 1, 1, "The Next One", "tick", "Ravi"]))]);
    const mac = createHmac("sha256", "test key").update("rewind|").update(body).digest().subarray(0, 12);
    assert.equal(readRewindLink(Buffer.concat([mac, body]).toString("base64url")), null);
  });

  it("another server's key, or none", () => {
    const token = rewindToken(year());
    process.env.SUPABASE_SERVICE_ROLE_KEY = "another key";
    assert.equal(readRewindLink(token), null);
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.SUPABASE_SECRET_KEY;
    assert.equal(rewindToken(year()), null);
    assert.equal(readRewindLink(token), null);
  });
});

describe("the cover", () => {
  it("counts each week's days, the last week taking the odd ones", () => {
    const weeks = weeksOf({ year: 2028, days: { ...days("2028-01-01", "2028-01-09"), ...days("2028-12-23", "2028-12-31"), "2027-12-31": 1 } });
    assert.equal(weeks.length, 52);
    assert.deepEqual([weeks[0], weeks[1], weeks[2], weeks[51]], [7, 2, 0, 7]);
  });

  it("is black and gold from 100 days, whoever it belongs to, and never before", () => {
    for (const name of ["Asha", "Ravi", "K. Meera", "రవి", ""]) {
      assert.notEqual(lookOf({ name, year: 2026, present: BLACK_FROM - 1 }).cloth, "black", name);
      assert.deepEqual(lookOf({ name, year: 2026, present: BLACK_FROM }), { cloth: "black", foil: "gold" }, name);
    }
  });

  it("keeps every word on the board and apart from the next line, for the longest title and name", () => {
    const years = [{}, { title: "Select Star From 2026", name: "W".repeat(24), present: 366, solved: 100_204 }, { title: "I", name: "" }];
    for (const view of ["story", "link", "book"]) {
      for (const over of years) {
        const words = yearPlate(year(over), view, "mahayuddh.vercel.app").presses.filter((p) => p.kind === "words").sort((a, b) => a.y - b.y);
        assert.ok(words.length >= 3, view);
        words.forEach((w, i) => {
          const wide = (emsOf(w.text, w.cut) + TRACK * (w.text.length - 1)) * w.size;
          assert.ok(w.x - wide / 2 >= FACE.x && w.x + wide / 2 <= FACE.x + FACE.width, `${view}: "${w.text}" is ${Math.round(wide)} wide`);
          assert.ok(w.y - w.size * 0.73 >= FACE.y && w.y <= FACE.y + FACE.height, `${view}: "${w.text}" at ${w.y}`);
          if (i) assert.ok(w.y - words[i - 1].y >= w.size * 0.8, `${view}: "${words[i - 1].text}" and "${w.text}"`);
        });
      }
    }
  });
});
