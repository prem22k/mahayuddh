import { NextResponse } from "next/server";
import { getServiceClient } from "@/lib/supabase/service";
import { readImportToken } from "@/lib/importToken";
import { normalizeSlugList } from "@/lib/slug";
import { readJsonBounded } from "@/lib/security/body";
import { siteUrl } from "@/lib/siteUrl";

// CORS: only allow 1-click sync from leetcode.com + own site, never "*".
// "*" would let any site POST a victim's token-bearing request surface.
function corsHeadersFor(request: Request) {
  const origin = request.headers.get("Origin") ?? "";
  const site = process.env.NEXT_PUBLIC_SITE_URL ? siteUrl() : "";
  const allowed = origin === "https://leetcode.com" || (site !== "" && origin === site);
  return {
    ...(allowed && { "Access-Control-Allow-Origin": origin }),
    Vary: "Origin",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, x-mahayuddh-token",
  };
}

export async function OPTIONS(request: Request) {
  return NextResponse.json({}, { headers: corsHeadersFor(request) });
}

const MAX_SLUGS = 2000;
const OLD_BOOKMARK =
  "This bookmark or script has run out. In Mahayuddh, open Settings, Practice, Import, then 1-click sync, and take a new one.";
const IMPORT_COOLDOWN_MS = 60_000;

export async function POST(request: Request) {
  const cors = corsHeadersFor(request);
  const supabase = getServiceClient();

  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured" },
      { status: 500, headers: cors }
    );
  }

  // Only the bookmark's own token: a session has no business on leetcode.com.
  const caller = readImportToken(request.headers.get("x-mahayuddh-token"));
  const open = caller ? await supabase.rpc("session_is_open", { p_user: caller.userId, p_session: caller.sessionId }) : null;
  if (open?.error) {
    return NextResponse.json({ error: "Couldn't check your bookmark. Try again." }, { status: 503, headers: cors });
  }
  if (!caller || !open?.data) {
    return NextResponse.json({ error: OLD_BOOKMARK }, { status: 401, headers: cors });
  }
  const { userId } = caller;

  // Shared throttle: same 60s cooldown as /api/sync/leetcode POST.
  const { data: limit } = await supabase
    .from("sync_rate_limits")
    .select("last_sync_at")
    .eq("user_id", userId)
    .maybeSingle();
  if (limit?.last_sync_at) {
    const elapsed = Date.now() - new Date(limit.last_sync_at).getTime();
    if (elapsed < IMPORT_COOLDOWN_MS) {
      const retryAfter = Math.ceil((IMPORT_COOLDOWN_MS - elapsed) / 1000);
      return NextResponse.json(
        { error: `Sync on cooldown. Retry in ${retryAfter}s.` },
        { status: 429, headers: { ...cors, "Retry-After": String(retryAfter) } }
      );
    }
  }

  try {
    // Bounded read. This is the largest legitimate payload in the app (2000
    // slugs x 80 chars) and it is also the only endpoint a third-party origin
    // may reach, so the ceiling is explicit rather than inherited.
    const parsed = await readJsonBounded<{ slugs?: unknown }>(request, MAX_SLUGS * 96);
    if (!parsed.ok) {
      return NextResponse.json(
        { error: "Request body too large." },
        { status: 413, headers: cors }
      );
    }
    const body = (parsed.value ?? {}) as { slugs?: unknown };
    const slugs: unknown[] = Array.isArray(body.slugs) ? body.slugs : [];

    if (slugs.length === 0) {
      return NextResponse.json(
        { error: "No problem slugs provided" },
        { status: 400, headers: cors }
      );
    }
    if (slugs.length > MAX_SLUGS) {
      return NextResponse.json(
        { error: `Too many slugs (max ${MAX_SLUGS})` },
        { status: 400, headers: cors }
      );
    }

    // Junk slugs ("__proto__", "../x", 10KB strings) rejected before DB touch.
    const uniqueSlugs = normalizeSlugList(slugs, MAX_SLUGS);
    if (uniqueSlugs.length === 0) {
      return NextResponse.json(
        { error: "No valid problem slugs provided" },
        { status: 400, headers: cors }
      );
    }

    // Self-attested import: only inserts brand-new rows. Manual "attempted"
    // flags are preserved by the DB trigger; only the verified LeetCode
    // session path may promote them via the RPC.
    // Honest counts: ignoreDuplicates returns no row count, so diff against
    // pre-existing slugs instead of echoing input size.
    const { data: existing } = await supabase
      .from("user_problem_status")
      .select("problem_slug")
      .eq("user_id", userId)
      .in("problem_slug", uniqueSlugs);
    const existingSet = new Set((existing ?? []).map((r) => r.problem_slug));
    const fresh = uniqueSlugs.filter((s) => !existingSet.has(s));

    const CHUNK = 300;
    let totalImported = 0;

    for (let i = 0; i < fresh.length; i += CHUNK) {
      const chunk = fresh.slice(i, i + CHUNK);
      const rows = chunk.map((slug) => ({
        user_id: userId,
        problem_slug: slug,
        status: "solved",
        solved_at: new Date().toISOString(),
      }));

      const { error: upsertErr } = await supabase
        .from("user_problem_status")
        .upsert(rows, { onConflict: "user_id,problem_slug", ignoreDuplicates: true });

      if (!upsertErr) {
        totalImported += chunk.length;
      } else {
        console.error("Solved slugs upsert error:", upsertErr);
      }
    }

    await supabase
      .from("sync_rate_limits")
      .upsert({ user_id: userId, last_sync_at: new Date().toISOString() }, { onConflict: "user_id" });

    return NextResponse.json(
      { success: true, imported: totalImported, total: uniqueSlugs.length },
      { headers: cors }
    );
  } catch (err) {
    console.error("Solved slugs import error:", err);
    return NextResponse.json(
      { error: "Failed to import solved slugs" },
      { status: 500, headers: cors }
    );
  }
}
