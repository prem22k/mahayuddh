"use client";

import React, { useState } from "react";
import Link from "next/link";
import { LogoMark } from "@/components/landing/Brand";
import { usePathname } from "next/navigation";
import { RefreshCw, Menu, Search } from "lucide-react";
import { useSolving } from "@/components/providers/SolvingProvider";
import { openQuestionPicker } from "@/lib/questionPicker";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/providers/AuthProvider";
import { syncUserProfileStats } from "@/lib/data/profiles";
import { StreakChip } from "@/components/ui/Badge";
import { toast } from "@/components/ui/Toast";
import { NotificationBell } from "./NotificationBell";
import { useShellCounts } from "./useShellCounts";

interface HeaderProps {
  onMenuToggle?: () => void;
  onSearchOpen?: () => void;
}

// Section names follow the menu, not the URL: a sheet is part of Practice.
const SECTION_NAMES: Record<string, string> = {
  home: "Home",
  practice: "Practice",
  companies: "Companies",
  squad: "Squad",
  feed: "Feed",
  challenges: "Challenges",
  contests: "Contests",
  leaderboard: "Leaderboard",
  notebook: "Notebook",
  vault: "Notebook",
  sheets: "Practice",
  patterns: "Practice",
  primers: "Learn",
  learn: "Learn",
  stuck: "Stuck requests",
  approach: "Approach",
  profile: "Profile",
  settings: "Settings",
  validation: "Quality gates",
  welcome: "Welcome",
  notifications: "Notifications",
  privacy: "Privacy",
  terms: "Terms",
  offline: "Offline",
  auth: "Account",
  // Short public routes: /u profile, /b proof, /c challenge, /a approach.
  u: "Profile",
  b: "Result",
  c: "Challenge",
  a: "Approach",
};

function breadcrumbFor(pathname: string | null): string {
  if (!pathname || pathname === "/") return "Home";
  const head = pathname.split("/").filter(Boolean)[0] || "home";
  // Never echo an unknown URL segment back as a title (a mistyped link would
  // read "Does-not-exist" in the header of the 404 page).
  return SECTION_NAMES[head] ?? "Mahayuddh";
}

/** Honest relative sync label from the profile row (never hardcoded). */
function syncLabel(iso: string | null): string {
  if (!iso) return "Not synced yet";
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (mins < 1) return "Synced just now";
  if (mins < 60) return `Synced ${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `Synced ${hrs}h ago`;
  return `Synced ${Math.floor(hrs / 24)}d ago`;
}

const syncCls =
  "hidden h-9 items-center gap-2 rounded-md px-2.5 text-sm font-medium text-text-secondary transition-colors hover:bg-surface-overlay hover:text-text-primary disabled:opacity-60 md:flex";

export function Header({ onMenuToggle, onSearchOpen }: HeaderProps) {
  const pathname = usePathname();
  const { profile, user, refreshProfile } = useAuth();
  const { streak } = useShellCounts();
  const { activeProblem } = useSolving();
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSync = async () => {
    if (!profile?.leetcode_username || !user) return;
    setIsSyncing(true);
    try {
      const synced = await syncUserProfileStats(user.id, profile.leetcode_username);
      if (!synced) toast("Couldn't sync with LeetCode. Try again in a minute.");
    } catch (e) {
      // The page syncs by itself too, so this press is often the second one in a minute.
      const tooSoon = e instanceof Response && e.status === 429;
      toast(tooSoon ? "We ask LeetCode once a minute. Try again soon." : "Couldn't sync with LeetCode. Try again in a minute.");
    } finally {
      await refreshProfile();
      setTimeout(() => setIsSyncing(false), 800);
    }
  };

  return (
    <header className="shell-header select-none">
      {/* Mobile S2: wordmark left, streak + search + bell + menu right. */}
      <Link href="/home" className="group/mark flex items-center gap-[9px] md:hidden" aria-label="Mahayuddh home">
        <LogoMark className="h-[23px] w-[23px]" />
        <span className="font-display text-[17px] font-[650] tracking-[-0.02em] text-text-primary">
          Mahayuddh
        </span>
      </Link>

      <nav
        aria-label="Breadcrumb"
        className="type-title hidden min-w-0 truncate text-text-primary md:block"
      >
        {breadcrumbFor(pathname)}
      </nav>

      <div className="flex shrink-0 items-center gap-1 md:gap-3">
        {streak && (
          <StreakChip
            count={streak.current}
            alive={streak.solvedToday}
            title={`${streak.current}-day streak · best ${streak.best}`}
            className="mr-1 md:hidden"
          />
        )}
        <button
          type="button"
          onClick={onSearchOpen}
          className="flex h-11 w-11 items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-surface-raised hover:text-text-primary md:hidden"
          aria-label="Search"
          data-tour="search-header"
        >
          <Search className="h-5 w-5" strokeWidth={1.5} />
        </button>
        {profile?.leetcode_username ? (
          <button type="button" onClick={handleSync} disabled={isSyncing} className={syncCls} title="Sync LeetCode submissions">
            <RefreshCw
              className={cn("h-3.5 w-3.5", profile.last_synced_at ? "text-verified" : "text-text-tertiary", isSyncing && "animate-spin")}
              strokeWidth={1.75}
            />
            <span>{isSyncing ? "Syncing…" : syncLabel(profile.last_synced_at)}</span>
          </button>
        ) : (
          profile && (
            <Link href="/settings#leetcode" className={syncCls}>
              Connect LeetCode
            </Link>
          )
        )}
        {/* One question at a time: while the timer runs, the solve bar has the controls. */}
        {!activeProblem && (
          <button
            type="button"
            onClick={openQuestionPicker}
            className="hidden h-9 items-center rounded-md border border-hairline-strong bg-surface px-3.5 text-sm font-semibold text-text-primary transition-colors hover:bg-surface-raised md:flex"
          >
            Choose a question
          </button>
        )}
        <NotificationBell />
        <button
          type="button"
          onClick={onMenuToggle}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-surface-raised hover:text-text-primary md:hidden"
          aria-label="Open navigation menu"
          data-tour="you-menu"
        >
          <Menu className="h-5 w-5" strokeWidth={1.5} />
        </button>
      </div>
    </header>
  );
}
