import webpush from "web-push";
import type { NotificationKind } from "@/types/database";
import { DEFAULT_PREFS, isNotificationCategoryEnabled } from "@/lib/notifications/preferences";
import { isAllowedPushHost } from "@/lib/security/pushEndpoint";

/** Hostname or "" when the endpoint will not parse. Never throws. */
function safeHostname(endpoint: string): string {
  try {
    return new URL(endpoint).hostname;
  } catch {
    return "";
  }
}

// Configure web-push with VAPID credentials. Never throws: a missing or
// malformed value (e.g. a placeholder in .env.local) must degrade to
// push-disabled, not crash module evaluation during `next build`. All three
// come from the environment; VAPID_SUBJECT (a mailto: or https: contact) has
// no fallback in code.
try {
  if (process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY && process.env.VAPID_SUBJECT) {
    webpush.setVapidDetails(
      process.env.VAPID_SUBJECT,
      process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
      process.env.VAPID_PRIVATE_KEY
    );
  }
} catch {
  // Invalid VAPID keys: push stays disabled; senders no-op.
}

export interface PushNotificationPayload {
  title: string;
  body: string;
  icon?: string;
  data?: {
    url?: string;
    [key: string]: unknown;
  };
}

// Accepts either a flat DB record (PushSubscriptionRecord) or a standard
// PushSubscription JSON. Normalizes to the shape web-push expects.
export interface PushSubscriptionInput {
  endpoint: string;
  p256dh?: string;
  auth?: string;
  keys?: { p256dh?: string; auth?: string };
}

function normalizeSubscription(sub: PushSubscriptionInput) {
  const p256dh = sub.p256dh ?? sub.keys?.p256dh;
  const auth = sub.auth ?? sub.keys?.auth;
  if (!p256dh || !auth) {
    throw new Error("Push subscription missing p256dh/auth keys");
  }
  return { endpoint: sub.endpoint, keys: { p256dh, auth } };
}

export async function sendPushNotification(
  subscription: PushSubscriptionInput,
  payload: PushNotificationPayload
) {
  try {
    /**
     * Re-checked at send time, not only at subscribe time.
     *
     * The allowlist in lib/security/pushEndpoint.ts is enforced where rows are
     * written, but rows predating that check are already in the table, and the
     * service key can write there from anywhere. The sender is the place that
     * actually makes the outbound request, so it is the place the host has to be
     * verified: anything off the list is refused before a socket is opened,
     * rather than trusted because it was validated once on a different code path.
     */
    if (!isAllowedPushHost(safeHostname(subscription.endpoint))) {
      return { success: false, gone: false, error: new Error("push endpoint host not allowed") };
    }

    const pushSubscription = normalizeSubscription(subscription);

    const response = await webpush.sendNotification(
      pushSubscription,
      JSON.stringify(payload)
    );

    return { success: true, statusCode: response.statusCode };
  } catch (error) {
    // 404/410 mean the browser dropped the subscription: retire it rather than
    // retrying a dead endpoint forever.
    const status = (error as { statusCode?: number })?.statusCode;
    return {
      success: false,
      gone: status === 404 || status === 410,
      error,
    };
  }
}

export interface PushMessage {
  userId: string;
  kind: NotificationKind;
  dedupeKey?: string;
  title: string;
  body?: string;
  url?: string;
}

/**
 * Send each message to every live device its person has. Settings and devices
 * are read once for everyone. Returns how many devices each message reached,
 * in the order given. Server-only (imports the service client) — never call
 * from a client component.
 */
export async function sendPushes(messages: PushMessage[]): Promise<{ sent: number[]; retired: number }> {
  const none = { sent: messages.map(() => 0), retired: 0 };
  if (messages.length === 0 || !process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) return none;

  const { getServiceClient } = await import("@/lib/supabase/service");
  const supabase = getServiceClient();
  if (!supabase) return none;

  const userIds = [...new Set(messages.map((m) => m.userId))];
  const [saved, devices] = await Promise.all([
    supabase.from("user_notification_prefs").select("user_id,push_enabled,challenge,squad,practice,contests").in("user_id", userIds),
    supabase.from("push_subscriptions").select("id,user_id,endpoint,p256dh,auth").in("user_id", userIds),
  ]);
  if (saved.error || devices.error) return none;

  const gone = new Set<string>();
  const sent = await Promise.all(
    messages.map(async (m) => {
      // Preferences are checked at the final server-side delivery boundary so
      // callers cannot accidentally bypass a user's device or category switches.
      const prefs = { ...DEFAULT_PREFS, ...saved.data.find((p) => p.user_id === m.userId) };
      if (!prefs.push_enabled || !isNotificationCategoryEnabled(prefs, m.kind, m.dedupeKey)) return 0;
      const wire: PushNotificationPayload = { title: m.title, body: m.body ?? "", data: m.url ? { url: m.url } : undefined };
      const results = await Promise.all(
        devices.data
          .filter((d) => d.user_id === m.userId)
          .map(async (d) => {
            const result = await sendPushNotification({ endpoint: d.endpoint, p256dh: d.p256dh, auth: d.auth }, wire);
            if (!result.success && result.gone) gone.add(d.id);
            return result.success;
          })
      );
      return results.filter(Boolean).length;
    })
  );
  if (gone.size > 0) await supabase.from("push_subscriptions").delete().in("id", [...gone]);
  return { sent, retired: gone.size };
}
