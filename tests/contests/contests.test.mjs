/**
 * The contest timetable: where the rounds come from and what the page says.
 * No network and no database.
 *
 * Run: npm run test:contests
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fixedRounds, joinSameStart, parseAtcoder, parseCodeforces, syncContests } from "../../lib/contests.server.ts";
import {
  dayLabel, googleCalendarUrl, groupByDay, icsFile, icsHref, isFirstContest, lengthLabel, timeLabel, untilLabel, whenLabel,
} from "../../lib/contestTimetable.ts";

const page = readFileSync(new URL("../fixtures/atcoder-contests.html", import.meta.url), "utf8");
const round = (title, starts_at, platform = "codeforces", duration_min = 120) => ({ title, starts_at, platform, url: null, duration_min });

describe("fixed-time rounds", () => {
  const starts = (site, now, title) =>
    fixedRounds(site, new Date(now)).filter((c) => !title || c.title === title).map((c) => c.starts_at.slice(0, 16));

  it("works out LeetCode and CodeChef across the year's end", () => {
    const now = "2026-12-26T00:00:00Z";
    assert.deepEqual(starts("leetcode", now, "LeetCode Weekly Contest"), [
      "2026-12-27T02:30", "2027-01-03T02:30", "2027-01-10T02:30", "2027-01-17T02:30", "2027-01-24T02:30",
    ]);
    assert.deepEqual(starts("codechef", now), [
      "2026-12-30T14:30", "2027-01-06T14:30", "2027-01-13T14:30", "2027-01-20T14:30",
    ]);
  });

  it("steps the biweekly 14 days at a time from 18 March 2023", () => {
    assert.deepEqual(starts("leetcode", "2023-03-18T00:00:00Z", "LeetCode Biweekly Contest"), [
      "2023-03-18T14:30", "2023-04-01T14:30", "2023-04-15T14:30",
    ]);
    assert.deepEqual(starts("leetcode", "2026-12-26T00:00:00Z", "LeetCode Biweekly Contest"), ["2027-01-02T14:30", "2027-01-16T14:30"]);
  });

  it("leaves out a round that has just started", () => {
    assert.equal(starts("codechef", "2026-12-30T14:30:00Z")[0], "2027-01-06T14:30");
  });
});

describe("AtCoder page", () => {
  it("reads the saved upcoming table", () => {
    const rounds = parseAtcoder(page);
    assert.equal(rounds.length, 8);
    assert.deepEqual(rounds[1], {
      title: "AtCoder Beginner Contest 491 (Promotion of Engineer Guild Fes)",
      starts_at: "2027-01-02T12:00:00.000Z",
      platform: "atcoder",
      url: "https://atcoder.jp/contests/abc491",
      duration_min: 100,
    });
  });

  it("errors on a broken page, never an empty list", () => {
    for (const broken of ["", "<html>maintenance</html>", page.replace(/<tbody>[\s\S]*<\/tbody>/, "<tbody></tbody>"), page.replaceAll("+0900", "")]) {
      assert.throws(() => parseAtcoder(broken), /AtCoder/);
    }
  });
});

describe("Codeforces", () => {
  it("keeps only rounds that haven't started", () => {
    const got = parseCodeforces({ status: "OK", result: [
      { id: 7, name: "Round A", phase: "BEFORE", startTimeSeconds: 1798295700, durationSeconds: 7200 },
      { id: 6, name: "Old", phase: "FINISHED", startTimeSeconds: 1 },
    ] });
    assert.deepEqual(got.map((c) => [c.title, c.url, c.duration_min]), [["Round A", "https://codeforces.com/contests/7", 120]]);
    assert.throws(() => parseCodeforces({ status: "FAILED" }));
  });

  it("joins rounds that start together into one row", () => {
    const at = "2027-01-01T14:35:00.000Z";
    const [joined, ...rest] = joinSameStart([round("Codeforces Round 1070 (Div. 2)", at), round("Codeforces Round 1070 (Div. 1)", at, "codeforces", 150)]);
    assert.equal(rest.length, 0);
    assert.equal(joined.title, "Codeforces Round 1070 (Div. 1) and (Div. 2)");
    assert.equal(joined.duration_min, 150);
    assert.equal(joinSameStart([round("Hello 2027", at), round("Kotlin Heroes", at)])[0].title, "Hello 2027 and Kotlin Heroes");
    assert.equal(joinSameStart([round("Marathon", at, "codeforces", 30000)])[0].duration_min, null);
  });
});

/** Just enough of the Supabase client for the sync. */
function fakeDb(rows) {
  return {
    rows,
    from: () => ({
      upsert: async (list) => {
        for (const r of list) {
          const old = rows.find((x) => x.platform === r.platform && Date.parse(x.starts_at) === Date.parse(r.starts_at));
          if (old) Object.assign(old, r);
          else rows.push({ id: `${r.platform} ${r.starts_at}`, ...r });
        }
        return { error: null };
      },
      select: () => ({
        eq: (_, platform) => ({ gt: async (_col, now) => ({ data: rows.filter((r) => r.platform === platform && r.starts_at > now), error: null }) }),
      }),
      delete: () => ({ in: async (_, ids) => { for (const id of ids) rows.splice(rows.findIndex((r) => r.id === id), 1); return { error: null }; } }),
    }),
  };
}

