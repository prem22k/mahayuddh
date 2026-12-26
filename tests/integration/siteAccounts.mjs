/**
 * Accounts on other sites: who owns one, what's saved from it, and who can see it.
 *
 * LOCAL DATABASE ONLY, and it makes throwaway people. Run:
 *   SUPABASE_URL=http://127.0.0.1:54321 SUPABASE_SERVICE_ROLE_KEY=... SUPABASE_ANON_KEY=... npm run test:integration:sites
 */
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";

const { SUPABASE_URL: url = "", SUPABASE_SERVICE_ROLE_KEY: serviceKey, SUPABASE_ANON_KEY: anonKey } = process.env;
if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(url)) throw new Error("set SUPABASE_URL to the local stack");
const quiet = { auth: { persistSession: false, autoRefreshToken: false } };
const db = createClient(url, serviceKey, quiet);
const tag = `sa${Date.now().toString(36)}`;
const people = [];

async function person(name, profile = {}) {
  const email = `${tag}-${name}@example.invalid`;
  const { data, error } = await db.auth.admin.createUser({ email, password: "probe-pw-123", email_confirm: true });
  if (error) throw error;
  const id = data.user.id;
  people.push(id);
  const { error: e } = await db.from("profiles").upsert({ id, username: `${tag}${name}`, ...profile });
  if (e) throw e;
  const client = createClient(url, anonKey, quiet);
  const { data: s, error: e2 } = await client.auth.signInWithPassword({ email, password: "probe-pw-123" });
  if (e2) throw e2;
  return { id, client, token: s.session.access_token };
}

const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
const claim = (p, site, handle, rating = null) => db.rpc("claim_site_account", { p_user_id: p.id, p_site: site, p_handle: handle, p_rating: rating, p_max_rating: rating }).then(ok);
const save = (p, site, handle, solves, more = {}) =>
  db.rpc("save_site_read", { p_user_id: p.id, p_site: site, p_handle: handle, p_new_handle: more.newHandle ?? handle, p_rating: more.rating ?? null, p_max_rating: more.maxRating ?? null, p_solves: solves }).then(ok);
const accounts = (p) => p.client.from("site_accounts").select("site,handle,rating,synced_at").order("site").then(ok);
const solves = (p) => p.client.from("site_solves").select("question_key,level,solved_at").order("question_key").then(ok);
const streak = (p) => p.client.rpc("my_streak").then(ok).then((r) => r[0]);
const daysAgo = (n) => new Date(Date.now() - n * 86_400_000).toISOString();
const say = (line) => console.log(`  ok  ${line}`);

