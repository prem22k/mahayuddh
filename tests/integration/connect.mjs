/**
 * POST /api/connect and /api/sync/sites against a real database, with the
 * other sites stubbed: nothing is asked of Codeforces or AtCoder.
 *
 * LOCAL DATABASE ONLY, and it makes throwaway people. Run:
 *   SUPABASE_URL=http://127.0.0.1:54321 SUPABASE_SERVICE_ROLE_KEY=... SUPABASE_ANON_KEY=... npm run test:integration:connect
 */
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";

const { SUPABASE_URL: url = "", SUPABASE_SERVICE_ROLE_KEY: serviceKey, SUPABASE_ANON_KEY: anonKey } = process.env;
if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(url)) throw new Error("set SUPABASE_URL to the local stack");
process.env.NEXT_PUBLIC_SUPABASE_URL = url;
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = anonKey;
process.env.CRON_SECRET = "local-test";

// The other sites, as this test wants them to answer.
const DAY = 86_400;
const now = Math.floor(Date.now() / 1000);
const cf = { users: {}, solved: {}, down: false, busy: 0, asked: [] };
const ac = { users: {}, solved: {}, feedDown: false, asked: [] };
const realFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const to = new URL(String(input instanceof Request ? input.url : input));
  if (to.hostname === "codeforces.com") {
    cf.asked.push(to.pathname + to.search);
    if (cf.down) return new Response("<html>down</html>", { status: 502 });
    if (cf.busy > 0) return cf.busy--, Response.json({ status: "FAILED", comment: "Call limit exceeded" }, { status: 503 });
    if (to.pathname === "/api/user.info") {
      const user = cf.users[to.searchParams.get("handles").toLowerCase()];
      if (!user) return Response.json({ status: "FAILED", comment: `handles: User with handle ${to.searchParams.get("handles")} not found` }, { status: 400 });
      return Response.json({ status: "OK", result: [user] });
    }
    return Response.json({ status: "OK", result: cf.solved[to.searchParams.get("handle").toLowerCase()] ?? [] });
  }
  if (to.hostname === "atcoder.jp") {
    const user = ac.users[to.pathname.split("/")[2].toLowerCase()];
    if (!user) return new Response("not found", { status: 404 });
    return new Response(`<a href="/users/${user.handle}" class="username">x</a><table><tr><th>Affiliation</th><td>${user.affiliation}</td></tr><tr><th>Rating</th><td>${user.rating}</td></tr></table>`);
  }
  if (to.hostname === "kenkoooo.com") {
    ac.asked.push(Number(to.searchParams.get("from_second")));
    if (ac.feedDown) return new Response("down", { status: 503 });
    const from = Number(to.searchParams.get("from_second"));
    return Response.json((ac.solved[to.searchParams.get("user").toLowerCase()] ?? []).filter((s) => s.epoch_second >= from).slice(0, 500));
  }
  assert.ok(url.includes(to.host), `unexpected request to ${to.host}`);
  return realFetch(input, init);
};
// The waits between requests are for the real sites: skip them by moving the clock.
const [realTimeout, realNow] = [globalThis.setTimeout, Date.now];
let skipped = 0;
Date.now = () => realNow() + skipped;
globalThis.setTimeout = (fn, ms = 0, ...args) => realTimeout(() => { skipped += Math.max(0, ms); fn(...args); }, 1);

const { POST: connect } = await import("../../app/api/connect/route.ts");
const { POST: cron } = await import("../../app/api/sync/sites/route.ts");
const { oneTimeCodes, readProfile } = await import("../../lib/siteAccounts.server.ts");

const quiet = { auth: { persistSession: false, autoRefreshToken: false } };
const db = createClient(url, serviceKey, quiet);
globalThis.__testSupabase = createClient(url, anonKey, quiet);
const tag = `cn${Date.now().toString(36)}`;
const people = [];
const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data; };

async function person(name) {
  const email = `${tag}-${name}@example.invalid`;
  const { user } = ok(await db.auth.admin.createUser({ email, password: "probe-pw-123", email_confirm: true }));
  people.push(user.id);
  ok(await db.from("profiles").upsert({ id: user.id, username: `${tag}${name}` }));
  const { session } = ok(await createClient(url, anonKey, quiet).auth.signInWithPassword({ email, password: "probe-pw-123" }));
  return { id: user.id, token: session.access_token };
}
const call = async (who, body) => {
  const headers = { "Content-Type": "application/json", ...(who ? { Authorization: `Bearer ${who.token}` } : {}) };
  const res = await connect(new Request("http://x/api/connect", { method: "POST", headers, body: JSON.stringify(body) }));
  return { status: res.status, body: await res.json() };
};
const sync = async (secret = "local-test", offset = 0) => {
  const res = await cron(new Request(`http://x/api/sync/sites?offset=${offset}`, { method: "POST", headers: { Authorization: `Bearer ${secret}` } }));
  return { status: res.status, body: await res.json() };
};
const saved = async (who) => ok(await db.from("site_solves").select("question_key,level,solved_at").eq("user_id", who.id).order("question_key"));
const account = async (who, site) => ok(await db.from("site_accounts").select("handle,rating,synced_at").eq("user_id", who.id).eq("site", site).maybeSingle());
const say = (line) => console.log(`  ok  ${line}`);
const solve = (contestId, index, daysAgo, more = {}) => ({ verdict: "OK", creationTimeSeconds: now - daysAgo * DAY, author: { members: [{}] }, ...more, problem: { contestId, index, name: `q${contestId}${index}`, type: "PROGRAMMING", rating: 3000 } });