describe("sync", () => {
  const now = new Date("2026-12-26T00:00:00Z");
  const stale = () => [
    { id: "cf", platform: "codeforces", starts_at: "2027-01-05T00:00:00Z" },
    { id: "cf-past", platform: "codeforces", starts_at: "2026-12-01T00:00:00Z" },
    { id: "ac", platform: "atcoder", starts_at: "2027-01-05T00:00:00Z" },
    { id: "lc-old", platform: "leetcode", starts_at: "2026-12-27T00:00:00Z" },
    { id: "other", platform: "other", starts_at: "2027-01-05T00:00:00Z" },
  ];
  const codeforces = { status: "OK", result: [{ id: 7, name: "Round A", phase: "BEFORE", startTimeSeconds: 1798900000, durationSeconds: 7200 }] };
  const answer = (cf) => async (url) => (url.includes("codeforces") ? cf() : new Response(page));

  it("deletes what's gone, per site, only in the future", async () => {
    const db = fakeDb(stale());
    const { failed, ingested } = await syncContests(db, { now, fetcher: answer(() => Response.json(codeforces)) });
    assert.deepEqual(failed, []);
    assert.equal(ingested, db.rows.filter((r) => r.title).length, "counts every site, not only the last to finish");
    const ids = db.rows.map((r) => r.id);
    for (const id of ["cf", "ac", "lc-old"]) assert.ok(!ids.includes(id), id);
    for (const id of ["cf-past", "other"]) assert.ok(ids.includes(id), id);
  });

  it("a failed or empty fetch deletes nothing of that site and doesn't stop the others", async () => {
    for (const [cf, failures] of [
      [() => new Response("down", { status: 503 }), ["codeforces"]],
      [() => { throw new Error("timeout"); }, ["codeforces"]],
      [() => new Response("<html>not the list</html>"), ["codeforces"]],
      [() => new Response(new Uint8Array(4 * 1024 * 1024 + 1)), ["codeforces"]],
      [() => Response.json({ status: "OK", result: [] }), []],
    ]) {
      const db = fakeDb(stale());
      const { failed } = await syncContests(db, { now, fetcher: answer(cf) });
      assert.deepEqual(failed.map((f) => f.site), failures);
      assert.ok(db.rows.some((r) => r.id === "cf"));
      assert.ok(db.rows.some((r) => r.platform === "atcoder" && r.title));
    }
  });
});

describe("timetable words", () => {
  it("marks rounds that suit a first-timer", () => {
    const yes = [["atcoder", "AtCoder Beginner Contest 491"], ["codeforces", "Codeforces Round (Div. 3)"], ["codeforces", "Codeforces Round 9 (Div. 4)"], ["leetcode", "LeetCode Weekly Contest"], ["codechef", "CodeChef Starters"]];
    const no = [["atcoder", "AtCoder Grand Contest 081"], ["codeforces", "Codeforces Round 1070 (Div. 1) and (Div. 2)"], ["leetcode", "LeetCode Biweekly Contest"]];
    for (const [platform, title] of yes) assert.equal(isFirstContest({ platform, title }), true, title);
    for (const [platform, title] of no) assert.equal(isFirstContest({ platform, title }), false, title);
  });

  it("splits days at Indian midnight", () => {
    const now = Date.parse("2026-12-26T18:00:00Z"); // 11:30 pm on the 26th in India.
    const days = groupByDay([
      round("a", "2026-12-26T18:29:00Z"),
      round("b", "2026-12-26T18:30:00Z"),
      round("c", "2026-12-29T18:30:00Z"),
    ], now);
    assert.deepEqual(days.map((d) => d.day), ["Today", "Tomorrow", "Wednesday 30 December"]);
    assert.equal(timeLabel("2026-12-26T18:30:00Z"), "12:00 am");
    assert.equal(timeLabel("2026-12-26T14:35:00Z"), "8:05 pm");
    assert.equal(dayLabel("2026-12-31T20:00:00Z", now), "Friday 1 January");
    assert.equal(whenLabel("2026-12-27T02:30:00Z", now), "tomorrow at 8:00 am");
    assert.equal(whenLabel("2026-12-30T14:30:00Z", now), "on Wednesday 30 December at 8:00 pm");
  });

  it("says lengths and waits plainly", () => {
    assert.deepEqual([90, 120, 100, 14400].map(lengthLabel), ["1 hour 30 minutes", "2 hours", "1 hour 40 minutes", "10 days"]);
    const now = Date.parse("2026-12-26T00:00:00Z");
    assert.equal(untilLabel("2026-12-26T00:25:00Z", now), "in 25 minutes");
    assert.equal(untilLabel("2026-12-26T03:59:00Z", now), "in 3 hours");
    assert.equal(untilLabel("2026-12-28T01:00:00Z", now), "in 2 days");
  });

  it("builds calendar links with the text escaped", () => {
    const c = { title: "A, B; C\\\nD & E", starts_at: "2026-12-31T23:00:00Z", platform: "atcoder", url: "https://atcoder.jp/contests/x", duration_min: 120 };
    const url = new URL(googleCalendarUrl(c));
    assert.equal(url.searchParams.get("text"), c.title);
    assert.equal(url.searchParams.get("dates"), "20261231T230000Z/20270101T010000Z");
    const ics = icsFile(c);
    assert.ok(ics.includes("\r\nSUMMARY:A\\, B\\; C\\\\\\nD & E\r\n"), ics);
    assert.ok(ics.includes("DTSTART:20261231T230000Z\r\nDTEND:20270101T010000Z"));
    assert.equal(decodeURIComponent(icsHref(c).split(",").slice(1).join(",")), ics);
  });
});
