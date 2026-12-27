/**
 * The year in review — RUNS AGAINST A REAL DATABASE (.env.local, or the same
 * names in the environment). Creates throwaway users and deletes them after.
 *
 * Calls the app's real getMyRewind() and getSquadRewind() as those users (see
 * _libLoader.mjs), so what they can read is what RLS lets them. LeetCode is
 * answered here, never called.
 *
 * Run: npm run test:integration:rewind
 */
import { createClient } from "@supabase/supabase-js";
import { existsSync, readFileSync } from "node:fs";

const env = {
  ...Object.fromEntries(
    (existsSync(".env.local") ? readFileSync(".env.local", "utf8") : "")
      .split("\n")
      .filter((l) => l.includes("=") && !l.trim().startsWith("#"))
      .map((l) => {
        const i = l.indexOf("=");
        return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, "")];
      })
  ),
  ...process.env,
};
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const serviceKey = env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !anonKey || !serviceKey) throw new Error("missing supabase env");
const db = createClient(url, serviceKey, { auth: { persistSession: false } });
// The routes read their keys from here.
Object.assign(process.env, env);

const { getMyRewind, getSquadRewind } = await import("@/lib/data/rewind.server");
const { squadDayKeyFromMs } = await import("@/lib/squadDays");
const { rewindYear } = await import("@/lib/rewindSeason");
const { POST: lookUp } = await import("@/app/api/rewind/look/route");

let leetcodeUp = true;
const realFetch = globalThis.fetch;
const now = Date.now();
const tag = `rw${now}`;
const today = squadDayKeyFromMs(now);
const year = Number(today.slice(0, 4));
/** Every name LeetCode was asked about. */
const asked = [];
globalThis.fetch = (input, init) => {
  if (!String(input).startsWith("https://leetcode.com/")) return realFetch(input, init);
  asked.push(JSON.parse(init.body).variables.username);
  if (asked.at(-1) === `${tag}nobody`) return Promise.resolve(Response.json({ data: { matchedUser: null } }));
  if (asked.at(-1) === `${tag}hidden`) return Promise.resolve(Response.json({ data: { matchedUser: { userCalendar: null } } }));
  if (asked.at(-1) === `${tag}public`) {
    const march = Object.fromEntries([1, 2, 3].map((d) => [String(Date.UTC(rewindYear(), 2, d) / 1000), 4]));
    return Promise.resolve(Response.json({ data: { matchedUser: { userCalendar: { submissionCalendar: JSON.stringify(march) } } } }));
  }
  const day = String(Date.parse(`${today}T00:00:00Z`) / 1000);
  return Promise.resolve(
    leetcodeUp
      ? Response.json({ data: { matchedUser: { userCalendar: { submissionCalendar: JSON.stringify({ [day]: 50 }) } } } })
      : new Response("", { status: 500 })
  );
};

const users = [];
let squadId = null;
let pass = 0;
let fail = 0;
function check(label, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}`);
  if (!ok) console.log(`        expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  ok ? pass++ : fail++;
}
const must = async (q) => {
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return data;
};

async function user(name) {
  const email = `${tag}${name}@probe.test`;
  const { data, error } = await db.auth.admin.createUser({ email, password: "probe-pw-123", email_confirm: true });
  if (error) throw new Error(`createUser: ${error.message}`);
  users.push(data.user.id);
  await must(db.from("profiles").upsert({ id: data.user.id, username: `${tag}${name}` }));
  const client = createClient(url, anonKey, { auth: { persistSession: false } });
  await must(client.auth.signInWithPassword({ email, password: "probe-pw-123" }));
  return { id: data.user.id, client };
}
const as = (u) => (globalThis.__testSupabase = u.client);

