/**
 * The profile page's one read: what counts, and what others get when a part is hidden.
 * The counts come from the app's real getProfileView(). LeetCode is never called.
 *
 * LOCAL DATABASE ONLY, and it makes throwaway people. Run:
 *   SUPABASE_URL=http://127.0.0.1:54321 SUPABASE_SERVICE_ROLE_KEY=... SUPABASE_ANON_KEY=... npm run test:integration:profile
 */
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";

const { SUPABASE_URL: url = "", SUPABASE_SERVICE_ROLE_KEY: serviceKey, SUPABASE_ANON_KEY: anonKey } = process.env;
if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(url)) throw new Error("set SUPABASE_URL to the local stack");
// The page's own server reads go to the same database.
Object.assign(process.env, { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: serviceKey });
const { getProfileView } = await import("@/lib/data/profileRecord.server");
const { questionIndex } = await import("@/lib/data/questions.server");
const { patternChapters } = await import("@/lib/profileRecord");
const realFetch = globalThis.fetch;
const noCalendar = { data: { matchedUser: { userCalendar: { submissionCalendar: "{}" } } } };
globalThis.fetch = (input, init) => (String(input).startsWith("https://leetcode.com/") ? Promise.resolve(Response.json(noCalendar)) : realFetch(input, init));

const quiet = { auth: { persistSession: false, autoRefreshToken: false } };
const db = createClient(url, serviceKey, quiet);
const tag = `pr${Date.now().toString(36)}`;
const people = [];

const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
const say = (line) => console.log(`  ok  ${line}`);

async function person(name) {
  const email = `${tag}-${name}@example.invalid`;
  const { user } = ok(await db.auth.admin.createUser({ email, password: "probe-pw-123", email_confirm: true }));
  people.push(user.id);
  ok(await db.from("profiles").upsert({ id: user.id, username: `${tag}${name}` }));
  const client = createClient(url, anonKey, quiet);
  ok(await client.auth.signInWithPassword({ email, password: "probe-pw-123" }));
  return { id: user.id, client };
}
const record = (client, of, asOthers = false) => client.rpc("profile_record", { p_user: of.id, p_as_others: asOthers }).then(ok);
const event = (p, slug, at, metadata, kind = "solved") =>
  db.from("problem_events").insert({ user_id: p.id, problem_slug: slug, kind, metadata, created_at: at }).then(ok);
const hide = (client, id, parts) => client.from("profiles").update({ hidden_parts: parts }).eq("id", id);

// Today in India, and an instant on a day some days ago.
const IST = 5.5 * 3_600_000;
const day = (ago) => new Date(Date.now() + IST - ago * 86_400_000).toISOString().slice(0, 10);
const at = (ago, clock) => new Date(`${day(ago)}T${clock}:00+05:30`).toISOString();

