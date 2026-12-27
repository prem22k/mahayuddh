import { NextResponse } from "next/server";
import { getServiceClient, isAuthorizedCron } from "@/lib/supabase/service";
import { syncContests } from "@/lib/contests.server";

export const dynamic = "force-dynamic";

/**
 * POST /api/sync/contests
 *
 * Step 23 / §36. Two jobs in one call, because they must happen in order:
 *
 *   1. Bring the `contests` table up to date (lib/contests.server.ts).
 *   2. Fire reminders for anything starting inside the next 24 hours.
 *
 * A site that fails is listed in `failed` and the workflow warns about it; the
 * other sites and the reminders still run.
 *
 * Reminders are idempotent by dedupe_key, so this route is safe to run as often
 * as the scheduler likes — running it twice in a minute sends nothing extra.
 */
export async function POST(request: Request) {
  if (!isAuthorizedCron(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getServiceClient();
  if (!supabase) return NextResponse.json({ error: "Server misconfigured" }, { status: 500 });

  const { ingested, failed } = await syncContests(supabase);

  const { data: reminded, error: remindErr } = await supabase.rpc("notify_contest_reminders", {
    p_within: "24:00:00",
  });
  if (remindErr) {
    return NextResponse.json(
      { error: `reminders failed: ${remindErr.message}`, ingested, failed },
      { status: 500 }
    );
  }

  const { count } = await supabase.from("contests").select("id", { count: "exact", head: true });

  return NextResponse.json({
    ok: failed.length === 0,
    ingested,
    failed,
    remindersSent: reminded ?? 0,
    contestsInTable: count ?? 0,
  });
}
