"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { ErrorCard, Skeleton } from "@/components/ui/States";
import { SettingsRow, SettingsSection, SettingsSwitch } from "@/components/settings/SettingsCard";
import { useCachedQuery } from "@/lib/cache/query";
import { dataErrorMessage } from "@/lib/data/errors";
import { getHiddenParts, showPart } from "@/lib/data/profile";
import { NOT_RECORDED, parseFlag } from "@/lib/posthog/browser";
import { useStoredState } from "@/hooks/useStoredState";
import type { ProfilePart } from "@/lib/profileRecord";

export function PrivacyPanel() {
  const [approachVis, setApproachVis] = useState<"private" | "squad" | "public">("squad");
  const [notRecorded, setNotRecorded] = useStoredState<boolean>(NOT_RECORDED, false, parseFlag);

  useEffect(() => {
    try {
      const a = localStorage.getItem("mahayuddh.approachVis");
      if (a === "private" || a === "squad" || a === "public") setApproachVis(a);
    } catch {
      // Private mode: prefs just don't persist. The toggles still work.
    }
  }, []);

  const saveApproachVis = (v: "private" | "squad" | "public") => {
    setApproachVis(v);
    try {
      localStorage.setItem("mahayuddh.approachVis", v);
    } catch {
      // Ignore.
    }
  };

  return (
    <div className="flex flex-col gap-10">
      <ProfileParts />

      <SettingsSection id="privacy" title="Privacy defaults" note="Who sees your write-ups and notes.">
        <SettingsRow label="Default visibility for new approaches" caption="Saved on this device.">
          <SegmentedControl
            label="Default visibility for new approaches"
            value={approachVis}
            onChange={saveApproachVis}
            className="w-full border border-hairline max-md:h-auto sm:w-[260px]"
            options={[
              { value: "private", label: "Private" },
              { value: "squad", label: "Squad" },
              { value: "public", label: "Public" },
            ]}
          />
        </SettingsRow>
        <SettingsRow label="Notes" caption="Notes stay private. Share one at a time from your Notebook.">
          <span className="text-[15px] text-text-primary">Private</span>
        </SettingsRow>
        <SettingsRow
          label="Record my visits"
          caption="Shows us where people get stuck. What you type, and what people write, is hidden. Saved on this device."
          inline
        >
          <SettingsSwitch on={!notRecorded} onToggle={() => setNotRecorded(!notRecorded)} label="Record my visits" />
        </SettingsRow>
      </SettingsSection>
    </div>
  );
}

const PARTS: { id: ProfilePart; label: string; caption: string }[] = [
  { id: "activity", label: "Days you practised", caption: "Each day in the last 12 months." },
  { id: "solved", label: "Questions solved", caption: "How many easy, medium and hard, on each site, and your LeetCode badges." },
  { id: "patterns", label: "Patterns", caption: "Which ones you have started, and your LeetCode topics." },
  { id: "ratings", label: "Contest ratings", caption: "One for each site. How they moved shows only with your usernames." },
  { id: "sites", label: "Your usernames on other sites", caption: "With links to your accounts. Off unless you turn it on." },
  { id: "github", label: "GitHub", caption: "Your GitHub name, contributions, languages and pinned projects. Off unless you turn it on." },
];

function ProfileParts() {
  const router = useRouter();
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const { data: hidden, error, refresh, setData } = useCachedQuery(userId ? ["hidden-parts"] : null, () => getHiddenParts(userId as string));
  // Where a switch was just put, until the database has answered.
  const [taps, setTaps] = useState<Partial<Record<ProfilePart, { shown: boolean } | "failed">>>({});
  // One save at a time: each writes the whole list.
  const saves = useRef(Promise.resolve());

  const turn = (part: ProfilePart, shown: boolean) => {
    const tap = { shown };
    setTaps((t) => ({ ...t, [part]: tap }));
    saves.current = saves.current.then(async () => {
      const saved = await showPart(userId as string, part, shown).catch(() => null);
      if (saved) {
        await setData(saved);
        // Pages kept in memory for the Back button still show it the old way.
        router.refresh();
      }
      // A newer tap on the same switch has its own save coming.
      setTaps((t) => (t[part] === tap ? { ...t, [part]: saved ? undefined : "failed" } : t));
    });
  };

  return (
    <SettingsSection
      id="others-see"
      title="What others see on your profile"
      note="This changes your profile page and the picture people see when you share it. The leaderboard, your squad and the feed still show your solves and ratings."
    >
      {error && !hidden ? (
        <div className="py-3">
          <ErrorCard message={dataErrorMessage(error, "Couldn't load what others see on your profile.")} onRetry={() => void refresh()} />
        </div>
      ) : (
        PARTS.map(({ id, label, caption }) => {
          const tap = taps[id];
          const on = typeof tap === "object" ? tap.shown : !hidden?.includes(id);
          return (
            <SettingsRow
              key={id}
              inline
              label={label}
              caption={
                <>
                  {caption}
                  {tap === "failed" && (
                    <span role="alert" className="block text-error">
                      Couldn&apos;t save that. Try again.
                    </span>
                  )}
                </>
              }
            >
              {hidden ? (
                <SettingsSwitch on={on} onToggle={() => turn(id, !on)} label={label} />
              ) : (
                <span className="flex h-11 w-11 items-center justify-end">
                  <Skeleton className="h-5 w-9 rounded-full md:w-10" />
                </span>
              )}
            </SettingsRow>
          );
        })
      )}
    </SettingsSection>
  );
}
