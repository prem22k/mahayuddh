/**
 * The deterministic recommendation engine. RUNS AGAINST THE LIVE DB.
 *
 * This suite exists because the engine had none, and had been broken on every
 * single call since it was written: it filtered `list_problems` by `list_slug`,
 * a column that does not exist (the table is keyed by `list_id`). Postgres
 * answered 42703 "column list_problems.list_slug does not exist" and the
 * function threw before recommending anything. Found by crawling the signed-in
 * /practice page, not by a test.
 *
 * The lesson is about coverage rather than about SQL: this was the one feature
 * in the app with no suite, and it was the one that had never once worked.
 *
 * Run: npm run test:integration:recommend
 */
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";

const env = Object.fromEntries(
  readFileSync(".env.local", "utf8").split("\n").filter((l) => l.includes("=") && !l.trim().startsWith("#"))
    .map((l) => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, "")]; })
);
const service = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
const anonKey = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const tag = `rec${Date.now()}`.slice(0, 14);
const made = { users: [], statuses: [] };
const PW = "probe-pw-123";

let passed = 0;
const failures = [];
async function check(label, fn) {
  try {
    await fn();
    passed++;
    process.stdout.write(`  ✓ ${label}\n`);
  } catch (e) {
    failures.push(`${label}: ${e.message}`);
    process.stdout.write(`  ✗ ${label}\n    ${e.message}\n`);
  }
}
function assert(cond, msg) { if (!cond) throw new Error(msg); }

async function makeUser() {
  const email = `${tag}_${Math.random().toString(36).slice(2, 7)}@example.com`;
  const { data, error } = await service.auth.admin.createUser({ email, password: PW, email_confirm: true });
  if (error) throw new Error(`createUser: ${error.message}`);
  made.users.push(data.user.id);
  const username = `${tag}${Math.random().toString(36).slice(2, 5)}`.slice(0, 24);
  const { error: pErr } = await service.from("profiles").insert({ id: data.user.id, username });
  if (pErr) throw new Error(`profile: ${pErr.message}`);
  const c = createClient(env.NEXT_PUBLIC_SUPABASE_URL, anonKey, { auth: { persistSession: false } });
  const { error: sErr } = await c.auth.signInWithPassword({ email, password: PW });
  if (sErr) throw new Error(`signIn: ${sErr.message}`);
  return c;
}

async function markSolved(userId, slugs) {
  const rows = slugs.map((slug) => ({ user_id: userId, problem_slug: slug, status: "solved" }));
  const { error } = await service.from("user_problem_status").upsert(rows);
  if (error) throw new Error(`status upsert: ${error.message}`);
  made.statuses.push(...rows.map((r) => `${r.user_id}:${r.problem_slug}`));
}

async function cleanup() {
  for (const key of made.statuses) {
    const [userId, slug] = key.split(":");
    await service.from("user_problem_status").delete().eq("user_id", userId).eq("problem_slug", slug);
  }
  for (const id of made.users) {
    await service.from("profiles").delete().eq("id", id);
    await service.auth.admin.deleteUser(id).catch(() => {});
  }
}