try {
  const me = await user("a");
  const mate = await user("b");
  const stranger = await user("c");

  squadId = (await must(db.from("squads").insert({ name: tag, created_by: me.id, visibility: "public", invite_code: `T${String(now).slice(-7)}` }).select("id").single())).id;
  await must(db.from("squad_members").upsert([{ squad_id: squadId, user_id: me.id }, { squad_id: squadId, user_id: mate.id }]));

  // More than one page of rows: PostgREST stops at 1000.
  const at = new Date(now - 1000).toISOString();
  await must(db.from("problem_events").insert(Array.from({ length: 1001 }, () => ({ user_id: me.id, problem_slug: "two-sum", kind: "attempted", created_at: at }))));
  await must(db.from("problem_events").insert([
    { user_id: me.id, problem_slug: "two-sum", kind: "solved", duration_sec: 60, created_at: new Date(now).toISOString() },
    { user_id: me.id, problem_slug: "3sum", kind: "solved", metadata: { imported: true }, created_at: at },
    { user_id: mate.id, problem_slug: "two-sum", kind: "solved", created_at: at },
  ]));
  await must(me.client.from("external_solves").insert({ platform: "codeforces", title: "4A", url: null, difficulty: "Easy" }));
  await must(me.client.from("primer_progress").insert({ user_id: me.id, primer_slug: "two-pointers", read_at: at }));
  await must(mate.client.from("external_solves").insert({ platform: "codeforces", title: "1A", url: null, difficulty: "Hard" }));
  await must(db.from("suggestions").insert({ from_user: me.id, to_user: mate.id, problem_slug: "two-sum", problem_title: "Two Sum", difficulty: "Easy", status: "completed" }));

  as(me);
  let r = await getMyRewind(year);
  // 1002 events + 1 external + 1 lesson, all today.
  check("counts past the first page", r.days, { [today]: 1004 });
  check("the imported solve isn't counted", r.solved.total, 2);
  check("no LeetCode name", r.leetcode, "none");
  check("the squad and the day we share", r.squad?.friends.map((f) => [f.name, f.together]), [[`${tag}b`, 1]]);
  check("a question with its miss", r.question?.story.kind, "tries");

  await must(db.from("profiles").update({ leetcode_username: "probe_name" }).eq("id", me.id));
  check("linked, not proven", (await getMyRewind(year)).leetcode, "prove");
  await must(db.from("profiles").update({ leetcode_verified_at: at }).eq("id", me.id));
  r = await getMyRewind(year);
  check("proven", [r.leetcode, r.from, r.days[today]], ["yes", `${year}-01-01`, 1004]);
  leetcodeUp = false;
  check("LeetCode down", (await getMyRewind(year)).leetcode, "failed");

  const s = await getSquadRewind(squadId, year);
  check("squad: only what members see of each other", s?.members.map((m) => [m.you, m.solved, m.days[today]]).sort(), [[false, 1, 1], [true, 1, 1]]);
  check("squad: the duel", s?.duel && [s.duel.sent, s.duel.answered], [1, 1]);

  as(mate);
  check("a mate never sees my private practice", (await getMyRewind(year)).squad?.friends[0]?.together, 1);

  as(stranger);
  check("a stranger gets null, even for a public squad", await getSquadRewind(squadId, year), null);
  check("same as a squad that doesn't exist", await getSquadRewind("00000000-0000-4000-8000-00000000dead", year), null);
  check("or a broken id", await getSquadRewind("nope", year), null);
  r = await getMyRewind(year);
  check("someone with nothing", [r.present, r.squad, r.remark], [0, null, "A new notebook. The first page is blank and ready."]);

  // The public year of a name someone types in: seen by them, kept nowhere, never shared.
  const token = (await stranger.client.auth.getSession()).data.session.access_token;
  const look = async (username, bearer = token) => {
    const res = await lookUp(new Request("http://localhost/api/rewind/look", { method: "POST", headers: bearer ? { Authorization: `Bearer ${bearer}` } : {}, body: JSON.stringify({ username }) }));
    return { status: res.status, ...(await res.json()) };
  };
  const theirs = async () => ({
    profile: await must(db.from("profiles").select("*").eq("id", stranger.id).single()),
    rows: await Promise.all(
      ["problem_events", "feed_events", "user_problem_status", "external_solves", "site_solves", "analytics_events", "leetcode_verifications", "sync_rate_limits"].map(async (table) => {
        const { count, error } = await db.from(table).select("*", { count: "exact", head: true }).eq("user_id", stranger.id);
        if (error) throw new Error(`${table}: ${error.message}`);
        return [table, count];
      })
    ),
  });
  const before = await theirs();
  leetcodeUp = true;
  const found = await look(` https://leetcode.com/u/${tag}Public/ `);
  check("a typed name shows its public year", [found.status, found.data?.name, found.data?.present, found.data?.submissions, !!found.title?.title], [200, `${tag}public`, 3, 12, true]);
  check("marked as not proven, with nothing to share it by", [found.data?.leetcode, Object.keys(found).sort()], ["unproven", ["data", "status", "title"]]);
  check("nothing of it is written down", await theirs(), before);
  as(stranger);
  check("and the notebook is still empty", [(await getMyRewind(year)).present, (await getMyRewind(year)).leetcode], [0, "none"]);
  const times = asked.length;
  check("not a name", [(await look("two words")).status, (await look("../etc")).status, (await look(null)).status, (await look("a".repeat(51))).status, asked.length], [400, 400, 400, 400, times]);
  check("no such account, a hidden year", [await look(`${tag}nobody`), await look(`${tag}hidden`)].map((r) => [r.status, r.error?.split(" ").slice(0, 3).join(" ")]), [[404, "No LeetCode account"], [404, "LeetCode shows no"]]);
  await must(db.from("profiles").update({ leetcode_username: `${tag}proven`, leetcode_verified_at: at }).eq("id", mate.id));
  check("someone else proved it", [(await look(`${tag}Proven`)).status, asked.includes(`${tag}proven`)], [409, false]);
  leetcodeUp = false;
  check("LeetCode down", (await look(`${tag}other`)).status, 503);
  // Bad names cost nothing: found, nobody, hidden, proven, other.
  check("each look is counted, without the name", await must(db.from("year_looks").select("*").eq("user_id", stranger.id)), [{ user_id: stranger.id, day: new Date().toISOString().slice(0, 10), looks: 5 }]);
  await must(db.from("year_looks").update({ looks: 15 }).eq("user_id", stranger.id));
  const until = asked.length;
  check("fifteen a day", [(await look(`${tag}public`)).status, asked.length], [429, until]);
  check("and a limit for the whole site", await must(db.rpc("take_year_look", { p_user: mate.id, p_person: 15, p_site: 1 })), "site");
  check("only the server counts", [!!(await stranger.client.rpc("take_year_look", { p_user: stranger.id, p_person: 99, p_site: 99 })).error, !!(await stranger.client.from("year_looks").select("*")).error], [true, true]);

  globalThis.__testSupabase = createClient(url, anonKey, { auth: { persistSession: false } });
  check("signed out, no name is looked up", (await look(`${tag}public`, null)).status, 401);
  check("signed out", [await getMyRewind(year), await getSquadRewind(squadId, year)], [null, null]);
} catch (e) {
  console.error("probe error:", e.message);
  fail++;
} finally {
  globalThis.__testSupabase = undefined;
  if (squadId) await db.from("squads").delete().eq("id", squadId);
  for (const id of users) {
    await db.from("problem_events").delete().eq("user_id", id);
    await db.from("year_looks").delete().eq("user_id", id);
    await db.from("profiles").delete().eq("id", id);
    try { await db.auth.admin.deleteUser(id); } catch { /* already gone */ }
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
