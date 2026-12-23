"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { ModalShell } from "@/components/ui/ModalShell";
import { ruled } from "@/components/ui/Paper";
import { useAuth } from "@/components/providers/AuthProvider";
import { getSquadName } from "@/lib/data/squadActivity";
import { syncUserProfileStats } from "@/lib/data/profiles";
import { copyText } from "@/lib/clipboard";
import { cn } from "@/lib/utils";
import { Profile } from "@/types/database";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";

interface UserStatsDossierModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: Profile | null;
  statusMap?: Record<string, string>;
  userCalendarJson?: string | Record<string, number> | null;
}

/**
 * Someone's practice on one plain page. Only measured numbers appear; anything
 * unknown is said to be unknown.
 */
export function UserStatsDossierModal({
  isOpen,
  onClose,
  profile,
  statusMap = {},
}: UserStatsDossierModalProps) {
  const { user, refreshProfile } = useAuth();
  const invalidate = useInvalidate();
  const [copied, setCopied] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncFailed, setSyncFailed] = useState(false);

  const squadId = isOpen ? profile?.active_squad_id ?? null : null;
  const squadNameQuery = useCachedQuery(
    squadId ? ["squad-name", squadId] : null,
    () => getSquadName(squadId as string)
  );
  const squadName = squadNameQuery.data ?? null;

  if (!isOpen || !profile) return null;

  const isSelf = !!user && user.id === profile.id;
  const displayName = profile.username || "Squad Member";
  const linked = !!profile.leetcode_username;
  const easy = profile.total_easy || 0;
  const medium = profile.total_medium || 0;
  const hard = profile.total_hard || 0;
  const totalSolved = easy + medium + hard;
  const streak = profile.streak || 0;
  const rating = profile.contest_rating;
  const topPct = profile.contest_top_percentage;
  const contests = profile.contest_attended || 0;
  const synced = profile.last_synced_at
    ? new Date(profile.last_synced_at).toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
      })
    : null;
  const publicPath = `/u/${encodeURIComponent(displayName)}`;

  // Verified and self-reported stay distinct: only a "verified" status gets
  // the emerald glyph.
  const recent = Object.entries(statusMap)
    .filter(([, v]) => v === "solved" || v === "verified")
    .slice(0, 3)
    .map(([slug, v]) => ({ slug, verified: v === "verified" }));

  const handleShare = async () => {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}${publicPath}`
        : publicPath;
    if (!(await copyText(url))) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSync = async () => {
    if (!isSelf || !profile.leetcode_username) return;
    setSyncing(true);
    setSyncFailed(false);
    try {
      const ok = await syncUserProfileStats(profile.id, profile.leetcode_username);
      await refreshProfile();
      await invalidate("squad-profiles", "my-statuses");
      setSyncFailed(!ok);
    } catch {
      setSyncFailed(true);
    } finally {
      setSyncing(false);
    }
  };

  const linkCls =
    "inline-flex min-h-[44px] cursor-pointer items-center text-[15px] font-semibold text-pattern underline-offset-[3px] hover:underline";
  const facts = [
    squadName,
    `${streak}-day streak`,
    linked ? `LeetCode @${profile.leetcode_username}` : "LeetCode not connected",
  ]
    .filter(Boolean)
    .join(", ");
  const rows: { label: string; detail: string; value: string }[] = [
    {
      label: "Questions solved",
      detail: linked ? `${easy} Easy, ${medium} Medium, ${hard} Hard` : "Not available",
      value: linked ? totalSolved.toLocaleString() : "–",
    },
    {
      label: "Contest rating",
      detail:
        rating == null
          ? "Not available"
          : `${topPct != null ? `Top ${topPct}%, ` : ""}${contests} ${contests === 1 ? "contest" : "contests"}`,
      value: rating == null ? "–" : Math.round(rating).toLocaleString(),
    },
  ];

  return (
    <ModalShell
      label={`Practice summary for ${displayName}`}
      onClose={onClose}
      variant="sheet"
      zIndexClass="z-300"
      maxWidthClass="max-w-[560px]"
      panelClassName="max-h-[92vh] overflow-y-auto rounded-lg p-5 max-md:rounded-t-xl max-md:pt-8 md:p-7"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-[28px]/[34px] font-semibold tracking-[-0.015em] text-text-primary wrap-anywhere">
            {displayName}
            {isSelf && " (you)"}
          </h2>
          <p className="mt-1 text-sm leading-5 text-text-secondary wrap-anywhere tnum">{facts}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          title="Close (Esc)"
          className="-mr-2 inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-text-secondary hover:bg-surface-overlay hover:text-text-primary"
        >
          <X className="h-5 w-5" strokeWidth={1.5} />
        </button>
      </div>

      <dl className={cn("mt-4", ruled)}>
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between gap-4 py-3">
            <dt className="min-w-0">
              <span className="block text-[15px] font-semibold leading-6 text-text-primary">{r.label}</span>
              <span className="block text-sm leading-5 text-text-secondary tnum">{r.detail}</span>
            </dt>
            <dd className="type-title text-text-primary tnum">{r.value}</dd>
          </div>
        ))}
      </dl>

      {linked && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3">
          <p className="text-sm leading-5 text-text-secondary">
            From LeetCode, {synced ? `synced ${synced}` : "not synced yet"}
            {profile.leetcode_verified_at ? "." : ", unverified."}
          </p>
          {isSelf && (
            <button type="button" onClick={() => void handleSync()} disabled={syncing} className={cn(linkCls, "disabled:cursor-wait")}>
              {syncing ? "Syncing…" : "Sync now"}
            </button>
          )}
        </div>
      )}
      {syncFailed && (
        <p role="alert" className="text-sm leading-5 text-error">
          LeetCode didn&apos;t respond. Try again in a minute.
        </p>
      )}

      {/* Recent solves: only what the caller passed in. */}
      <section aria-labelledby="dossier-recent-h" className="mt-5">
        <h3 id="dossier-recent-h" className="type-title text-text-primary">
          Recent solves
        </h3>
        {recent.length > 0 ? (
          <ul className={cn("mt-2", ruled)}>
            {recent.map(({ slug, verified }) => (
              <li key={slug}>
                <Link href={`/practice/${slug}`} onClick={onClose} className="flex min-h-[44px] items-center justify-between gap-3 py-2">
                  <span className="truncate text-[15px] font-semibold capitalize text-text-primary">{slug.replace(/-/g, " ")}</span>
                  <span className={cn("shrink-0 text-sm", verified ? "text-verified" : "text-text-secondary")}>
                    {verified ? "Verified" : "Self-reported"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-sm leading-5 text-text-secondary">
            Nothing to show here. The full history is on {isSelf ? "your" : "their"} public page.
          </p>
        )}
      </section>

      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-hairline-strong pt-4">
        {!isSelf && (
          <Link
            href={`/challenges?to=${profile.id}`}
            onClick={onClose}
            className="inline-flex h-11 min-w-0 max-w-full items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-hover max-sm:w-full"
          >
            <span className="truncate">Challenge {displayName}</span>
          </Link>
        )}
        <Link href={publicPath} onClick={onClose} className={linkCls}>
          View full profile
        </Link>
        <button type="button" onClick={handleShare} className={linkCls}>
          {copied ? "Link copied" : "Copy profile link"}
        </button>
      </div>
    </ModalShell>
  );
}
