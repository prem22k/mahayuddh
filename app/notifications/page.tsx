"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorCard } from "@/components/ui/States";
import { sheetCls } from "@/components/ui/Paper";
import { Crumbs } from "@/components/learn/Crumbs";
import { NotificationRow } from "@/components/layout/NotificationBell";
import { NotificationRowsSkeleton, NotificationsSkeleton } from "@/components/skeletons/NotificationsSkeleton";
import { getNotificationHistory, markAllRead, markRead } from "@/lib/data/notifications";
import { dataErrorMessage } from "@/lib/data/errors";
import { track } from "@/lib/analytics";
import { dayLabel } from "@/components/notifications/notificationMeta";
import type { Notification } from "@/types/database";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";

const PAGE = 30;
const NO_NOTIFICATIONS: Notification[] = [];

/** Tell the header bell to re-read its unread list after a change here. */
function announceChange() {
  window.dispatchEvent(new Event("notifications-changed"));
}

/**
 * Notification history. The bell only holds what is still unread: reading an
 * item or "Mark all read" takes it out of the bell. Everything stays here,
 * newest first, grouped by day.
 */
export default function NotificationsPage() {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const invalidate = useInvalidate();

  const [olderItems, setOlderItems] = useState<Notification[]>([]);
  const [olderHasMore, setOlderHasMore] = useState<boolean | null>(null);
  const [olderError, setOlderError] = useState<string | null>(null);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [marking, setMarking] = useState(false);

  const historyQuery = useCachedQuery(
    userId ? ["notification-history", PAGE] : null,
    () => getNotificationHistory(PAGE),
    { freshForMs: 10_000 }
  );

  const initialItems = historyQuery.data ?? NO_NOTIFICATIONS;
  const items = useMemo(() => {
    if (olderItems.length === 0) return initialItems;
    const seen = new Set(initialItems.map((n) => n.id));
    return [...initialItems, ...olderItems.filter((n) => !seen.has(n.id))];
  }, [initialItems, olderItems]);

  const hasMore = olderHasMore !== null ? olderHasMore : ((historyQuery.data?.length ?? 0) === PAGE);
  const error = olderError || (historyQuery.error && historyQuery.data === undefined
    ? dataErrorMessage(historyQuery.error, "Couldn't load your notifications. Retry.")
    : null);

  const handleRetry = () => {
    setOlderError(null);
    void historyQuery.refresh();
  };

  const loadOlder = async () => {
    const oldest = items[items.length - 1]?.created_at;
    if (!oldest) return;
    setLoadingOlder(true);
    setOlderError(null);
    try {
      const rows = await getNotificationHistory(PAGE, oldest);
      setOlderItems((prev) => [...prev, ...rows]);
      setOlderHasMore(rows.length === PAGE);
    } catch (err) {
      setOlderError(dataErrorMessage(err, "Couldn't load older notifications. Retry."));
    } finally {
      setLoadingOlder(false);
    }
  };

  const unreadCount = items.filter((n) => !n.read_at).length;

  const onMarkAll = async () => {
    setMarking(true);
    const now = new Date().toISOString();
    try {
      await markAllRead();
      void historyQuery.setData((prev) => (prev ?? []).map((n) => (n.read_at ? n : { ...n, read_at: now })));
      setOlderItems((prev) => prev.map((n) => (n.read_at ? n : { ...n, read_at: now })));
      track("notification_mark_all_read", { from: "history", count: unreadCount });
      await invalidate("unread-count", "notifications");
      announceChange();
    } finally {
      setMarking(false);
    }
  };

  const onOpenItem = (n: Notification) => {
    track("notification_clicked", { kind: n.kind, from: "history" });
    if (n.read_at) return;
    const now = new Date().toISOString();
    void historyQuery.setData((prev) => (prev ?? []).map((x) => (x.id === n.id ? { ...x, read_at: now } : x)));
    setOlderItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, read_at: now } : x)));
    void markRead(n.id).then(() => {
      void invalidate("unread-count", "notifications");
      announceChange();
    });
  };

  const days = useMemo(() => {
    const out: { label: string; items: Notification[] }[] = [];
    for (const n of items) {
      const label = dayLabel(n.created_at);
      const last = out[out.length - 1];
      if (last && last.label === label) last.items.push(n);
      else out.push({ label, items: [n] });
    }
    return out;
  }, [items]);

  if (historyQuery.isLoading) return <NotificationsSkeleton />;

  return (
    <div className="mx-auto flex w-full max-w-reading flex-col gap-4">
      <Crumbs trail={[["Home", "/home"]]} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-[28px]/[34px] font-semibold tracking-[-0.015em] text-text-primary md:text-[34px]">
            Notifications
          </h1>
          <p className="mt-1 text-[15px] leading-6 text-text-secondary">Everything that reached your bell, read or not.</p>
        </div>
        {unreadCount > 0 && (
          <Button variant="secondary" onClick={() => void onMarkAll()} loading={marking} className="h-11 shrink-0 md:h-10">
            Mark all read
          </Button>
        )}
      </div>

      {error && <ErrorCard message={error} onRetry={handleRetry} />}

      {!error && items.length === 0 ? (
        <div className={`${sheetCls} rounded-lg px-4 sm:px-8`}>
          <EmptyState
            heading="No notifications yet"
            body="Challenges, squad goals, revenge reminders and contests land here when there is something to do."
            action={
              <Link
                href="/challenges"
                className="inline-flex min-h-[44px] items-center text-[15px] font-semibold text-pattern underline-offset-[3px] hover:underline"
              >
                Send a challenge
              </Link>
            }
          />
        </div>
      ) : (
        items.length > 0 && (
          <div className={`${sheetCls} overflow-hidden rounded-lg`}>
            {days.map((day) => (
              <section key={day.label} aria-label={day.label} className="border-t border-hairline-strong first:border-t-0">
                <h2 className="type-title px-4 pt-4 text-text-primary sm:px-8">{day.label}</h2>
                <ul className="mt-1 divide-y divide-hairline">
                  {day.items.map((n) => (
                    <li key={n.id}>
                      <NotificationRow n={n} href={n.deep_link} onOpen={() => onOpenItem(n)} className="sm:px-8" />
                    </li>
                  ))}
                </ul>
              </section>
            ))}

            {loadingOlder && <NotificationRowsSkeleton count={2} />}

            {hasMore && !loadingOlder && (
              <div className="border-t border-hairline px-4 py-3 sm:px-8">
                <Button variant="secondary" onClick={() => void loadOlder()} className="h-11 max-md:w-full">
                  Show older
                </Button>
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
}