try {
  const [asha, ben] = [await person("asha"), await person("ben")];
  const handle = `${tag}_cf`;
  ok(await db.rpc("claim_site_account", { p_user_id: asha.id, p_site: "codeforces", p_handle: handle, p_rating: 1200, p_max_rating: 1300 }));

  let mine = await record(asha.client, asha);
  assert.deepEqual([mine.solved[0].waiting, mine.days, mine.keys, mine.hidden], [true, [], [], ["sites", "github"]]);
  ok(await db.rpc("save_site_read", {
    p_user_id: asha.id, p_site: "codeforces", p_handle: handle, p_new_handle: handle, p_rating: 1203, p_max_rating: 1300,
    p_solves: [
      { key: "codeforces-1-a", level: "Easy", at: at(3, "23:30") },
      { key: "codeforces-2-a", level: "Hard", at: at(2, "00:30") },
      { key: "codeforces-3-a", level: null, at: "2019-05-05T10:00:00Z" },
    ],
  }));
  mine = await record(asha.client, asha);
  assert.deepEqual(mine.days, [{ day: day(3), leetcode: false }, { day: day(2), leetcode: false }]);
  assert.equal(mine.keys.length, 3);
  assert.deepEqual(mine.solved, [{ site: "codeforces", easy: 1, medium: 0, hard: 1, unrated: 1, waiting: false }]);
  assert.deepEqual(mine.ratings, [{ site: "codeforces", rating: 1203, best: 1300 }]);
  assert.deepEqual(mine.sites, [{ site: "codeforces", handle }]);
  say("days in India, a solve from years ago counts but isn't in this year, a read that hasn't happened says so");

  // LeetCode: nothing until the name is proved, then what LeetCode showed us.
  ok(await db.from("profiles").update({ leetcode_username: `${tag}lc`, total_easy: 5, total_medium: 2, total_hard: 1, contest_rating: 1540.6, contest_attended: 2 }).eq("id", asha.id));
  await event(asha, "two-sum", at(1, "12:00"), { source: "leetcode" });
  await event(asha, "3sum", at(5, "12:00"), { source: "leetcode", imported: true });
  await event(asha, "4sum", at(4, "12:00"), { source: "self" });
  await event(asha, "jump-game", at(4, "12:00"), { source: "leetcode" }, "attempted");
  assert.deepEqual(await record(asha.client, asha), { ...mine });
  ok(await db.from("profiles").update({ leetcode_verified_at: new Date().toISOString() }).eq("id", asha.id));
  mine = await record(asha.client, asha);
  assert.deepEqual(mine.days.at(-1), { day: day(1), leetcode: true });
  assert.equal(mine.days.length, 3);
  assert.deepEqual(mine.keys.filter((k) => !k.startsWith("codeforces")).sort(), ["3sum", "two-sum"]);
  assert.deepEqual(mine.solved[0], { site: "leetcode", easy: 5, medium: 2, hard: 1, unrated: 0, waiting: false });
  assert.deepEqual([mine.ratings[0], mine.sites[0]], [{ site: "leetcode", rating: 1541, best: null }, { site: "leetcode", handle: `${tag}lc` }]);
  say("LeetCode only for a proved name; an undated import counts for patterns, not as a day; hand ticks never");

  // Four at one instant can be real. Five are an old sync, which has no day either.
  const sync = ["valid-anagram", "group-anagrams", "valid-sudoku", "min-stack", "coin-change"];
  for (const slug of sync.slice(0, 4)) await event(asha, slug, at(6, "12:00"), { source: "leetcode" });
  assert.deepEqual((await record(asha.client, asha)).days[0], { day: day(6), leetcode: true });
  await event(asha, sync[4], at(6, "12:00"), { source: "leetcode" });
  const synced = await record(asha.client, asha);
  assert.deepEqual(synced.days, mine.days);
  assert.deepEqual(synced.keys.sort(), [...mine.keys, ...sync].sort());
  mine = synced;
  say("an old sync counts for patterns, not as a day");

  // What others get. The exact questions stay with their owner and our server.
  let seen = await record(ben.client, asha);
  assert.deepEqual([seen.sites, seen.hidden, seen.days.length, seen.ratings.length], [null, null, 3, 2]);
  assert.deepEqual([seen.keys, seen.patterns, mine.patterns], [null, true, true]);
  assert.deepEqual(await record(asha.client, asha, true), seen);
  assert.deepEqual(await record(db, asha, true), seen);
  assert.deepEqual((await record(db, asha)).keys.sort(), mine.keys);
  say("usernames on other sites are hidden at first, the questions always, and the owner can look through other people's eyes");

  const chapters = patternChapters(mine.keys, (await questionIndex()).rows);
  assert.ok(chapters.some((c) => c.started > 0));
  const page = (viewer, asOthers) => getProfileView(viewer.client, asha.id, asOthers);
  for (const view of [await page(asha, false), await page(asha, true), await page(ben, true)]) {
    assert.deepEqual(view.chapters, chapters);
    for (const key of mine.keys) assert.ok(!JSON.stringify(view).includes(key), key);
  }
  say("the page has the same pattern counts for the owner and for others, and no question behind them");

  const parts = { activity: "days", solved: "solved", ratings: "ratings", sites: "sites" };
  const missing = (r) => [...Object.keys(parts).filter((part) => r[parts[part]] === null), ...(r.patterns ? [] : ["patterns"])];
  for (const part of ["patterns", ...Object.keys(parts)]) {
    ok(await hide(asha.client, asha.id, [part]));
    const [others, server, own] = [await record(ben.client, asha), await record(db, asha), await record(asha.client, asha)];
    assert.deepEqual([missing(others), missing(server), missing(own)], [[part], [part], []]);
    assert.deepEqual([others.keys, server.keys === null, own.keys.length], [null, part === "patterns", mine.keys.length], part);
    assert.deepEqual([(await page(ben, true)).chapters, (await page(asha, false)).chapters], [part === "patterns" ? null : chapters, chapters], part);
  }
  assert.ok((await hide(asha.client, asha.id, ["everything"])).error);
  ok(await hide(ben.client, asha.id, []));
  assert.deepEqual((await record(asha.client, asha)).hidden, ["sites"]);
  ok(await hide(asha.client, asha.id, ["github"]));
  assert.deepEqual((await record(asha.client, asha)).hidden, ["github"]);
  assert.ok((await ben.client.from("profiles").select("hidden_parts").eq("id", asha.id)).error);
  say("each switch hides its own part from others, and only the owner can turn it or read it");

  for (const [blocker, blocked] of [[asha, ben], [ben, asha]]) {
    ok(await blocker.client.from("user_blocks").insert({ blocker_id: blocker.id, blocked_id: blocked.id }));
    assert.deepEqual([await record(ben.client, asha), await record(asha.client, ben), await page(ben, true)], [null, null, null]);
    ok(await blocker.client.from("user_blocks").delete().eq("blocked_id", blocked.id));
  }
  assert.equal(await record(ben.client, { id: "00000000-0000-4000-8000-000000000000" }), null);
  assert.ok((await createClient(url, anonKey, quiet).rpc("profile_record", { p_user: asha.id })).error);
  say("a block looks like nobody's there, and signed out gets nothing");
} finally {
  for (const id of people) {
    await db.from("profiles").delete().eq("id", id);
    await db.auth.admin.deleteUser(id);
  }
}
