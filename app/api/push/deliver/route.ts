import { NextResponse } from "next/server";
import { getServiceClient, requireUser } from "@/lib/supabase/service";
import { sendPushes } from "@/lib/push";
import { readJsonBounded } from "@/lib/security/body";
import { rateLimit, rateLimitKey, RATE_RULES } from "@/lib/security/rateLimit";
import { logSecurityEvent, redactForLog } from "@/lib/security/log";

export const dynamic = "force-dynamic";

/**
 * POST /api/push/deliver {ids}
 *
 * Delivers the caller's OWN notifications as pushes, up to 20 at a time (what
 * the bell holds). Answers with the ids that reached a device.
 *
 * Why a route and not a direct call from the bell: sendPushes needs the
 * service key and the VAPID private key, so it cannot run in the browser. The
 * database triggers write rows, a Postgres trigger cannot call lib/push.ts, and
 * inventing an HTTP extension for six notification kinds would be a lot of
 * machinery to avoid one round trip.
 *
 * So the row is the queue and this route drains it.
 *
 * Takes notification ids rather than arbitrary title/body text on purpose. That
 * makes it impossible to use this endpoint as a push relay: the content always
 * comes from a row the caller already owns.
 */
export async function POST(request: Request) {
  const supabase = getServiceClient();
  if (!supabase) return NextResponse.json({ error: "Server misconfigured" }, { status: 500 });
  const auth = await requireUser(request, "/api/push/deliver");
  if (auth.response) return auth.response;
  const user = auth.user;

  // Each call is an outbound request to a push provider. The content is always
  // the caller's own unread row, so this cannot be used as a relay — but it can
  // be used to burn the app's push quota, so it is capped.
  const limit = rateLimit({
    ...RATE_RULES.push,
    key: rateLimitKey("push", { userId: user.id }),
  });
  if (!limit.ok) {
    logSecurityEvent("rate_limit.exceeded", {
      route: "/api/push/deliver",
      actor_id: user.id,
    });
    return NextResponse.json(
      { error: "Too many push attempts." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  const parsed = await readJsonBounded<Record<string, unknown>>(request);
  if (!parsed.ok) {
    return NextResponse.json({ error: "Request body too large." }, { status: 413 });
  }
  const body = (parsed.value ?? {}) as Record<string, unknown>;
  const ids = (Array.isArray(body.ids) ? body.ids : []).filter((id) => typeof id === "string").slice(0, 20);
  if (ids.length === 0) return NextResponse.json({ error: "ids is required" }, { status: 400 });

  // Someone else's id is simply not found, so this cannot be used to probe for
  // whether another person has a notification with a given id.
  const { data: rows, error } = await supabase
    .from("notifications")
    .select("id,kind,dedupe_key,title,body,deep_link")
    .in("id", ids)
    .eq("user_id", user.id);
  if (error) return NextResponse.json({ error: "Couldn't read those notifications." }, { status: 400 });

  try {
    const { sent } = await sendPushes(
      rows.map((row) => ({
        userId: user.id,
        kind: row.kind,
        dedupeKey: row.dedupe_key ?? undefined,
        title: row.title,
        body: row.body ?? undefined,
        url: row.deep_link ?? undefined,
      }))
    );
    return NextResponse.json({ delivered: rows.filter((_, i) => sent[i] > 0).map((row) => row.id) });
  } catch {
    // A push failure is not the bell's problem. The rows are still unread and
    // the bell still shows them in-app.
    return NextResponse.json({ delivered: [] });
  }
}