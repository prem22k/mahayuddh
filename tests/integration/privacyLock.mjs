/**
 * What people keep to themselves — LOCAL DATABASE ONLY, with migration
 * 20261231000003_privacy_lock.sql applied. Makes throwaway people and removes them.
 *
 * Each part asks twice: a stranger, an outsider and a former squad mate are
 * refused, and the app's own data functions (see _libLoader.mjs) still work.
 *
 * Run: npm run test:integration:privacy-lock
 */
import { createClient } from "@supabase/supabase-js";
import { NextRequest } from "next/server.js";
import { readFileSync } from "node:fs";

for (const line of readFileSync(".env.local", "utf8").split("\n")) {
  const at = line.indexOf("=");
  if (at > 0 && !line.trim().startsWith("#")) process.env[line.slice(0, at).trim()] = line.slice(at + 1).trim().replace(/^["']|["']$/g, "");
}
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(url)) throw new Error("local database only");
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const quiet = { auth: { persistSession: false, autoRefreshToken: false } };
const db = createClient(url, process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY, quiet);

const { getActiveSquadId, getActiveSquadMembers, getMySquads, getSquadDetail, leaveSquad } = await import("@/lib/data/squads");
const { createCustomList, deleteCustomList, getAllLists, getAllProblems, getListWithProblems, getSquadLists, shareList, stopSharingList } = await import("@/lib/data/sheets");
const { getDiscussions, getRankedFeed, getRecentFeed, getSquadWeekFeedRows, logFeedEvent } = await import("@/lib/data/feed");
const { createStuckRequest, getMyStuckRequests, getOpenStuckRequests, getStuckRequestsForPattern } = await import("@/lib/data/stuck");
const { createSuggestion, getSuggestionById, getSuggestions } = await import("@/lib/data/suggestions");
const { getSharedResources } = await import("@/lib/data/vault");
const { getMyRewind } = await import("@/lib/data/rewind.server");
const { getProfileView } = await import("@/lib/data/profileRecord.server");
const { OWN_PROFILE_COLUMNS, PUBLIC_PROFILE_COLUMNS } = await import("@/lib/data/profileColumns");
const { GET: health } = await import("../../app/api/health/route.ts");
const { POST: importTokenRoute } = await import("../../app/api/sync/import-token/route.ts");
const { POST: solvedSlugs } = await import("../../app/api/sync/solved-slugs/route.ts");
const { importToken } = await import("../../lib/importToken.ts");

const tag = `lock${Date.now().toString(36)}`;
const people = [];
const squads = [];
let pass = 0, fail = 0;
const ok = (label, cond, detail = "") => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${label}${cond || !detail ? "" : `\n        ${detail}`}`);
  cond ? pass++ : fail++;
};
const must = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
const refused = (label, { data, error }) => ok(label, error?.code === "42501", `${error?.code ?? "read"} ${JSON.stringify(data)}`);
const nothing = (label, { data, error }) => ok(label, !error && (data ?? []).length === 0, `${error?.message ?? JSON.stringify(data)}`);

async function person(name, profile = {}) {
  const email = `${tag}-${name}@example.invalid`;
  const { user } = must(await db.auth.admin.createUser({ email, password: "probe-pw-123", email_confirm: true }));
  people.push(user.id);
  must(await db.from("profiles").insert({ id: user.id, username: `${tag}${name}`, ...profile }));
  const cli = createClient(url, key, quiet);
  const { session } = must(await cli.auth.signInWithPassword({ email, password: "probe-pw-123" }));
  return { id: user.id, name: `${tag}${name}`, email, cli, token: session.access_token };
}
/** Run the app's data layer as this person. */
async function as(who, fn) {
  globalThis.__testSupabase = who.cli;
  try { return await fn(); } finally { globalThis.__testSupabase = undefined; }
}

try {
  const [stranger, asha, ben, former] = [await person("stranger"), await person("asha"), await person("ben"), await person("former")];
  const lcName = `${tag}lc`;
  must(await db.from("profiles").update({ leetcode_username: lcName, contest_global_rank: 4242 }).eq("id", asha.id));
  must(await db.from("profiles").update({ leetcode_verified_at: new Date().toISOString() }).eq("id", asha.id));
  const squad = must(await db.from("squads").insert({ name: `${tag} squad`, invite_code: tag.slice(-8).toUpperCase(), created_by: ben.id }).select("id").single()).id;
  squads.push(squad);
  must(await db.from("squad_members").insert([{ squad_id: squad, user_id: ben.id, role: "admin" }, { squad_id: squad, user_id: asha.id, role: "member" }, { squad_id: squad, user_id: former.id, role: "member" }]));
  must(await db.from("profiles").update({ active_squad_id: squad }).in("id", [asha.id, ben.id, former.id]));
  const outsiders = [["a stranger", stranger], ["a former squad mate", former]];

  // ── Your own profile ──────────────────────────────────────────────────────
  const mine = await asha.cli.rpc("my_profile").select(OWN_PROFILE_COLUMNS).maybeSingle();
  ok("your own profile has your LeetCode name and squad", mine.data?.leetcode_username === lcName && mine.data?.active_squad_id === squad, JSON.stringify(mine));
  ok("and every column the app asks for", OWN_PROFILE_COLUMNS.split(",").every((c) => c in (mine.data ?? {})));
  ok("your year reads it too", (await as(asha, () => getMyRewind(new Date().getFullYear())))?.name === asha.name);
  const probe = await (await health()).json();
  ok("the health check says the columns match", probe.db === "up" && probe.schema === "ok", JSON.stringify(probe));

  // ── Challenges, before anyone leaves ──────────────────────────────────────
  const sent = await as(ben, () => createSuggestion({ fromUser: ben.id, toUser: asha.id, problemSlug: "two-sum", problemTitle: "Two Sum", difficulty: "Easy" }));
  ok("a challenge can be sent", sent.ok && sent.suggestion.to_profile?.username === asha.name, JSON.stringify(sent));
  ok("and is in the other person's list", (await as(asha, () => getSuggestions())).some((s) => s.id === sent.suggestion?.id && s.from_profile?.username === ben.name));
  const byLink = await as(stranger, () => getSuggestionById(sent.suggestion?.id));
  ok("its link shows who sent it, without LeetCode names", byLink?.from_profile?.username === ben.name && !JSON.stringify(byLink).includes("leetcode"), JSON.stringify(byLink));

  // ── The squad's own pages ─────────────────────────────────────────────────
  ok("a post is saved", await as(asha, () => logFeedEvent({ eventType: "solve", squadId: squad, problemSlug: "two-sum", problemTitle: "Two Sum" })));
  must(await db.from("discussions").insert({ author_id: asha.id, problem_slug: "two-sum", pattern_tags: ["Arrays"], body_md: `${tag} for everyone`, squad_id: squad, visibility: "global" }));
  await as(ben, async () => {
    ok("the squad page lists its members", (await getSquadDetail(squad)).members.map((m) => m.profile?.username).includes(asha.name));
    ok("your active squad and its members", (await getActiveSquadId()) === squad && (await getActiveSquadMembers()).some((m) => m.id === asha.id));
    ok("your squads", (await getMySquads(ben.id, squad)).squads.length === 1);
    ok("the squad's feed", (await getRecentFeed({ squadId: squad })).some((e) => e.user_id === asha.id && e.squad_id === squad));
    ok("this week's counts", (await getSquadWeekFeedRows(squad, "2020-01-06")).length === 1);
    ok("the squad's discussions", (await getDiscussions({ scope: "squad", squadId: squad })).map((d) => d.author?.username).join() === asha.name);
  });

  // ── Former squad mate ─────────────────────────────────────────────────────
  await as(former, () => leaveSquad(squad, former.id));
  ok("leaving clears your own active squad", (await as(former, () => getActiveSquadId())) === null);

  for (const [who, { cli }] of outsiders) {
    refused(`${who} cannot read a LeetCode name`, await cli.from("profiles").select("leetcode_username").eq("id", asha.id));
    refused(`${who} cannot find a person by LeetCode name`, await cli.from("profiles").select("id").eq("leetcode_username", lcName));
    refused(`${who} cannot read someone's active squad`, await cli.from("profiles").select("active_squad_id").eq("id", asha.id));
    refused(`${who} cannot list who shares a squad`, await cli.from("profiles").select("id").eq("active_squad_id", squad));
    refused(`${who} cannot find posts by squad`, await cli.from("feed_events").select("id").eq("squad_id", squad));
    refused(`${who} cannot read the squad on a discussion`, await cli.from("discussions").select("squad_id").eq("author_id", asha.id));
    nothing(`${who} gets no posts from the squad's function`, await cli.rpc("squad_feed_since", { p_squad: squad, p_from: "2020-01-01" }));
    nothing(`${who} gets no discussions from it either`, await cli.rpc("squad_discussions", { p_squad: squad }));
    nothing(`${who} cannot see its members`, await cli.from("squad_members").select("user_id").eq("squad_id", squad));
  }
  for (const col of OWN_PROFILE_COLUMNS.split(",").filter((c) => !PUBLIC_PROFILE_COLUMNS.split(",").includes(c))) {
    refused(`${col} is not readable on the profiles table`, await ben.cli.from("profiles").select(col).limit(1));
  }
  const open = await stranger.cli.from("profiles").select(PUBLIC_PROFILE_COLUMNS).eq("id", asha.id).single();
  ok("a stranger still reads a name and picture", open.data?.username === asha.name, open.error?.message);
  await as(stranger, async () => {
    const post = (await getRankedFeed("global", { limit: 100 })).find((e) => e.user_id === asha.id);
    ok("a post for everyone is in Global without its squad", !!post && post.squad_id === null && post.actor?.username === asha.name, JSON.stringify(post));
    ok("so is a discussion for everyone", (await getDiscussions({ scope: "global", limit: 100 })).some((d) => d.author_id === asha.id));
    ok("the vault opens", Array.isArray(await getSharedResources()));
  });

  // ── The LeetCode name, unless you show it ─────────────────────────────────
  const picture = `https://assets.leetcode.com/users/${lcName}/avatar_1.png`;
  const plain = "https://assets.leetcode.com/users/avatars/avatar_1.png";
  const pictureNow = async () => must(await stranger.cli.from("profiles").select("avatar_url").eq("id", asha.id).single()).avatar_url;
  must(await db.from("profiles").update({ avatar_url: plain }).eq("id", asha.id));
  must(await db.from("profiles").update({ avatar_url: picture }).eq("id", asha.id));
  ok("a picture whose address carries the name is not used", (await pictureNow()) === plain, await pictureNow());
  const seen = () => as(stranger, () => getProfileView(stranger.cli, asha.id, false));
  ok("a profile page keeps the name back", !JSON.stringify(await seen()).includes(lcName));
  must(await asha.cli.from("profiles").update({ hidden_parts: [] }).eq("id", asha.id));
  ok("and shows it when its owner turned it on", JSON.stringify((await seen())?.record.sites).includes(lcName));
  must(await db.from("profiles").update({ avatar_url: picture }).eq("id", asha.id));
  ok("then that picture is fine too", (await pictureNow()) === picture);
  must(await asha.cli.from("profiles").update({ hidden_parts: ["sites"] }).eq("id", asha.id));
  ok("hiding the name again takes it back", !(await pictureNow())?.includes(lcName));

  // ── Question lists ────────────────────────────────────────────────────────
  const made = await as(asha, () => createCustomList(asha.id, `${tag} my weak topics`, "", [{ key: "two-sum", title: "Two Sum", level: "Easy", site: "leetcode", url: "https://leetcode.com/problems/two-sum/", topics: ["Arrays"] }]));
  ok("a list is made", made.success && /-[0-9a-f]{16}$/.test(made.slug), JSON.stringify(made));
  const long = await as(asha, () => createCustomList(asha.id, "w".repeat(100), "", []));
  ok("a very long name still fits", long.success && long.slug.length === 80, JSON.stringify(long));
  const listId = must(await db.from("custom_lists").select("id").eq("slug", made.slug).single()).id;
  ok("its owner sees it", (await as(asha, () => getAllLists())).some((l) => l.id === listId && l.created_by === asha.id));
  for (const [who, p] of [...outsiders, ["a squad mate", ben]]) {
    ok(`${who} doesn't see it`, !(await as(p, () => getAllLists())).some((l) => l.id === listId));
    nothing(`${who} cannot read its questions`, await p.cli.from("list_problems").select("title").eq("list_id", listId));
  }
  const linked = await as(stranger, () => getListWithProblems(made.slug));
  ok("the link opens it, without saying whose it is", linked.list?.id === listId && linked.problems.length === 1 && linked.list.created_by === null, JSON.stringify(linked));
  ok("a wrong link opens nothing", (await as(stranger, () => getListWithProblems(`${tag}-%`))).list === null);
  await as(asha, () => shareList(listId, squad));
  const [shared] = await as(ben, () => getSquadLists());
  ok("a squad mate finds a list shared with the squad", shared?.id === listId && shared.by === asha.name && shared.squads[0].name === `${tag} squad`, JSON.stringify(shared));
  const alerts = async () => must(await db.from("notifications").select("user_id,title,deep_link").eq("kind", "list").eq("actor_id", asha.id));
  ok("the squad mate gets one alert that opens it, and nobody else does", (await alerts()).length === 1 && (await alerts())[0].user_id === ben.id && (await alerts())[0].deep_link.startsWith(`/sheets/${made.slug}?`), JSON.stringify(await alerts()));
  ok("and opens it, told who shared it", (await as(ben, () => getListWithProblems(made.slug))).list?.squads?.[0]?.by === asha.name);
  ok("but cannot delete it", (await as(ben, () => deleteCustomList(listId))) === false);
  for (const [who, p] of outsiders) {
    ok(`${who} doesn't find it`, (await as(p, () => getSquadLists())).length === 0);
    ok(`${who} with the link isn't told the squad`, !(await as(p, () => getListWithProblems(made.slug))).list?.squads?.length);
  }
  await as(asha, () => stopSharingList(listId, squad));
  ok("then the alert no longer opens it", (await alerts())[0].deep_link === null);
  ok("sharing can be stopped", (await as(ben, () => getSquadLists())).length === 0);
  const other = must(await db.from("squads").insert({ name: `${tag} other`, invite_code: `${tag.slice(-7)}Z`.toUpperCase(), created_by: ben.id }).select("id").single()).id;
  squads.push(other);
  ok("a squad you're not in cannot get it", await as(asha, () => shareList(listId, other)).then(() => false, (e) => /not in that squad/.test(e.message)));
  ok("a stranger cannot delete it", (await as(stranger, () => deleteCustomList(listId))) === false);
  ok("its owner can", await as(asha, () => deleteCustomList(listId)));
  ok("ready-made lists open for everyone", (await as(stranger, () => getListWithProblems("blind-75"))).problems.length >= 75 && (await as(stranger, () => getAllProblems())).length > 100);

  // ── Asking for help ───────────────────────────────────────────────────────
  const anon = await asha.cli.from("stuck_requests").insert({ user_id: asha.id, problem_slug: "two-sum", level: "nudge", visibility: "anon" });
  ok("a request without a name is refused", anon.error?.code === "23514", anon.error?.message);
  const ask = await as(asha, () => createStuckRequest({ problemSlug: "two-sum", level: "nudge", squadId: squad }));
  ok("asking your squad works and shows in its feed", ask.ok && ask.inFeed, JSON.stringify(ask));
  const askAll = await as(asha, () => createStuckRequest({ problemSlug: "two-sum", level: "nudge", visibility: "public" }));
  ok("asking everyone works", askAll.ok, JSON.stringify(askAll));
  ok("your squad mate sees both", (await as(ben, () => getOpenStuckRequests())).filter((r) => r.author?.username === asha.name).length === 2);
  const strangerSees = await as(stranger, () => getStuckRequestsForPattern(["two-sum"], 50));
  ok("a stranger sees the one for everyone only", strangerSees.filter((r) => r.user_id === asha.id).length === 1 && !JSON.stringify(strangerSees).includes("leetcode"));
  ok("you see your own", (await as(asha, () => getMyStuckRequests())).length === 2);

  // ── The 1-click import ────────────────────────────────────────────────────
  const get = (p, headers) => importTokenRoute(new NextRequest("http://localhost:3000/api/sync/import-token", { method: "POST", headers: { Authorization: `Bearer ${p.token}`, ...headers } }));
  const own = { "sec-fetch-site": "same-origin" };
  const importWith = async (headers, slugs = ["two-sum"]) => {
    await db.from("sync_rate_limits").delete().in("user_id", people);
    return solvedSlugs(new Request("http://localhost:3000/api/sync/solved-slugs", { method: "POST", headers: { Origin: "https://leetcode.com", "Content-Type": "application/json", ...headers }, body: JSON.stringify({ slugs }) }));
  };
  const old = async (label, res) => {
    const body = await res.json();
    ok(label, res.status === 401 && /take a new one/.test(body.error) && res.headers.get("access-control-allow-origin") === "https://leetcode.com", `${res.status} ${JSON.stringify(body)}`);
  };
  ok("LeetCode's pages cannot ask for a token", (await get(ben, { "sec-fetch-site": "cross-site", Origin: "https://leetcode.com" })).status === 403);
  ok("nor can one that only names its origin", (await get(ben, { Origin: "https://leetcode.com" })).status === 403);
  ok("nor a request that says nothing", (await get(ben, {})).status === 403);
  ok("nor someone signed out", (await get({ token: "x" }, own)).status === 401);
  const { token, minutes } = await (await get(ben, own)).json();
  ok("our own page gets one for 15 minutes", minutes === 15 && typeof token === "string" && !token.includes(ben.token));
  const done = await importWith({ "x-mahayuddh-token": token });
  ok("it imports solved questions from leetcode.com", done.status === 200 && (await done.json()).imported === 1);
  ok("for that person only", must(await db.from("user_problem_status").select("user_id").eq("problem_slug", "two-sum").in("user_id", people)).map((r) => r.user_id).join() === ben.id);
  ok("it is not a sign-in", !!(await db.auth.getUser(token)).error);
  await old("a session token is refused in its place", await importWith({ "x-mahayuddh-token": ben.token }));
  await old("and as a bearer token", await importWith({ Authorization: `Bearer ${ben.token}` }));
  const session = JSON.parse(Buffer.from(ben.token.split(".")[1], "base64url")).session_id;
  await old("one that ran out gets the plain message", await importWith({ "x-mahayuddh-token": importToken(ben.id, session, Date.now() - 16 * 60_000) }));
  await old("someone else's sign-in doesn't work for you", await importWith({ "x-mahayuddh-token": importToken(asha.id, session) }));
  must(await db.auth.admin.signOut(ben.token, "global"));
  await old("signing out everywhere ends it", await importWith({ "x-mahayuddh-token": token }));
  const last = await (await get(stranger, own)).json();
  must(await db.auth.admin.deleteUser(stranger.id));
  await old("so does deleting the account", await importWith({ "x-mahayuddh-token": last.token }));
} catch (e) {
  console.error("probe error:", e);
  fail++;
} finally {
  for (const id of squads) await db.from("squads").delete().eq("id", id);
  for (const id of people) {
    await db.from("custom_lists").delete().eq("created_by", id);
    await db.from("profiles").delete().eq("id", id);
    await db.auth.admin.deleteUser(id).catch(() => {});
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
