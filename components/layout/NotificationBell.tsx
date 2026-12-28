"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  getNotifications,
  getUnreadCount,
  markAllRead,
  markRead,
} from "@/lib/data/notifications";
import { requestPushPermission } from "@/lib/pushPermission";
import { track } from "@/lib/analytics";
import type { Notification } from "@/types/database";
import { Skeleton } from "@/components/ui/States";
import { groupNotifications, shortAgo } from "@/components/notifications/notificationMeta";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";
import { useMenu } from "@/hooks/useMenu";

const NO_NOTIFICATIONS: Notification[] = [];

/** One notification, the same ruled row in the bell and on /notifications. Unread: filled dot and bold title. */
export function NotificationRow({
  n,
  href,
  onOpen,
  className,
}: {
  n: Notification;
  href: string | null | undefined;
  onOpen: () => void;
  className?: string;
}) {
  const unread = !n.read_at;
  const rowCls = cn("flex gap-3 px-4 py-3", className);
  const content = (
    <>
      <span aria-hidden className={cn("mt-2 h-2 w-2 shrink-0 rounded-full", unread && "bg-primary")} />
      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
        <span className={cn("block text-[15px] leading-6", unread ? "font-semibold text-text-primary" : "text-text-secondary")}>
          {n.title}
          {unread && <span className="sr-only"> (unread)</span>}
        </span>
        {n.body && <span className="block text-sm leading-5 text-text-secondary">{n.body}</span>}
      </span>
      <span className="shrink-0 text-[13px] leading-6 text-text-secondary tnum">{shortAgo(n.created_at)}</span>
    </>
  );
  return href ? (
    <Link href={href} onClick={onOpen} className={cn(rowCls, "transition-colors hover:bg-surface-raised")}>
      {content}
    </Link>
  ) : (
    <div className={rowCls}>{content}</div>
  );
}

/**
 * Notification bell (§37).
 *
 * The bell is an inbox of what is still unread, grouped as Challenges, Squad,
 * Practice and Contests (DESIGN.md). Opening it marks what it shows as read;
 * those stay listed until it closes. Every notification, read or not, stays on
 * /notifications.
 *
 * Push delivery lives here too, on purpose. The database triggers write rows;
 * a Postgres trigger cannot call lib/push.ts, and inventing an HTTP extension
 * for six notification kinds would be a lot of machinery to avoid a round trip.
 * The row is the queue: unread rows are the unit of work.
 *
 * Push *permission* lives here as well, for the same reason it used to be a
 * second bell-shaped button in the header: a separate "Alerts" pill beside a
 * real bell is two controls for one concept, and mounted as a fixed overlay in
 * the same corner the two were drawn on top of each other.
 */
