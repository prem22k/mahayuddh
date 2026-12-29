import { createClient } from "@/lib/supabase/client";
import type { Notification, NotificationKind } from "@/types/database";
import { getPrefs } from "@/lib/data/notificationPrefs";
import { DataError } from "@/lib/data/errors";

/**
 * Notifications (plan Step 23, Bible §36/§37).
 *
 * Rows are created by verified database events or action-specific server routes;
 * the browser never supplies an arbitrary recipient or notification body. User
 * category preferences are applied consistently to the bell, history, and
 * server-side push delivery.
 */

const NOTIFICATION_COLUMNS =
  "id,user_id,kind,title,body,deep_link,actor_id,dedupe_key,read_at,created_at,actor:actor_id (id, username, avatar_url)";

/** Which rows someone wants to see, as one filter, so switched-off rows can't crowd the others out of a page. */
function wanted(prefs: Awaited<ReturnType<typeof getPrefs>>): string {
  const kinds: NotificationKind[] = [];
  if (prefs.challenge) kinds.push("challenge", "challenge_completed");
  if (prefs.squad) kinds.push("goal", "recap", "list");
  if (prefs.practice) kinds.push("revenge");
  if (prefs.contests) kinds.push("contest");
  // `nudge` is both practice reminders and squad activity; its key says which.
  if (prefs.practice && prefs.squad) kinds.push("nudge");
  const parts = kinds.length ? [`kind.in.(${kinds.join(",")})`] : [];
  if (prefs.practice !== prefs.squad) {
    parts.push(`and(kind.eq.nudge,dedupe_key.${prefs.squad ? "like" : "not.like"}."nudge:squad-without-you:%")`);
  }
  return parts.join(",");
}

async function visibleNotifications(
  limit: number,
  opts: { unreadOnly?: boolean; before?: string | null } = {}
): Promise<Notification[]> {
  const filter = wanted(await getPrefs());
  if (limit <= 0 || !filter) return [];
  let query = createClient().from("notifications").select(NOTIFICATION_COLUMNS).or(filter);
  if (opts.unreadOnly) query = query.is("read_at", null);
  if (opts.before) query = query.lt("created_at", opts.before);
  const { data, error } = await query.order("created_at", { ascending: false }).limit(limit);
  if (error) throw error;
  return data as unknown as Notification[];
}

/**
 * The bell's list. `unreadOnly` is what the bell shows: reading an item or
 * "Mark all read" takes it out of the bell, and /notifications keeps the
 * history. Best effort: an error reads as an empty bell, never a broken header.
 */
export async function getNotifications(
  limit = 20,
  opts: { unreadOnly?: boolean } = {}
): Promise<Notification[]> {
  try {
    return await visibleNotifications(limit, opts);
  } catch {
    return [];
  }
}

/**
 * The history page: every enabled notification, read or not, newest first, one
 * page at a time (`before` is the oldest created_at already shown). Throws so
 * the page can offer a retry instead of claiming there is nothing.
 */
export async function getNotificationHistory(limit = 30, before?: string | null): Promise<Notification[]> {
  try {
    return await visibleNotifications(limit, { before });
  } catch (cause) {
    throw new DataError("notifications", "Couldn't load your notifications. Retry.", { cause });
  }
}

export async function markAllRead(): Promise<void> {
  const supabase = createClient();
  await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .is("read_at", null);
}

export async function markRead(...ids: string[]): Promise<void> {
  const supabase = createClient();
  await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .in("id", ids);
}
