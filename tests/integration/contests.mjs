/**
 * POST /api/sync/contests against a real database, with the two sites stubbed.
 *
 * LOCAL DATABASE ONLY: the sync deletes upcoming rows it doesn't list, so this
 * refuses any other address. It empties the upcoming rows of `contests` and
 * sends reminders for what it writes.
 *
 * Run: SUPABASE_URL=http://127.0.0.1:54321 SUPABASE_SERVICE_ROLE_KEY=... npm run test:integration:contests
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const url = process.env.SUPABASE_URL ?? "";
if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(url)) throw new Error("set SUPABASE_URL to the local stack");
process.env.NEXT_PUBLIC_SUPABASE_URL = url;
process.env.CRON_SECRET = "local-test";

const { getServiceClient } = await import("../../lib/supabase/service.ts");
const { POST } = await import("../../app/api/sync/contests/route.ts");
const db = getServiceClient();

const page = readFileSync("tests/fixtures/atcoder-contests.html", "utf8")
  // Keep the saved rounds in the future, whenever this runs.
  .replace(/\d{4}-\d\d-\d\d (?=\d\d:\d\d:\d\d\+0900)/g, `${new Date(Date.now() + 5 * 86_400_000).toISOString().slice(0, 10)} `);
const soon = Math.floor(Date.now() / 1000) + 3 * 86_400;
let codeforcesUp = true;
const realFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const to = String(input instanceof Request ? input.url : input);
  if (to.startsWith("https://codeforces.com/")) {
    if (!codeforcesUp) return new Response("down", { status: 503 });
    return Response.json({ status: "OK", result: [1, 2].map((d) => ({ id: d, name: `Codeforces Round 1 (Div. ${d})`, phase: "BEFORE", startTimeSeconds: soon, durationSeconds: 7200 })) });
  }
  if (to.startsWith("https://atcoder.jp/")) return new Response(page);
  return realFetch(input, init);
};

const run = async (token = "local-test") => {
  const res = await POST(new Request("http://x/api/sync/contests", { method: "POST", headers: { Authorization: `Bearer ${token}` } }));
  return { status: res.status, body: await res.json() };
};
const upcoming = async (platform) =>
  (await db.from("contests").select("title,starts_at,duration_min").eq("platform", platform).gt("starts_at", new Date().toISOString())).data;

assert.equal((await run("wrong")).status, 401);
await db.from("contests").delete().gt("starts_at", new Date().toISOString());

const first = await run();
assert.equal(first.status, 200, JSON.stringify(first.body));
assert.deepEqual(first.body.failed, []);
assert.deepEqual((await upcoming("codeforces")).map((c) => c.title), ["Codeforces Round 1 (Div. 1) and (Div. 2)"]);
assert.ok((await upcoming("leetcode")).length >= 4);
assert.ok((await upcoming("atcoder")).length >= 1);

codeforcesUp = false;
const second = await run();
assert.deepEqual(second.body.failed.map((f) => f.site), ["codeforces"]);
assert.equal(second.body.contestsInTable, first.body.contestsInTable, "a second run adds no rows");
assert.equal((await upcoming("codeforces")).length, 1, "a failed fetch deletes nothing");

console.log("contests sync: ok");
