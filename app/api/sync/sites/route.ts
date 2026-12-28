import { NextResponse } from "next/server";
import { redactForLog } from "@/lib/security/log";
import { CONNECT_SITES, siteInfo } from "@/lib/siteAccounts";
import { ACCOUNT, syncAccount, type SiteAccount } from "@/lib/siteAccounts.server";
import { getServiceClient, isAuthorizedCron } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const PAGE = 10;
/** No new account is started after this long, so a slow one can still finish. */
const START_BY_MS = 15_000;
/** A counted site is asked once a day at most: its numbers are only for the profile. */
const ONCE_A_DAY_MS = 20 * 3_600_000;

/**
 * POST /api/sync/sites?offset=0
 *
 * Reads connected accounts, one after the other because the sites limit how
 * often they may be asked. `next` is where to go on from,
 * or null when everyone is done. Names stay out of the answer: the workflow's
 * log is public.
 */
export async function POST(request: Request) {
  if (!isAuthorizedCron(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = getServiceClient();
  if (!db) return NextResponse.json({ error: "Server misconfigured" }, { status: 500 });

  const offset = Math.max(0, Number(new URL(request.url).searchParams.get("offset")) || 0);
  const { data, error } = await db
    .from("site_accounts")
    .select(ACCOUNT)
    .in("site", Object.keys(CONNECT_SITES))
    .order("connected_at")
    .order("user_id")
    .range(offset, offset + PAGE - 1);
  if (error) return NextResponse.json({ error: "Couldn't read the accounts" }, { status: 500 });

  const began = Date.now();
  const failed: Record<string, number> = {};
  let done = 0;
  for (const account of data as SiteAccount[]) {
    if (done > 0 && Date.now() - began > START_BY_MS) break;
    if (siteInfo(account.site).counted && account.synced_at && Date.now() - Date.parse(account.synced_at) < ONCE_A_DAY_MS) {
      done++;
      continue;
    }
    try {
      const result = await syncAccount(db, account);
      // A deleted or renamed account is its owner's to fix, not a fault of the run.
      if (result.status === "unreachable" || (result.status === "ok" && !result.data.read)) failed[account.site] = (failed[account.site] ?? 0) + 1;
    } catch (e) {
      console.error("[sync/sites] failed:", redactForLog({ site: account.site, message: e instanceof Error ? e.message : String(e) }));
      failed[account.site] = (failed[account.site] ?? 0) + 1;
    }
    done++;
  }
  const more = done < data.length || data.length === PAGE;
  return NextResponse.json({ read: done, failed, next: more ? offset + done : null });
}
