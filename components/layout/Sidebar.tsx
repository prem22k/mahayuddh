"use client";

import React, { useState } from "react";
import Link from "next/link";
import { LogoMark } from "@/components/landing/Brand";
import { usePathname } from "next/navigation";
import { Search, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRewindYear } from "@/hooks/useRewindYear";
import { useAuth } from "@/components/providers/AuthProvider";
import { UserStatsDossierModal } from "@/components/profile/UserStatsDossierModal";
import { Avatar } from "@/components/ui/Avatar";
import { StreakChip } from "@/components/ui/Badge";
import {
  ChallengesIcon,
  CompaniesIcon,
  FeedIcon,
  HomeIcon,
  LeaderboardIcon,
  LearnIcon,
  NotebookIcon,
  PracticeIcon,
  ProfileIcon,
  RewindIcon,
  SquadIcon,
  type NavIconProps,
} from "./NavIcons";
import { useShellCounts } from "./useShellCounts";

interface SidebarProps {
  onSearchOpen?: () => void;
}

export interface NavPlace {
  name: string;
  href: string;
  icon: (props: NavIconProps) => React.JSX.Element;
  /** Other addresses that belong to this place. */
  aliases?: string[];
  /** The icon's solid part is gold even at rest. */
  gold?: boolean;
}

export const HOME: NavPlace = { name: "Home", href: "/home", icon: HomeIcon, aliases: ["/"] };

/** The menu, the same on every screen size. Contests joins Practise when /contests is live (ContestsIcon is ready). */
export const NAV_GROUPS: { name: string; places: NavPlace[] }[] = [
  {
    name: "Practise",
    places: [
      { name: "Learn", href: "/learn", icon: LearnIcon, aliases: ["/primers"] },
      { name: "Practice", href: "/practice", icon: PracticeIcon, aliases: ["/patterns"] },
      { name: "Companies", href: "/companies", icon: CompaniesIcon },
    ],
  },
  {
    name: "Friends",
    places: [
      { name: "Squad", href: "/squad", icon: SquadIcon },
      { name: "Feed", href: "/feed", icon: FeedIcon },
      { name: "Challenges", href: "/challenges", icon: ChallengesIcon, aliases: ["/suggestions"] },
      { name: "Leaderboard", href: "/leaderboard", icon: LeaderboardIcon },
    ],
  },
  {
    name: "You",
    places: [
      { name: "Profile", href: "/profile", icon: ProfileIcon },
      { name: "Notebook", href: "/notebook", icon: NotebookIcon, aliases: ["/vault"] },
      { name: "Rewind", href: "/rewind", icon: RewindIcon },
    ],
  },
];

export function isNavActive(pathname: string | null, { href, aliases = [] }: NavPlace) {
  // Detail routes keep their section lit: /practice/two-sum is still Practice.
  return !!pathname && [href, ...aliases].some((path) => pathname === path || (path !== "/" && pathname.startsWith(`${path}/`)));
}

/** Rewind is only a place in the list, except in season (15 December to 15 January): then it carries its year and its tape is gold. */
export function useNavGroups() {
  const year = useRewindYear();
  if (!year) return NAV_GROUPS;
  return NAV_GROUPS.map((group) => ({
    ...group,
    places: group.places.map((p) => (p.href === "/rewind" ? { ...p, name: `${year} Rewind`, gold: true } : p)),
  }));
}

