/**
 * The points board: what gives points, who sees whom, and what a browser can't do.
 *
 * LOCAL DATABASE ONLY, and it makes throwaway people. Run:
 *   SUPABASE_URL=http://127.0.0.1:54321 SUPABASE_SERVICE_ROLE_KEY=... SUPABASE_ANON_KEY=... npm run test:integration:points
 */
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";

const { SUPABASE_URL: url = "", SUPABASE_SERVICE_ROLE_KEY: serviceKey, SUPABASE_ANON_KEY: anonKey } = process.env;
if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(url)) throw new Error("set SUPABASE_URL to the local stack");
const quiet = { auth: { persistSession: false, autoRefreshToken: false } };
const db = createClient(url, serviceKey, quiet);
const tag = `pb${Date.now().toString(36)}`;
const people = [];
const squads = [];

const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
const say = (line) => console.log(`  ok  ${line}`);

async function person(name, profile = {}) {
  const email = `${tag}-${name}@example.invalid`;
  const { user } = ok(await db.auth.admin.createUser({ email, password: "probe-pw-123", email_confirm: true }));
  people.push(user.id);
  const { leetcode_verified_at, ...rest } = profile;
  ok(await db.from("profiles").upsert({ id: user.id, username: `${tag}${name}`, ...rest }));
  // A new name clears the check, so the check comes after it.
  if (leetcode_verified_at) ok(await db.from("profiles").update({ leetcode_verified_at }).eq("id", user.id));
  const client = createClient(url, anonKey, quiet);
  ok(await client.auth.signInWithPassword({ email, password: "probe-pw-123" }));
  return { id: user.id, name: `${tag}${name}`, client };
}
async function squad(name, visibility, ...members) {
  const row = ok(await db.from("squads").insert({ name: `${tag} ${name}`, visibility, created_by: members[0].id, invite_code: `${tag}${name}`.slice(-8).toUpperCase() }).select("id").single());
  squads.push(row.id);
  ok(await db.from("squad_members").upsert(members.map((m) => ({ squad_id: row.id, user_id: m.id })), { onConflict: "squad_id,user_id" }));
  ok(await db.from("profiles").update({ active_squad_id: row.id }).in("id", members.map((m) => m.id)));
  return row.id;
}

// This week's Monday, 00:00 in India.
const IST = 5.5 * 3_600_000;
const HOUR = 3_600_000;
const today = new Date(Date.now() + IST);
const monday = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - ((today.getUTCDay() + 6) % 7)) - IST;
const at = (ms) => new Date(ms).toISOString();
const now = () => at(Date.now() - 1000);

const event = (p, slug, when, metadata = { source: "leetcode" }, kind = "solved") =>
  db.from("problem_events").insert({ user_id: p.id, problem_slug: slug, kind, metadata, created_at: when }).then(ok);
const site = async (p, name, rating, solves) => {
  const handle = `${tag}_${p.name}`.slice(0, 40);
  ok(await db.rpc("claim_site_account", { p_user_id: p.id, p_site: name, p_handle: handle, p_rating: rating, p_max_rating: rating }));
  ok(await db.rpc("save_site_read", { p_user_id: p.id, p_site: name, p_handle: handle, p_new_handle: handle, p_rating: rating, p_max_rating: rating, p_solves: solves }));
};
const board = (p, scope = "squad", window = "week", squadId = null) => p.client.rpc("points_board", { p_scope: scope, p_window: window, p_squad: squadId }).then(ok);
const ours = (rows) => rows.filter((r) => r.username.startsWith(tag));
const row = (rows, p) => rows.find((r) => r.user_id === p.id);
const short = (r) => r && [r.points, r.easy, r.medium, r.hard, r.place];