export function NotificationBell() {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const invalidate = useInvalidate();

  const { open, setOpen, root } = useMenu();
  const [pushGranted, setPushGranted] = useState(false);
  // What the open bell has shown. They are read by now, so this keeps them on screen until it closes.
  const [seen, setSeen] = useState(NO_NOTIFICATIONS);
  // Push must fire once per notification, ever. A ref rather than state: this
  // runs in an effect and a state write there would loop.
  const pushed = useRef<Set<string>>(new Set());

  const notificationsQuery = useCachedQuery(
    userId ? ["notifications", 20, true] : null,
    () => getNotifications(20, { unreadOnly: true }),
    // New notifications arrive while the user sits on a page: poll once a
    // minute while the tab is visible (as before the cache), paused when hidden.
    { freshForMs: 10_000, pollEveryMs: 60_000 }
  );

  const unreadCountQuery = useCachedQuery(
    userId ? ["unread-count"] : null,
    getUnreadCount,
    { freshForMs: 10_000, pollEveryMs: 60_000 }
  );

  const fresh = (notificationsQuery.data ?? NO_NOTIFICATIONS).filter((n) => !open || !seen.some((s) => s.id === n.id));
  const items = open ? [...fresh, ...seen] : fresh;
  const unread = unreadCountQuery.data ?? 0;
  const loading = notificationsQuery.isLoading || unreadCountQuery.isLoading;

  // Deliver push for anything new, once.
  useEffect(() => {
    const rows = notificationsQuery.data;
    if (!rows) return;
    for (const n of rows) {
      if (n.read_at || pushed.current.has(n.id)) continue;
      // The streak-nudge cron sends its push after inserting the row. Do not
      // drain that same row from the bell as a second push path.
      if (n.kind === "nudge") {
        pushed.current.add(n.id);
        continue;
      }
      pushed.current.add(n.id);
      // Server-side because it needs the service key and the VAPID private
      // key. The route takes a notification id rather than arbitrary text, so
      // it cannot be used as a push relay for content that is not already the
      // caller's own notification.
      void fetch("/api/push/deliver", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: n.id }),
      })
        .then(async (response) => {
          if (!response.ok) return;
          const result = (await response.json().catch(() => null)) as { sent?: number } | null;
          if (result?.sent) track("notification_delivered", { kind: n.kind, via: "push" });
        })
        .catch(() => {
          // A failed push is not worth surfacing. The row is still there and
          // the bell still shows it.
        });
    }
  }, [notificationsQuery.data]);

  // The permission can be granted or revoked outside the page (browser
  // settings), so read it on mount rather than assuming a default.
  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    setPushGranted(Notification.permission === "granted");
  }, []);

  useEffect(() => {
    // The history page marks things read too; keep the dot in step with it.
    const onChanged = () => {
      void notificationsQuery.refresh();
      void unreadCountQuery.refresh();
    };
    window.addEventListener("notifications-changed", onChanged);
    return () => {
      window.removeEventListener("notifications-changed", onChanged);
    };
  }, [notificationsQuery.refresh, unreadCountQuery.refresh]);

  const refreshAll = () => {
    void notificationsQuery.refresh();
    void unreadCountQuery.refresh();
    void invalidate("notification-history");
  };

  // Seeing a notification is reading it, also when it loads or arrives while the bell is open.
  useEffect(() => {
    if (!open || fresh.length === 0) return;
    setSeen(items);
    void unreadCountQuery.setData((u) => Math.max(0, (u ?? 0) - fresh.length));
    // Refetch only after the write lands (success or failure), or the refetch
    // reads the rows as still unread and the dot comes back.
    void markRead(...fresh.map((n) => n.id)).finally(refreshAll);
  });

  const onOpen = () => {
    const next = !open;
    setOpen(next);
    if (!next) return;
    setSeen(NO_NOTIFICATIONS);
    track("notification_bell_opened", { unread });
  };

  const onItem = (n: Notification) => {
    track("notification_clicked", { kind: n.kind, from: "bell" });
    setOpen(false);
  };

  const onMarkAll = async () => {
    track("notification_mark_all_read", { from: "bell", count: unread });
    void notificationsQuery.setData(NO_NOTIFICATIONS);
    void unreadCountQuery.setData(0);
    await markAllRead();
    refreshAll();
  };

  const togglePush = async () => {
    if (!("Notification" in window)) return;
    if (pushGranted) {
      // The browser gives no API to revoke permission programmatically, so say
      // where the switch is instead of pretending a click turned it off.
      track("notification_push_manage_opened", { from: "bell" });
      window.open("https://support.google.com/chrome/answer/3223642", "_blank", "noopener");
      return;
    }
    const granted = await requestPushPermission();
    setPushGranted(granted);
  };

  const groups = groupNotifications(items);

  return (
    <div ref={root} className="relative">
      <button
        onClick={onOpen}
        aria-label={`Notifications${unread > 0 ? ` (${unread} unread)` : ""}`}
        aria-expanded={open}
        className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-surface-raised hover:text-text-primary md:h-8 md:w-8 md:border md:border-hairline md:hover:border-hairline-strong"
      >
        <Bell className="h-4 w-4" strokeWidth={1.5} />
        {unread > 0 && (
          <span
            aria-hidden
            className="absolute right-3 top-3 h-1.5 w-1.5 rounded-full bg-primary md:right-1.5 md:top-1.5"
          />
        )}
      </button>

      {open && (
        <>
          {/* Fixed on phones so the panel never hangs off the left edge. */}
          <div className="popover-panel z-20 origin-top-right overflow-hidden max-sm:fixed max-sm:inset-x-4 max-sm:top-14 max-sm:origin-[calc(100%-58px)_0] sm:absolute sm:right-0 sm:top-full sm:mt-1 sm:w-[22rem]">
            <div className="flex items-center justify-between gap-3 border-b border-hairline-strong px-4 py-1.5">
              <span className="type-title text-text-primary">Notifications</span>
              {unread > 0 && (
                <button onClick={() => void onMarkAll()} className={panelLink}>
                  Mark all read
                </button>
              )}
            </div>

            {loading && items.length === 0 && unread > 0 ? (
              <ul className="divide-y divide-hairline" aria-label="Loading notifications">
                {[0, 1, 2].map((i) => (
                  <li key={i} className="px-4 py-3" aria-hidden>
                    <Skeleton className="h-3 w-2/3 rounded-xs" />
                    <Skeleton className="mt-2 h-3 w-full rounded-xs" />
                  </li>
                ))}
              </ul>
            ) : items.length === 0 ? (
              <p className="px-4 py-6 text-sm leading-5 text-text-secondary">
                You&apos;re all caught up. Notifications only arrive when there is something to do.
              </p>
            ) : (
              <div className="max-h-[min(24rem,60vh)] overflow-y-auto">
                {groups.map((g) => (
                  <section key={g.group} aria-label={g.group} className="border-t border-hairline-strong first:border-t-0">
                    <h3 className="px-4 pt-3 text-sm font-semibold text-text-primary">{g.group}</h3>
                    <ul className="divide-y divide-hairline">
                      {g.items.map((n) => (
                        <li key={n.id}>
                          <NotificationRow n={n} href={n.deep_link ?? "/notifications"} onOpen={() => onItem(n)} />
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between gap-3 border-t border-hairline-strong px-4 py-1">
              <Link href="/notifications" onClick={() => setOpen(false)} className={panelLink}>
                All notifications
              </Link>
              {/* Push permission, with the bell. One concept, one control. */}
              <button onClick={() => void togglePush()} aria-pressed={pushGranted} className={panelLink}>
                {pushGranted ? "Push alerts are on" : "Turn on push alerts"}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

const panelLink =
  "inline-flex min-h-[44px] cursor-pointer items-center text-sm font-semibold text-pattern underline-offset-[3px] hover:underline";