export function Sidebar({ onSearchOpen }: SidebarProps) {
  const pathname = usePathname();
  const groups = useNavGroups();
  const { profile, user, signOut } = useAuth();
  const { incomingChallenges, squadName, sheets, streak } = useShellCounts();
  const [isDossierOpen, setIsDossierOpen] = useState(false);

  const displayName =
    profile?.username || user?.email?.split("@")[0] || "Squad Member";
  const displayHandle = (profile?.username || displayName)
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "");

  // All eleven places fit a small laptop's window without scrolling: rows are shorter there.
  const tab = (place: NavPlace) => {
    const isActive = isNavActive(pathname, place);
    const Icon = place.icon;
    const count = place.href === "/challenges" ? incomingChallenges : 0;
    return (
      <Link
        key={place.href}
        href={place.href}
        aria-current={isActive ? "page" : undefined}
        title={place.name}
        data-tour={`nav-${place.href.slice(1)}`}
        className="index-tab group h-9 pl-3 pr-4 text-[15px] font-medium leading-5 max-lg:h-11 max-lg:justify-center max-lg:pl-0 max-lg:pr-3 lg:[@media(max-height:760px)]:h-8"
      >
        <Icon
          className={cn(
            "h-5 w-5",
            isActive ? "text-text-primary" : "text-text-tertiary group-hover:text-text-secondary",
            place.gold && "[--ink:var(--primary)]"
          )}
        />
        <span className="sidebar-label">{place.name}</span>
        {count > 0 && (
          <span
            className="sidebar-label ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full border border-hairline bg-surface-overlay px-1.5 text-[11px] font-medium text-text-primary tnum"
            aria-label={`${count} open for you`}
          >
            {count}
          </span>
        )}
      </Link>
    );
  };

  return (
    <>
      <div className="flex h-full w-full select-none flex-col justify-between">
        <div className="flex min-h-0 flex-col overflow-y-auto px-3 pt-5 scrollbar-none">
          <Link
            href="/home"
            className="group/mark mb-4 flex shrink-0 items-center gap-[9px] px-3 max-lg:px-2"
            aria-label="Mahayuddh home"
          >
            <LogoMark className="h-6 w-6" />
            <span className="sidebar-label font-display text-lg font-[650] tracking-[-0.02em] text-text-primary">
              Mahayuddh
            </span>
          </Link>

          <button
            type="button"
            onClick={onSearchOpen}
            className="group mb-3 flex h-9 w-full shrink-0 items-center justify-between rounded-md border border-hairline-strong bg-surface px-3 text-text-secondary transition-colors hover:text-text-primary"
            aria-label="Search"
            data-tour="search-sidebar"
          >
            <span className="flex items-center gap-2.5">
              <Search
                className="h-4 w-4 text-text-tertiary transition-colors group-hover:text-text-secondary"
                strokeWidth={1.5}
              />
              <span className="sidebar-search-text text-sm font-medium leading-none">Search</span>
            </span>
            <kbd className="sidebar-search-text flex h-5 items-center rounded-xs border border-hairline bg-surface-overlay px-1.5 tnum text-[11px] font-medium leading-none text-text-tertiary">
              ⌘K
            </kbd>
          </button>

          <nav aria-label="Primary">
            {tab(HOME)}
            {groups.map((group) => (
              <div
                key={group.name}
                role="group"
                aria-label={group.name}
                className="mt-3 flex flex-col gap-0.5 max-lg:mt-2 max-lg:border-t max-lg:border-hairline-strong max-lg:pt-2 lg:[@media(max-height:760px)]:mt-1.5 lg:[@media(max-height:760px)]:gap-0"
              >
                <div aria-hidden className="sidebar-label px-3 pb-0.5 text-xs font-medium text-text-tertiary">
                  {group.name}
                </div>
                {group.places.map(tab)}
              </div>
            ))}
          </nav>

          <div className="sidebar-sheets pb-3">
            <div className="mb-2 mt-6 px-3 text-xs font-medium text-text-tertiary">
              Sheets
            </div>
            <nav className="flex flex-col gap-0.5" aria-label="Sheets">
              {sheets.map((s) => {
                const href = `/sheets/${s.slug}`;
                const isActive = pathname === href;
                const pct =
                  s.progress && s.progress.total > 0
                    ? Math.round((s.progress.solved / s.progress.total) * 100)
                    : null;
                return (
                  <Link
                    key={s.slug}
                    href={href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "index-tab h-9 justify-between pl-3 pr-4 text-sm leading-5"
                    )}
                  >
                    <span className="truncate">{s.title}</span>
                    {pct !== null && (
                      <span className="text-[11px] text-text-tertiary tnum">{pct}%</span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="border-t border-hairline-strong p-3">
          <button
            type="button"
            onClick={() => setIsDossierOpen(true)}
            className="group w-full rounded-md p-2 text-left transition-colors hover:bg-surface-overlay max-lg:px-1"
            title="Open your dossier"
            data-tour="you-card"
          >
            <span className="mb-2 flex items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-2.5">
                <Avatar name={displayName} src={profile?.avatar_url} size="md" className="border border-hairline" />
                <span className="sidebar-user-meta flex min-w-0 flex-col">
                  <span className="truncate text-[13px] font-semibold leading-tight text-text-primary transition-colors group-hover:text-primary-hover">
                    {displayName}
                  </span>
                  <span className="truncate text-[11px] leading-tight text-text-tertiary">
                    @{displayHandle}
                    {squadName ? ` · ${squadName}` : ""}
                  </span>
                </span>
              </span>
              {streak && (
                <StreakChip
                  count={streak.current}
                  alive={streak.solvedToday}
                  title={`${streak.current}-day streak · best ${streak.best}`}
                  className="sidebar-user-meta"
                />
              )}
            </span>
            {streak && (streak.solvedToday || streak.current > 0) && (
              <span className="sidebar-user-meta flex items-center gap-1.5 border-t border-hairline px-0.5 pt-1.5 text-[11px] text-text-tertiary">
                <span
                  className={cn(
                    "h-1.5 w-1.5 shrink-0 rounded-full border border-primary/70",
                    streak.solvedToday && "bg-primary"
                  )}
                  aria-hidden
                />
                <span className="truncate">
                  {streak.solvedToday ? "Solved today" : `Solve today to keep ${streak.current}`}
                </span>
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => signOut()}
            aria-label="Sign out"
            className="mt-1 flex h-8 w-full items-center gap-2 rounded-md px-2.5 text-xs text-text-tertiary transition-colors hover:bg-surface-raised hover:text-text-primary max-lg:justify-center"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span className="sidebar-label">Sign out</span>
          </button>
        </div>
      </div>

      <UserStatsDossierModal
        isOpen={isDossierOpen}
        onClose={() => setIsDossierOpen(false)}
        profile={profile}
      />
    </>
  );
}
