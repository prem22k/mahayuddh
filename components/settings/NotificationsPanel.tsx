"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DEFAULT_PREFS, getPrefs, savePrefs, type NotificationPrefs } from "@/lib/data/notificationPrefs";
import { pushPermissionState, requestPushPermission, type PushPermissionState } from "@/lib/pushPermission";
import { QUIET_END_HOUR, QUIET_START_HOUR } from "@/lib/quietHours";
import { useAuth } from "@/components/providers/AuthProvider";
import { SettingsRow, SettingsSection, SettingsSwitch, outlineAction } from "@/components/settings/SettingsCard";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";

const hh = (h: number) => `${String(h).padStart(2, "0")}:00`;

function readDevicePrefs(): NotificationPrefs | null {
  try {
    const raw = localStorage.getItem("mahayuddh.notif");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, boolean>;
    const pick = (v: unknown, fallback = true) =>
      typeof v === "boolean" ? v : fallback;
    return {
      // New keys first, then the legacy per-device keys they replaced.
      push_enabled: pick(parsed.push_enabled, pick(parsed.push, true)),
      challenge: pick(parsed.challenge, true),
      squad: pick(parsed.squad, parsed.goal != null || parsed.recap != null
        ? pick(parsed.goal, true) && pick(parsed.recap, true)
        : true),
      practice: pick(parsed.practice, pick(parsed.revenge, true)),
      contests: pick(parsed.contests, pick(parsed.contest, true)),
    };
  } catch {
    return null;
  }
}

export function NotificationsPanel() {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const invalidate = useInvalidate();
  const [pushPerm, setPushPerm] = useState<PushPermissionState | null>(null);
  // Server prefs with a localStorage offline fallback. The label under the
  // section says honestly where the last write landed.
  const [notifSource, setNotifSource] = useState<"server" | "device">("server");

  const prefsQuery = useCachedQuery(
    userId ? ["prefs"] : null,
    getPrefs
  );
  const notif = prefsQuery.data ?? readDevicePrefs() ?? DEFAULT_PREFS;
  const prefsLoaded = prefsQuery.data !== undefined || prefsQuery.error !== undefined;

  useEffect(() => {
    if (prefsQuery.data) {
      try {
        localStorage.setItem("mahayuddh.notif", JSON.stringify(prefsQuery.data));
      } catch {
        // Mirror is best-effort.
      }
      setNotifSource("server");
    } else if (prefsQuery.error) {
      setNotifSource("device");
    }
  }, [prefsQuery.data, prefsQuery.error]);

  // Browser push permission is per device and separate from the saved pref,
  // so the row says which of the two is the blocker.
  useEffect(() => {
    setPushPerm(pushPermissionState());
  }, []);

  const saveNotif = (key: keyof NotificationPrefs, value: boolean) => {
    const next = { ...notif, [key]: value };
    void prefsQuery.setData(next);
    try {
      localStorage.setItem("mahayuddh.notif", JSON.stringify(next));
    } catch {
      // Ignore: the toggle still reflects this session.
    }
    // Try the server; when the write fails the device copy above is the
    // honest fallback, and the label says so.
    void savePrefs({ [key]: value } as Partial<NotificationPrefs>)
      .then((server) => {
        void prefsQuery.setData(server);
        void invalidate("notification-history");
        setNotifSource("server");
        window.dispatchEvent(new Event("notifications-changed"));
        try {
          localStorage.setItem("mahayuddh.notif", JSON.stringify(server));
        } catch {
          // Ignore.
        }
      })
      .catch(() => {
        setNotifSource("device");
      });
  };

  const handleAllowPush = async () => {
    await requestPushPermission();
    setPushPerm(pushPermissionState());
  };

  const notifRows: { id: keyof NotificationPrefs; label: string; caption: string }[] = [
    { id: "push_enabled", label: "Push alerts on your devices", caption: "" },
    { id: "challenge", label: "New challenges", caption: "When a squadmate sends you a 1v1 challenge." },
    { id: "squad", label: "Squad goals, recaps and lists", caption: "Goal progress, the weekly squad recap, and question lists shared with your squad." },
    { id: "practice", label: "Practice reminders", caption: "When a question you missed is due for another try." },
    { id: "contests", label: "Contest reminders", caption: "Upcoming coding contests." },
  ];

  const pushCaption =
    pushPerm === "granted"
      ? "Allowed in this browser."
      : pushPerm === "denied"
        ? "Blocked in this browser's site settings."
        : pushPerm === "unsupported"
          ? "This browser can't show push alerts."
          : pushPerm === "default"
            ? "This browser hasn't been asked yet."
            : "";

  return (
    <SettingsSection
      id="notifications"
      title="Notifications"
      note="Choose which alerts appear in your inbox and which can be pushed to your devices."
    >
      {notifRows.map((r) => {
        const on = prefsLoaded ? notif[r.id] : DEFAULT_PREFS[r.id];
        const isPush = r.id === "push_enabled";
        return (
          <SettingsRow key={r.id} inline label={r.label} caption={isPush ? pushCaption || undefined : r.caption}>
            {isPush && pushPerm === "default" && (
              <button type="button" onClick={() => void handleAllowPush()} className={outlineAction}>
                Allow
              </button>
            )}
            <SettingsSwitch on={on} onToggle={() => saveNotif(r.id, !on)} label={r.label} />
          </SettingsRow>
        );
      })}
      <p role="status" className="py-2.5 text-sm text-text-secondary">
        {notifSource === "server" ? "Saved across your devices." : "Saved on this device."}
      </p>
      <SettingsRow label="Quiet hours" caption="Most alerts stay quiet overnight. This window is fixed for now.">
        <span className="text-[15px] text-text-primary tnum">
          {hh(QUIET_START_HOUR)}–{hh(QUIET_END_HOUR)} IST
        </span>
      </SettingsRow>
      <SettingsRow label="Notification history" caption="Everything that reached your bell, read or not.">
        <Link href="/notifications" className={outlineAction}>
          View
        </Link>
      </SettingsRow>
    </SettingsSection>
  );
}
