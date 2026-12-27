"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { getMySquads } from "@/lib/data/squads";
import { dataErrorMessage } from "@/lib/data/errors";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { useShellCounts } from "@/components/layout/useShellCounts";
import { StreakChip } from "@/components/ui/Badge";
import { ErrorCard } from "@/components/ui/States";
import { ProfileSquadsSkeleton } from "@/components/skeletons/ProfileSkeleton";
import { SettingsRow, SettingsSection, outlineAction } from "@/components/settings/SettingsCard";
import type { Squad } from "@/types/database";
import { useCachedQuery } from "@/lib/cache/query";
import { createClient } from "@/lib/supabase/client";

const NO_SQUADS: Squad[] = [];

export function YouPanel({ onPractice }: { onPractice: () => void }) {
  const { user, profile, refreshProfile } = useAuth();
  const userId = user?.id ?? null;
  // The same number the sidebar shows; the copy on the profile row can be days old.
  const { streak } = useShellCounts();
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [nameSaving, setNameSaving] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);

  const mySquadsQuery = useCachedQuery(
    userId ? ["my-squads"] : null,
    () => getMySquads(userId as string, profile?.active_squad_id ?? null)
  );
  const squads = mySquadsQuery.data?.squads ?? NO_SQUADS;

  const displayName = profile?.username ?? "You";
  const lcHandle = profile?.leetcode_username;
  const isVerified = Boolean(profile?.leetcode_verified_at);
  const memberSince = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString(undefined, { month: "short", year: "numeric" })
    : null;
  const activeSquad = squads.find((s) => s.id === profile?.active_squad_id) ?? null;
  const publicPath = `/u/${encodeURIComponent(displayName)}`;

  const handleSaveName = async () => {
    if (nameSaving) return;
    const value = nameDraft.trim();
    if (value === displayName) {
      setEditingName(false);
      setNameError(null);
      return;
    }
    setNameSaving(true);
    setNameError(null);
    try {
      const { data } = await createClient().auth.getSession();
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.session?.access_token}`,
        },
        body: JSON.stringify({ username: value }),
      });
      if (res.ok) {
        await refreshProfile();
        setEditingName(false);
      } else if (res.status === 400 || res.status === 409) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setNameError(body.error || "Couldn't save your name. Try again.");
      } else {
        setNameError("Couldn't save your name. Try again.");
      }
    } catch {
      setNameError("Couldn't save your name. Try again.");
    } finally {
      setNameSaving(false);
    }
  };

  const cancelName = () => {
    if (!nameSaving) {
      setEditingName(false);
      setNameError(null);
    }
  };

  return (
    <div className="flex flex-col gap-10">
      <SettingsSection id="overview" title="You">
        <div className="flex items-center gap-4 py-4">
          <Avatar name={displayName} src={profile?.avatar_url} size="xl" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <p className="min-w-0 break-all text-[17px] font-semibold leading-6 text-text-primary">{displayName}</p>
              {streak && <StreakChip count={streak.current} alive={streak.solvedToday} title={`${streak.current}-day streak, best ${streak.best}`} />}
            </div>
            <p className="text-sm leading-5 text-text-secondary">
              {[activeSquad?.name, memberSince && `Member since ${memberSince}`].filter(Boolean).join(". ")}
            </p>
          </div>
        </div>

        {editingName ? (
          <form
            className="py-3.5"
            onSubmit={(e) => {
              e.preventDefault();
              void handleSaveName();
            }}
          >
            <label htmlFor="display-name" className="text-[15px] font-semibold leading-6 text-text-primary">
              Name
            </label>
            <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                id="display-name"
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                maxLength={30}
                autoFocus
                aria-label="Display name"
                className="h-11 w-full min-w-0 rounded-md border border-hairline-strong bg-well px-3 text-[15px] text-text-primary sm:max-w-[320px] md:h-10"
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    e.preventDefault();
                    cancelName();
                  }
                }}
              />
              <div className="flex gap-2">
                <Button type="submit" loading={nameSaving} disabled={nameSaving} className="h-11 md:h-10">
                  Save
                </Button>
                <button type="button" onClick={cancelName} disabled={nameSaving} className={outlineAction}>
                  Cancel
                </button>
              </div>
            </div>
            {nameError && (
              <p role="alert" className="mt-2 text-sm text-error">
                {nameError}
              </p>
            )}
          </form>
        ) : (
          <SettingsRow label="Name" caption={displayName}>
            <button
              type="button"
              onClick={() => {
                setNameDraft(displayName);
                setNameError(null);
                setEditingName(true);
              }}
              className={outlineAction}
            >
              Edit
            </button>
          </SettingsRow>
        )}

        <SettingsRow label="Public page" caption={`/u/${displayName}`}>
          <Link href={publicPath} className={outlineAction}>
            View public page
          </Link>
        </SettingsRow>

        <SettingsRow
          label="LeetCode"
          caption={
            isVerified
              ? `@${lcHandle} verified. Your LeetCode solves count as verified.`
              : lcHandle
                ? `@${lcHandle} not verified yet. LeetCode solves are self-reported.`
                : "Not connected. LeetCode solves are self-reported."
          }
        >
          <button type="button" onClick={onPractice} className={outlineAction}>
            {isVerified ? "Manage" : lcHandle ? "Verify" : "Connect"}
          </button>
        </SettingsRow>
      </SettingsSection>

      <SettingsSection
        id="squads"
        title="Squads"
        note="Who you share streaks, challenges, and goals with."
        aside={
          <Link href="/squad" className={outlineAction}>
            Join with code
          </Link>
        }
      >
        {mySquadsQuery.isLoading ? (
          <ProfileSquadsSkeleton />
        ) : mySquadsQuery.error && mySquadsQuery.data === undefined ? (
          <div className="py-3">
            <ErrorCard
              message={dataErrorMessage(mySquadsQuery.error, "Couldn't load your squads.")}
              onRetry={() => void mySquadsQuery.refresh()}
            />
          </div>
        ) : squads.length === 0 ? (
          <SettingsRow label="No squad yet" caption="Start one or join with an invite code.">
            <Link href="/squad" className={outlineAction}>
              Open
            </Link>
          </SettingsRow>
        ) : (
          squads.map((s) => {
            const active = s.id === profile?.active_squad_id;
            return (
              <SettingsRow key={s.id} inline label={s.name} caption={active ? "Your active squad" : undefined}>
                <Link
                  href={active ? "/squad" : `/squad/${s.id}/wall`}
                  aria-label={`Open ${s.name}`}
                  className={outlineAction}
                >
                  Open
                </Link>
              </SettingsRow>
            );
          })
        )}
      </SettingsSection>
    </div>
  );
}