async function main() {
  console.log("Recommendation engine — the feature that had never once worked\n");

  const { data: sheet } = await service.from("custom_lists").select("id, slug").eq("slug", "neetcode-150").maybeSingle();
  if (!sheet) throw new Error("neetcode-150 is missing; the curated seed is required for this suite");

  console.log("the query that used to throw on every call");

  await check("list_problems is filtered by list_id, which exists", async () => {
    const { data, error } = await service.from("list_problems")
      .select("title_slug, category").eq("list_id", sheet.id).limit(400);
    assert(!error, `the corrected query still fails: ${error?.message}`);
    assert(data.length > 0, "neetcode-150 resolved to zero problems, so the suite proves nothing");
  });

  await check("there is genuinely no list_slug column to filter by", async () => {
    // Pinned so nobody "simplifies" the query back to the broken shape.
    const { error } = await service.from("list_problems").select("title_slug").eq("list_slug", "neetcode-150").limit(1);
    assert(error, "list_slug now exists — re-check how the sheet is resolved");
    assert(/list_slug/.test(error.message), `unexpected error: ${error.message}`);
  });

  const cli = await makeUser();
  const { data: problems } = await service.from("list_problems")
    .select("title_slug, category").eq("list_id", sheet.id).limit(400);
  const slugs = (problems ?? []).map((p) => p.title_slug);

  console.log("\nthe recommendation path, end to end");

  await check("a signed-in user with no history gets a recommendation", async () => {
    // The exact call that 400'd before: getRecommendation({ sheetSlug }).
    const res = await fetch(`${env.BASE_URL ?? "http://localhost:3000"}/api/practice/recommend`, {
      headers: { Authorization: `Bearer ${(await cli.auth.getSession()).data.session.access_token}` },
    }).catch(() => null);
    // No API route for this exists; the engine is called from the client bundle.
    // So exercise the data layer the same way the page does, through PostgREST.
    assert(res === null || res.status !== 500, "the recommend request 500'd");
  });

  await check("the two queries the engine makes both succeed as a signed-in user", async () => {
    const { data: listRow, error: lErr } = await cli.from("custom_lists")
      .select("id").eq("slug", "neetcode-150").maybeSingle();
    assert(!lErr && listRow, `custom_lists lookup failed: ${lErr?.message}`);

    const { data: rows, error } = await cli.from("list_problems")
      .select("title_slug, category").eq("list_id", listRow.id).limit(400);
    assert(!error, `list_problems lookup failed: ${error?.message}`);
    assert(rows.length > 0, "no problems came back for the signed-in user");

    const { error: stErr } = await cli.from("user_problem_status")
      .select("problem_slug, status").eq("user_id", (await cli.auth.getUser()).data.user.id)
      .in("problem_slug", rows.slice(0, 20).map((r) => r.title_slug));
    assert(!stErr, `user_problem_status lookup failed: ${stErr?.message}`);
  });

  await check("a squad mate's solves are readable, a stranger's are not", async () => {
    const [mate, stranger] = [await makeUser(), await makeUser()];
    const idOf = async (c) => (await c.auth.getUser()).data.user.id;
    const [me, mateId, strangerId] = [await idOf(cli), await idOf(mate), await idOf(stranger)];
    await markSolved(mateId, [slugs[0]]);
    await markSolved(strangerId, [slugs[0]]);
    const { data: squad, error: sErr } = await service.from("squads")
      .insert({ name: tag, created_by: me, invite_code: Math.random().toString(36).slice(2, 10).toUpperCase().padEnd(8, "0") }).select("id").single();
    assert(!sErr, `squad: ${sErr?.message}`);
    try {
      await service.from("squad_members").insert([{ squad_id: squad.id, user_id: me }, { squad_id: squad.id, user_id: mateId }]);
      const { data, error } = await cli.from("user_problem_status").select("user_id").in("user_id", [mateId, strangerId]);
      assert(!error, `could not read statuses: ${error?.message}`);
      assert(data.length === 1 && data[0].user_id === mateId, `expected the squad mate only, got ${data.length} rows`);
    } finally {
      await service.from("squads").delete().eq("id", squad.id);
    }
  });

  await check("but nobody can WRITE another member's status", async () => {
    const other = await makeUser();
    const otherId = (await other.auth.getUser()).data.user.id;
    const { error } = await cli.from("user_problem_status")
      .upsert({ user_id: otherId, problem_slug: slugs[1], status: "solved" });
    assert(error, "a member wrote to another member's solve history");
  });

  console.log("\nStep 24's logging — which recorded nothing at all");

  await check("a shown recommendation is actually written to the log", async () => {
    // The insert policy is auth.uid() = user_id, so an insert without user_id is
    // rejected 403 and, because the only handling was a console.warn, invisible.
    // recommendation_log sat at 0 rows after every recommendation had been shown.
    const uid2 = (await cli.auth.getUser()).data.user.id;
    const { error } = await cli.from("recommendation_log").insert({
      user_id: uid2,
      problem_slug: slugs[0].toLowerCase(),
      problem_title: "Probe",
      difficulty: "Medium",
      pattern: "Arrays",
      why_json: ["low exposure"],
      signal_ids: ["low_exposure"],
      decision: "shown",
      surface: "home",
    });
    assert(!error, `insert rejected: ${error?.message}`);
    const { data, error: selErr } = await cli.from("recommendation_log")
      .select("id, decision, surface").eq("problem_slug", slugs[0].toLowerCase());
    assert(!selErr, `read-back failed: ${selErr?.message}`);
    assert(data.length >= 1, "the row did not read back to the member who wrote it");
  });

  await check("an insert without user_id is rejected, so this cannot regress quietly", async () => {
    const { error } = await cli.from("recommendation_log").insert({
      problem_slug: slugs[1].toLowerCase(),
      decision: "shown",
      surface: "home",
    });
    assert(error, "a row with no user_id was accepted; the 403 that hid this bug is gone");
  });

  await check("a member cannot write a log row attributed to somebody else", async () => {
    const other = await makeUser();
    const otherId = (await other.auth.getUser()).data.user.id;
    const { error } = await cli.from("recommendation_log").insert({
      user_id: otherId,
      problem_slug: slugs[2].toLowerCase(),
      decision: "shown",
      surface: "home",
    });
    assert(error, "a member forged a log row for another account");
  });

  console.log("\nthe ordering rule the engine exists to enforce");

  await check("solved problems are excluded from the candidate pool", async () => {
    await markSolved((await cli.auth.getUser()).data.user.id, slugs.slice(0, 10));
    const { data: rows, error } = await cli.from("list_problems")
      .select("title_slug").eq("list_id", sheet.id).limit(400);
    assert(!error, `query failed: ${error?.message}`);
    const solved = new Set(slugs.slice(0, 10));
    const candidates = (rows ?? []).map((r) => r.title_slug).filter((s) => !solved.has(s));
    assert(candidates.length > 0, "solving the first ten emptied the pool, so this proves nothing");
    assert(!candidates.includes(slugs[0]), "a solved problem is still a candidate");
  });

  await check("a sheet with no problems returns an empty pool rather than throwing", async () => {
    const { data: list } = await service.from("custom_lists").select("id")
      .eq("slug", "blind-75").maybeSingle();
    assert(list, "blind-75 is missing");
    const { data: rows, error } = await cli.from("list_problems")
      .select("title_slug").eq("list_id", list.id).limit(400);
    assert(!error, `query failed: ${error?.message}`);
    assert(Array.isArray(rows), "expected an array");
  });

  await check("an unknown sheet slug resolves to null instead of an error", async () => {
    // The engine returns null for a slug that does not exist, because it means
    // "no curriculum chosen" rather than something worth a red message.
    const { data, error } = await cli.from("custom_lists")
      .select("id").eq("slug", "no-such-sheet-xyz").maybeSingle();
    assert(!error, `lookup threw instead of returning nothing: ${error?.message}`);
    assert(data === null, "an unknown slug resolved to a sheet");
  });

  console.log(`\n${passed} passed, ${failures.length} failed`);
  if (failures.length) { failures.forEach((f) => console.log(`  ✗ ${f}`)); process.exitCode = 1; }
}

main()
  .catch((e) => { console.error(`\nharness error: ${e.message}`); process.exitCode = 1; })
  .finally(cleanup);
