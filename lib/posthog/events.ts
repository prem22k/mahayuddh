import { createHmac, randomUUID } from "node:crypto";
import { posthogConfig } from "./config.ts";

export interface UsageEvent {
  user_id: string | null;
  event: string;
  props: Record<string, unknown>;
  occurred_at: string;
}

/** The privacy page promises a week's notice before signed-in events are copied. Delete this after that day. */
export const SIGNED_IN_FROM = Date.parse("2027-01-03T00:00:00+05:30");

/** How something was done. Never who did it: no ids, invite codes, usernames or addresses. */
const DETAILS = new Set([
  "app", "artifact", "card", "decision", "feature", "from", "granted", "kind", "level", "link",
  "outcome", "primer_slug", "problem_slug", "referred", "skipped", "source", "tile", "title", "via", "visibility",
]);

function details(props: Record<string, unknown>): Record<string, unknown> {
  // "cover:2026" and "battle:<id>" name one shared thing; its kind is enough.
  // "post:linkedin" names a place we posted in, which is what the chart is for.
  return Object.fromEntries(
    Object.entries(props)
      .filter(([k]) => DETAILS.has(k))
      .map(([k, v]) => [k, typeof v === "string" && !/^post:[a-z]{1,20}$/.test(v) ? v.split(":")[0] : v])
  );
}

/**
 * A copy of the usage events for PostHog's charts: how many people get from the
 * front page to their first lesson. An account is replaced by a code, and a
 * visit before sign-in gets a new number every time. Never throws: the events
 * are already in our own table.
 */
export async function copyToPostHog(rows: UsageEvent[], now = Date.now()): Promise<void> {
  const cfg = posthogConfig();
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!cfg || !secret) return;
  const batch = rows
    .filter((r) => !r.user_id || now >= SIGNED_IN_FROM)
    .map((r) => ({
      event: r.event,
      timestamp: r.occurred_at,
      properties: {
        ...details(r.props),
        distinct_id: r.user_id ? createHmac("sha256", secret).update("posthog|").update(r.user_id).digest("hex").slice(0, 32) : randomUUID(),
        $process_person_profile: false,
        $geoip_disable: true,
      },
    }));
  if (!batch.length) return;
  try {
    await fetch(`${cfg.host}/batch/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ api_key: cfg.token, batch }),
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    // PostHog is down or slow; nothing is lost.
  }
}
