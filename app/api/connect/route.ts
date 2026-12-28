import { NextResponse } from "next/server";
import { readJsonBounded, maxBodyBytesFor } from "@/lib/security/body";
import { redactForLog } from "@/lib/security/log";
import { rateLimit, rateLimitKey } from "@/lib/security/rateLimit";
import { CONNECT_SITES, hasCode, isConnectSite, readHandle } from "@/lib/siteAccounts";
import { ACCOUNT, oneTimeCodes, readProfile, syncAccount, type SiteAccount } from "@/lib/siteAccounts.server";
import { getServiceClient, requireUser } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";
// A first read can hold ten thousand answers.
export const maxDuration = 60;

const LIMITS = {
  look: { limit: 20, windowMs: 5 * 60_000 },
  start: { limit: 10, windowMs: 10 * 60_000 },
  check: { limit: 1, windowMs: 5_000 },
  sync: { limit: 1, windowMs: 60_000 },
};
type Action = keyof typeof LIMITS;

const refuse = (status: number, error: string, more = {}) => NextResponse.json({ error, ...more }, { status });

/**
 * POST /api/connect {action, site, handle?}
 *
 *   look   says whether the account exists, while they type
 *   start  finds the account and gives a one-time code to put in its profile
 *   check  looks for that code, and makes the account yours
 *   sync   reads what a connected account has solved
 */
export async function POST(request: Request) {
  const auth = await requireUser(request, "/api/connect");
  if (auth.response) return auth.response;
  const userId = auth.user.id;
  const db = getServiceClient();
  if (!db) return refuse(500, "Server misconfigured.");

  const parsed = await readJsonBounded<Record<string, unknown>>(request, maxBodyBytesFor("/api/connect"));
  if (!parsed.ok) return refuse(413, "Request body too large.");
  const { action, site, handle: typed } = parsed.value ?? {};
  if (typeof action !== "string" || !Object.hasOwn(LIMITS, action)) return refuse(400, "Unknown action.");
  if (!isConnectSite(site)) return refuse(400, "That site can't be connected.");

  const limit = rateLimit({ key: rateLimitKey("write", { userId: `connect-${action}-${site}:${userId}` }), ...LIMITS[action as Action] });
  if (!limit.ok) return refuse(429, `Too fast. Try again in ${limit.retryAfterSec} seconds.`, { retry_after: limit.retryAfterSec });

  const { name, box } = CONNECT_SITES[site];
  const away = () => refuse(503, `${name} isn't answering right now. Try again in a few minutes.`);

  try {
    if (action === "sync") {
      const { data: account, error } = await db
        .from("site_accounts")
        .select(ACCOUNT)
        .eq("user_id", userId)
        .eq("site", site)
        .maybeSingle<SiteAccount>();
      if (error) throw new Error(error.message);
      if (!account) return refuse(404, `Connect ${name} first.`);
      const done = await syncAccount(db, account);
      if (done.status === "not_found") return refuse(404, `${name} has no account called ${account.handle} any more. Disconnect it, then connect the new name.`);
      if (done.status === "unreachable" || !done.data.read) return away();
      return NextResponse.json({ status: "synced", added: done.data.added });
    }

    const handle = readHandle(site, typed);
    if (!handle) return refuse(400, `That doesn't look like a ${name} username.`);
    const found = await readProfile(site, handle);
    if (found.status === "not_found") return refuse(404, `${name} has no public account called ${handle}. Check the spelling${site === "interviewbit" ? ", and that your profile there is public" : ""}.`);
    if (found.status === "unreachable") return away();
    const profile = found.data;
    if (action === "look") return NextResponse.json({ status: "found", handle: profile.handle });
    const codes = oneTimeCodes(userId, site, profile.handle);
    if (action === "start") return NextResponse.json({ status: "code", handle: profile.handle, code: codes[0] });

    if (!codes.some((code) => hasCode(profile.texts, code))) {
      return NextResponse.json({
        status: "not_yet",
        error: `The code isn't in ${profile.handle}'s "${box}" box yet. Did you save it on ${name}? It can take a minute to show.`,
      });
    }
    const { data: released, error } = await db.rpc("claim_site_account", {
      p_user_id: userId,
      p_site: site,
      p_handle: profile.handle,
      p_rating: profile.rating,
      p_max_rating: profile.maxRating,
    });
    if (error) throw new Error(error.message);
    return NextResponse.json({ status: "connected", handle: profile.handle, released_other: released > 0 });
  } catch (e) {
    console.error("[connect] failed:", redactForLog({ action, site, message: e instanceof Error ? e.message : String(e) }));
    return refuse(500, "Something went wrong on our side. Try again.");
  }
}