// Accounts already in this database are read too; the stubs don't know them.
const others = ok(await db.from("site_accounts").select("site")).map((a) => a.site);
const onCodeforces = others.filter((site) => site === "codeforces").length;

try {
  const [ann, ben, cat] = [await person("ann"), await person("ben"), await person("cat")];
  const name = `${tag}_CF`;
  cf.users[name.toLowerCase()] = { handle: name, firstName: "Ann", organization: "Some College", rating: 1111, maxRating: 1222 };
  cf.solved[name.toLowerCase()] = [solve(4, "A", 1), solve(71, "A", 2), solve(71, "A", 9), solve(1, "A", 3, { verdict: "WRONG_ANSWER" })];

  // What's refused.
  assert.equal((await call(null, { action: "start", site: "codeforces", handle: name })).status, 401);
  for (const body of [{}, null, { action: "start" }, { action: "toString", site: "codeforces" }, { action: "start", site: "github", handle: "x" }, { action: "start", site: "codeforces" }, { action: "start", site: "codeforces", handle: "no spaces please" }])
    assert.equal((await call(ann, body)).status, 400, JSON.stringify(body));
  assert.equal(cf.asked.length, 0, "nothing was asked of the site for any of those");
  const missing = await call(ann, { action: "start", site: "codeforces", handle: "nobody_here" });
  assert.deepEqual([missing.status, missing.body.error], [404, "Codeforces has no account called nobody_here. Check the spelling."]);
  assert.equal((await call(ann, { action: "sync", site: "codeforces" })).status, 404);
  say("signed-out people, unknown sites and names that don't exist are refused");

  // A code, then the proof.
  const start = await call(ann, { action: "start", site: "codeforces", handle: `https://codeforces.com/profile/${name.toUpperCase()}` });
  assert.equal(start.status, 200, JSON.stringify(start.body));
  assert.equal(start.body.handle, name, "as the site spells it");
  assert.match(start.body.code, /^MY[A-Z]{8}$/);
  const early = await call(ann, { action: "check", site: "codeforces", handle: name });
  assert.deepEqual([early.status, early.body.status], [200, "not_yet"]);
  assert.equal(await account(ann, "codeforces"), null);
  say("a name alone connects nothing");

  // Ann's code in the profile is no use to Ben.
  cf.users[name.toLowerCase()].firstName = ` ${start.body.code.toLowerCase()} `;
  const looks = await Promise.all([1, 2].map(() => call(ben, { action: "check", site: "codeforces", handle: name })));
  assert.deepEqual(looks.map((l) => l.body.status ?? l.status).sort(), [429, "not_yet"], "one look every five seconds");
  assert.equal(await account(ben, "codeforces"), null);
  say("someone else can't use your code, and checks are spaced out");

  const codes = oneTimeCodes(cat.id, "codeforces", name);
  assert.equal(codes.length, 2);
  assert.deepEqual(oneTimeCodes(cat.id, "codeforces", name.toUpperCase()), codes);
  assert.equal(oneTimeCodes(cat.id, "codeforces", name, Date.now() + DAY * 1000)[1], codes[0], "yesterday's code still works");
  assert.ok(!oneTimeCodes(cat.id, "codeforces", name, Date.now() + 2 * DAY * 1000).includes(codes[0]), "an older one doesn't");
  for (const other of [oneTimeCodes(ann.id, "codeforces", name), oneTimeCodes(cat.id, "atcoder", name), oneTimeCodes(cat.id, "codeforces", `${name}x`)]) assert.ok(!other.includes(codes[0]));
  cf.users[name.toLowerCase()].firstName = codes[1];
  const done = await call(cat, { action: "check", site: "codeforces", handle: name });
  assert.deepEqual(done.body, { status: "connected", handle: name, released_other: false });
  assert.deepEqual(await account(cat, "codeforces"), { handle: name, rating: 1111, synced_at: null });
  say("the code in the profile connects the account, for the person it was made for");

  // The first read, at a moment the site says "slow down" once.
  cf.busy = 1;
  assert.deepEqual((await call(cat, { action: "sync", site: "codeforces" })).body, { status: "synced", added: 2 });
  assert.deepEqual((await saved(cat)).map((s) => [s.question_key, s.level]), [["codeforces-4-a", "Easy"], ["codeforces-71-a", "Easy"]], "our own list decides the level");
  assert.match(cf.asked.at(-1), /count=10000$/);
  assert.equal((await call(cat, { action: "sync", site: "codeforces" })).status, 429);
  say("the first read takes everything, once per question, and waits when told to");

  // Later reads, by the scheduled job.
  assert.equal((await sync("wrong")).status, 401);
  // After a rename the site still finds the old name, but files the answers under the new one.
  cf.users[name.toLowerCase()].handle = `${name}_new`;
  cf.solved[`${name}_new`.toLowerCase()] = [solve(50, "A", 0), ...cf.solved[name.toLowerCase()]];
  delete cf.solved[name.toLowerCase()];
  const run = await sync();
  assert.equal(run.status, 200, JSON.stringify(run.body));
  assert.deepEqual([run.body.failed, run.body.next], [{}, null]);
  assert.ok(!JSON.stringify(run.body).includes(tag), "no names in a public log");
  assert.ok(cf.asked.some((path) => path.endsWith(`handle=${name}_new&from=1&count=500`)), "only what's recent");
  assert.equal((await account(cat, "codeforces")).handle, `${name}_new`);
  assert.ok((await saved(cat)).some((s) => s.question_key === "codeforces-50-a"));
  say("the job reads what's new and follows a renamed account");

  // A site that's down breaks nothing.
  cf.down = true;
  const before = await saved(cat);
  assert.deepEqual((await sync()).body, { read: others.length + 1, failed: { codeforces: onCodeforces + 1 }, next: null });
  assert.deepEqual(await saved(cat), before);
  assert.equal((await call(ann, { action: "start", site: "codeforces", handle: name })).status, 503);
  cf.down = false;
  say("a site that's down is reported and changes nothing");

  // An account that's gone from the site is its owner's to fix.
  delete cf.users[`${name}_new`.toLowerCase()];
  delete cf.users[name.toLowerCase()];
  assert.deepEqual((await sync()).body, { read: others.length + 1, failed: {}, next: null });
  assert.equal((await saved(cat)).length, 3);
  say("a deleted account keeps what it had");

  // Everyone at once: the queue says no instead of holding people for minutes.
  const rush = await Promise.all(Array.from({ length: 14 }, (_, i) => readProfile("codeforces", `someone_${i}`)));
  assert.deepEqual([rush.filter((r) => r.status === "not_found").length, rush.filter((r) => r.status === "unreachable").length], [10, 4]);
  say("a long queue is refused at once");

  // AtCoder: connects while its solve feed is down, reads later, page by page.
  const acName = `${tag}_a`.slice(0, 16);
  ac.users[acName.toLowerCase()] = { handle: acName, affiliation: `Some College ${oneTimeCodes(ben.id, "atcoder", acName)[0]}`, rating: 321 };
  assert.equal((await call(ben, { action: "check", site: "atcoder", handle: acName })).body.status, "connected");
  ac.feedDown = true;
  assert.equal((await call(ben, { action: "sync", site: "atcoder" })).status, 503);
  assert.deepEqual(await account(ben, "atcoder"), { handle: acName, rating: 321, synced_at: null });
  ac.feedDown = false;
  const task = (i, daysAgo, result = "AC") => ({ problem_id: `abc${String(100 + i)}_a`, epoch_second: now - daysAgo * DAY, result });
  ac.solved[acName.toLowerCase()] = [...Array.from({ length: 700 }, (_, i) => task(i, 900 - i)), task(800, 3, "WJ")];
  ac.asked.length = 0;
  await sync();
  assert.equal((await saved(ben)).length, 700, "both pages, and nothing still being judged");
  assert.deepEqual([ac.asked.length, ac.asked[0]], [2, 0]);
  // The judge finishes days later, behind the newest answer we saved.
  ac.solved[acName.toLowerCase()].splice(-1, 1, task(800, 3), task(801, 1));
  await sync();
  assert.ok(ac.asked.at(-1) > now - 300 * DAY, "the second read starts near the newest answer");
  assert.equal((await saved(ben)).length, 702);
  ac.solved[acName.toLowerCase()].splice(-2, 0, task(802, 6));
  await sync();
  assert.equal((await saved(ben)).length, 703, "an answer recorded late is still found");
  say("AtCoder connects without its feed, reads in pages, and finds late answers");

  console.log("connect: ok");
} finally {
  for (const id of people) {
    await db.from("profiles").delete().eq("id", id);
    await db.auth.admin.deleteUser(id);
  }
}