try {
  const [ann, ben] = [await person("ann"), await person("ben")];
  const cf = `${tag}_CF`;

  // Only the server writes.
  for (const table of ["site_accounts", "site_solves"]) {
    assert.ok((await ann.client.from(table).insert({ user_id: ann.id, site: "codeforces", handle: "x", question_key: "codeforces-1-a", solved_at: daysAgo(0) })).error, `${table} insert`);
    assert.ok((await ann.client.from(table).update({ site: "atcoder" }).eq("user_id", ann.id)).error, `${table} update`);
  }
  assert.ok((await ann.client.rpc("claim_site_account", { p_user_id: ann.id, p_site: "codeforces", p_handle: cf, p_rating: 1, p_max_rating: 1 })).error);
  assert.ok((await ann.client.rpc("save_site_read", { p_user_id: ann.id, p_site: "codeforces", p_handle: cf, p_new_handle: cf, p_rating: 1, p_max_rating: 1, p_solves: [] })).error);
  say("a signed-in person can't write an account or a solve");

  // The first read, and a second one that repeats it.
  assert.equal(await claim(ann, "codeforces", cf, 1200), 0);
  const first = [
    { key: "codeforces-4-a", level: "Easy", at: daysAgo(1) },
    { key: "codeforces-71-a", level: null, at: daysAgo(2) },
    { key: "codeforces-71-a", level: null, at: daysAgo(3) },
  ];
  assert.equal(await save(ann, "codeforces", cf, first, { rating: 1250 }), 2);
  assert.equal(await save(ann, "codeforces", cf, [{ key: "codeforces-4-a", level: "Easy", at: daysAgo(0) }, { key: "codeforces-71-a", level: "Medium", at: daysAgo(2) }]), 0);
  const mine = await solves(ann);
  assert.deepEqual(mine.map((r) => [r.question_key, r.level]), [["codeforces-4-a", "Easy"], ["codeforces-71-a", "Medium"]]);
  assert.ok(Math.abs(Date.parse(mine[0].solved_at) - Date.parse(first[0].at)) < 1000, "the first solve keeps its day");
  assert.ok(Math.abs(Date.parse(mine[1].solved_at) - Date.parse(first[2].at)) < 1000, "the earliest of two counts");
  say("solves are saved once, on their first day, and gain a level later");

  // A clock that's ahead can't put a solve in the future.
  await save(ann, "codeforces", cf, [{ key: "codeforces-9-a", level: "Easy", at: daysAgo(-3) }]);
  assert.ok(Date.parse((await solves(ann)).find((r) => r.question_key === "codeforces-9-a").solved_at) <= Date.now() + 1000);
  say("no solve is dated in the future");

  // Solved today, yesterday and three days ago.
  assert.deepEqual(await streak(ann), { current_streak: 2, best_streak: 2, solved_today: true });
  await save(ann, "codeforces", cf, [{ key: "codeforces-10-a", level: "Hard", at: daysAgo(2) }]);
  assert.equal((await streak(ann)).current_streak, 4);
  assert.deepEqual(await streak(ben), { current_streak: 0, best_streak: 0, solved_today: false });
  say("solves on other sites keep your own streak, and nobody else's");

  // Private.
  assert.deepEqual(await accounts(ben), []);
  assert.deepEqual(await solves(ben), []);
  const visitor = createClient(url, anonKey, quiet);
  for (const table of ["site_accounts", "site_solves"]) assert.ok((await visitor.from(table).select("*")).error, table);
  say("accounts and solves are visible to their owner only");

  // A site that couldn't be read, a new name, and a read that finished too late.
  await claim(ann, "atcoder", `${tag}_AC`, 40);
  assert.equal(await save(ann, "atcoder", `${tag}_AC`, null, { rating: 55 }), 0);
  let ac = (await accounts(ann))[0];
  assert.deepEqual([ac.rating, ac.synced_at], [55, null]);
  await save(ann, "atcoder", `${tag}_AC`, [{ key: "atcoder-abc086-a", level: "Easy", at: daysAgo(1) }], { newHandle: `${tag}_AC2` });
  ac = (await accounts(ann))[0];
  assert.equal(ac.handle, `${tag}_AC2`);
  assert.ok(ac.synced_at);
  assert.equal(await save(ann, "atcoder", `${tag}_AC`, [{ key: "atcoder-abc087-a", level: "Easy", at: daysAgo(1) }]), 0);
  assert.ok(!(await solves(ann)).some((r) => r.question_key === "atcoder-abc087-a"));
  say("an unread site keeps its account, a rename follows, a stale read saves nothing");

  // Whoever proves a name last owns it.
  assert.equal(await claim(ben, "codeforces", cf.toLowerCase(), 1300), 1);
  assert.deepEqual((await accounts(ann)).map((a) => a.site), ["atcoder"]);
  assert.ok((await solves(ann)).every((r) => r.question_key.startsWith("atcoder-")), "its solves went with it");
  assert.deepEqual((await accounts(ben)).map((a) => a.handle), [cf.toLowerCase()]);
  say("proving a name takes it, with its solves, from whoever had it");

  // The same account under its old and new name: the later proof keeps it, and the other read ends quietly.
  await claim(ann, "atcoder", `${tag}_old`);
  await save(ann, "atcoder", `${tag}_old`, [{ key: "atcoder-abc086-a", level: "Easy", at: daysAgo(1) }]);
  await claim(ben, "atcoder", `${tag}_NEW`);
  assert.equal(await save(ann, "atcoder", `${tag}_old`, [{ key: "atcoder-abc087-a", level: "Easy", at: daysAgo(1) }], { newHandle: `${tag}_new` }), 0);
  assert.deepEqual([await accounts(ann), await solves(ann)], [[], []]);
  assert.ok((await accounts(ben)).some((a) => a.handle === `${tag}_NEW`));
  await claim(ann, "atcoder", `${tag}_AC`);
  say("one account proved under two names stays with whoever proved it last");

  // Another name of your own starts clean.
  await save(ben, "codeforces", cf.toLowerCase(), first);
  assert.equal(await claim(ben, "codeforces", `${tag}_other`), 0);
  assert.deepEqual(await solves(ben), []);
  say("connecting a different name drops the old one's solves");

  // Disconnecting: your own only.
  await ben.client.from("site_accounts").delete().eq("user_id", ann.id);
  assert.equal((await accounts(ann)).length, 1);
  ok(await ann.client.from("site_accounts").delete().eq("site", "atcoder"));
  assert.deepEqual([await accounts(ann), await solves(ann)], [[], []]);
  say("disconnecting removes your account and its solves, and only yours");
} finally {
  for (const id of people) {
    await db.from("profiles").delete().eq("id", id);
    await db.auth.admin.deleteUser(id);
  }
}