try {
  const pick = async (level) => ok(await db.from("problems").select("title_slug").eq("difficulty", level).order("title_slug").limit(6)).map((r) => r.title_slug);
  const [easy, medium, hard] = [await pick("Easy"), await pick("Medium"), await pick("Hard")];

  const proven = { leetcode_verified_at: now() };
  const ann = await person("ann", { leetcode_username: `${tag}ann`, ...proven, contest_rating: 1620.4, contest_attended: 3 });
  const ben = await person("ben", { leetcode_username: `${tag}ben`, contest_rating: 2900, contest_attended: 9 });
  const cat = await person("cat");
  const dan = await person("dan", { leetcode_username: `${tag}dan`, ...proven });
  const eve = await person("eve");
  const night = await squad("night", "private", ann, ben, cat);
  const day = await squad("day", "public", dan, eve);

  // What gives points.
  await event(ann, easy[0], now());
  await event(ann, medium[0], now());
  await event(ann, hard[0], now());
  await event(ann, hard[0], now(), { source: "leetcode" }, "revisited");
  assert.deepEqual(short(row(await board(ann), ann)), [9, 1, 1, 1, 1]);
  say("easy 1, medium 3, hard 5, and a question counts once");

  await event(ann, easy[1], now(), { source: "self" });
  await event(ann, easy[2], now(), { source: "none" });
  await event(ann, easy[3], at(monday - 40 * 24 * HOUR));
  await event(ann, easy[3], now(), { source: "leetcode" }, "revisited");
  await event(ann, medium[1], at(monday - 90 * 24 * HOUR), { source: "leetcode", imported: true });
  await event(ann, medium[1], now());
  await event(ann, medium[2], now(), { source: "leetcode", imported: true });
  await event(ann, hard[1], at(Date.now() + 2 * HOUR));
  await event(ann, easy[4], now(), { source: "leetcode" }, "failed");
  assert.deepEqual(short(row(await board(ann), ann)), [9, 1, 1, 1, 1]);
  say("nothing for hand ticks, tries, old solves done again, undated imports or a clock that's ahead");

  await event(ben, hard[0], now());
  assert.deepEqual(short(row(await board(ann), ben)), [0, 0, 0, 0, null]);
  say("nothing for a LeetCode name nobody proved, and no place at zero");

  await site(cat, "codeforces", 1201, [
    { key: "codeforces-1-a", level: "Medium", at: now() },
    { key: "codeforces-2-a", level: null, at: now() },
    { key: "codeforces-3-a", level: "Hard", at: at(monday - HOUR) },
  ]);
  await site(cat, "atcoder", 55, [{ key: "atcoder-abc001-a", level: "Hard", at: now() }]);
  assert.deepEqual(short(row(await board(ann), cat)), [9, 1, 1, 1, 1]);
  assert.deepEqual(short(row(await board(ann), ann)), [9, 1, 1, 1, 1]);
  assert.deepEqual((await board(ann)).map((r) => r.place), [1, 1, null]);
  say("other sites count the same, an unrated question gives 1, and equal points share a place");

  // The week turns on Monday, 00:00 in India.
  await event(dan, easy[0], at(monday));
  await event(dan, medium[0], at(monday - 1));
  await event(dan, hard[0], at(monday - 168 * HOUR));
  await event(dan, hard[2], at(monday - 168 * HOUR - 1));
  assert.deepEqual(short(row(await board(dan), dan)), [1, 1, 0, 0, 1]);
  assert.deepEqual(short(row(await board(dan, "squad", "last_week"), dan)), [8, 0, 1, 1, 1]);
  assert.deepEqual(short(row(await board(cat, "squad", "last_week"), cat)), [5, 0, 0, 1, 1]);
  say("Monday to Sunday in India, to the millisecond");

  // Who sees whom.
  assert.equal((await board(ann)).length, 3);
  assert.equal((await board(ann, "squad", "week", day)).length, 0);
  assert.equal((await board(dan, "squad", "week", night)).length, 0);
  assert.equal((await board(await person("solo"))).length, 0);
  assert.equal((await board(ann, "everyone")).length, 0);
  say("a squad's list is for its members");

  const wide = ours(await board(eve, "global"));
  assert.deepEqual([!!row(wide, ann), !!row(wide, cat), !!row(wide, dan), !!row(wide, ben)], [true, true, true, false]);
  assert.deepEqual(short(row(wide, eve)), [0, 0, 0, 0, null]);
  assert.ok(row(wide, ann).place < row(wide, dan).place);
  say("everyone: people with points, and always yourself");

  ok(await cat.client.from("user_blocks").insert({ blocker_id: cat.id, blocked_id: ann.id }));
  assert.deepEqual([!!row(await board(ann, "global"), cat), !!row(await board(cat, "global"), ann)], [false, false]);
  assert.deepEqual([!!row(await board(ann), cat), !!row(await board(cat), ann)], [true, true]);
  ok(await cat.client.from("user_blocks").delete().eq("blocked_id", ann.id));
  say("a block hides two people from each other on the wide lists, not in their squad");

  // College.
  const college = (p) => p.client.rpc("my_college").then(ok).then((r) => r[0]);
  const join = (p, name) => p.client.rpc("set_my_college", { p_college: name });
  assert.deepEqual(await college(ann), { college: null, people: 0 });
  assert.equal((await board(ann, "college")).length, 0);
  for (const [p, name] of [[ann, `${tag} Institute`], [ben, `  ${tag}   institute `], [cat, `${tag}-INSTITUTE`], [dan, `${tag}.institute`]]) ok(await join(p, name));
  assert.deepEqual(await college(ben), { college: `${tag} institute`, people: 4 });
  assert.equal((await board(ann, "college")).length, 0);
  ok(await join(eve, `${tag} Institute`));
  assert.equal((await college(eve)).people, 5);
  assert.deepEqual((await board(ann, "college")).map((r) => r.points), [9, 9, 1]);
  assert.equal((await board(ben, "college")).length, 4);
  for (const bad of ["x", "--", "y".repeat(81)]) assert.ok((await join(ann, bad)).error, bad);
  ok(await join(eve, ""));
  assert.deepEqual(await college(eve), { college: null, people: 0 });
  assert.equal((await board(ann, "college")).length, 0);
  assert.ok((await ann.client.from("profiles").select("college").eq("id", ben.id)).error);
  assert.ok((await ann.client.from("profiles").update({ college: "Other" }).eq("id", ann.id)).error);
  say("a college list opens at five people, however they type it, and nobody can look one up");

  // Ratings.
  const ratings = async (p, scope) => ok(await p.client.rpc("site_ratings", { p_scope: scope })).filter((r) => r.username.startsWith(tag)).map((r) => [r.site, r.username.slice(tag.length), r.rating]);
  assert.deepEqual(await ratings(ann, "squad"), [["atcoder", "cat", 55], ["codeforces", "cat", 1201], ["leetcode", "ann", 1620]]);
  assert.ok(!(await ratings(eve, "global")).some(([, who]) => who === "ben"));
  assert.deepEqual(await ratings(dan, "squad"), []);
  say("ratings: one list a site, proven names only, nobody who hasn't been in a contest");

  // Squads against squads.
  const teams = async (p, window = "week") => ok(await p.client.rpc("squad_points", { p_window: window })).filter((r) => r.name.startsWith(tag));
  const mine = await teams(ann);
  assert.deepEqual(mine.map((s) => [s.name.slice(tag.length + 1), Number(s.value), s.member_count, s.is_mine, s.squad_id === null]), [["night", 6, 3, true, false], ["day", 0.5, 2, false, false]]);
  const theirs = await teams(dan);
  assert.deepEqual(theirs.map((s) => [s.name.slice(tag.length + 1), s.member_count, s.squad_id]), [["night", null, null], ["day", 2, day]]);
  assert.ok(theirs[0].place < theirs[1].place);
  say("squads: points a member, and a private squad keeps its size and address to itself");

  // What a browser can't do.
  const visitor = createClient(url, anonKey, quiet);
  for (const [fn, args] of [["points_board", {}], ["squad_points", {}], ["site_ratings", {}], ["my_college", {}], ["set_my_college", { p_college: "Any" }]]) assert.ok((await visitor.rpc(fn, args)).error, `${fn} signed out`);
  for (const [fn, args] of [
    ["proven_solves", { p_ids: [ann.id], p_since: at(0), p_until: now() }],
    ["week_points", { p_ids: [ann.id], p_window: "week" }],
    ["board_people", { p_scope: "global" }],
    ["college_key", { p_name: "a b" }],
  ]) assert.ok((await ann.client.rpc(fn, args)).error, `${fn} from a browser`);
  say("signed out gets nothing, and the inner functions stay inside");

  const session = ok(await db.from("battles").insert({ user_id: eve.id, problem_slug: easy[5], outcome: "in_progress", evidence: "leetcode" }).select("id").single());
  assert.ok((await eve.client.from("battles").insert({ user_id: eve.id, problem_slug: easy[5], evidence: "leetcode" })).error);
  assert.ok((await eve.client.from("battles").update({ problem_slug: hard[3], started_at: at(monday) }).eq("id", session.id)).error);
  assert.ok((await eve.client.from("battles").delete().eq("id", session.id)).error);
  assert.equal(ok(await eve.client.from("battles").select("id").eq("id", session.id)).length, 1);
  say("a browser reads its sessions and changes none");

  ok(await db.from("profiles").update({ leetcode_username: `${tag}eve` }).eq("id", eve.id));
  ok(await db.from("profiles").update(proven).eq("id", eve.id));
  for (const [slug, battle_id] of [[easy[5], session.id], [hard[4], null]]) {
    const saved = ok(await eve.client.from("problem_events").insert({ user_id: eve.id, problem_slug: slug, kind: "solved", battle_id, metadata: { source: "leetcode", evidence: "leetcode", verified: true, note: "kept" } }).select("metadata").single());
    assert.deepEqual(saved.metadata, { source: "self", evidence: "none", verified: false, note: "kept" });
  }
  assert.deepEqual(short(row(await board(eve), eve)), [0, 0, 0, 0, null]);
  say("a solve written by a browser never counts as checked, even next to a checked session");

  // The server's own record of the same session does.
  ok(await db.from("battles").update({ outcome: "solved", ended_at: now(), duration_sec: 60 }).eq("id", session.id));
  assert.deepEqual(short(row(await board(eve), eve)).slice(0, 4), [1, 1, 0, 0]);
  say("a session the server checked does");
} finally {
  for (const id of squads) await db.from("squads").delete().eq("id", id);
  for (const id of people) {
    await db.from("profiles").delete().eq("id", id);
    await db.auth.admin.deleteUser(id);
  }
}
