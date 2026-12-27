"use client";

import React, { useState } from "react";
import Link from "next/link";
import { LogoMark } from "@/components/landing/Brand";
import { usePathname } from "next/navigation";
import { X, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/providers/AuthProvider";
import { Avatar } from "@/components/ui/Avatar";
import { ruled } from "@/components/ui/Paper";
import { useShellCounts } from "./useShellCounts";
import { openQuestionPicker } from "@/lib/questionPicker";
import { HOME, isNavActive, useNavGroups, type NavPlace } from "./Sidebar";

/**
 * Mobile S2 drawer: the whole menu, in the same groups as the sidebar, with
 * your squad's name and yours beside their places. Below it are the things
 * that aren't places in the menu: choosing a question, stuck requests, sheets,
 * settings and sign out.
 */
export function MobileDrawer({ onClose }: { onClose: () => void }) {
  const pathname = usePathname();
  const { profile, user, signOut } = useAuth();
  const { incomingChallenges, squadName, squadMemberCount, sheets } = useShellCounts();
  const [sheetsOpen, setSheetsOpen] = useState(true);
  const groups = useNavGroups();

  const displayName = profile?.username || user?.email?.split("@")[0] || "Squad Member";
  const members = squadMemberCount === null ? "" : `, ${squadMemberCount} ${squadMemberCount === 1 ? "member" : "members"}`;
  const notes: Record<string, string | null> = { "/squad": squadName && squadName + members, "/profile": displayName };

  const row = "flex min-h-[48px] items-center justify-between gap-3 px-4 text-[15px] font-semibold text-text-primary hover:bg-surface-raised";

  const place = (p: NavPlace) => {
    const Icon = p.icon;
    return (
      <Link
        key={p.href}
        href={p.href}
        onClick={onClose}
        aria-current={isNavActive(pathname, p) ? "page" : undefined}
        className="group flex min-h-[44px] items-center gap-3 px-4 py-1.5 text-[15px] font-semibold leading-5 text-text-primary hover:bg-surface-raised aria-[current=page]:bg-primary-tint"
      >
        <Icon className={cn("h-6 w-6 text-text-tertiary group-aria-[current=page]:text-text-primary", p.gold && "[--ink:var(--primary)]")} />
        <span className="min-w-0 flex-1">
          {p.name}
          {notes[p.href] && <span className="block truncate text-sm font-normal text-text-secondary">{notes[p.href]}</span>}
        </span>
        {p.href === "/profile" && <Avatar name={displayName} src={profile?.avatar_url} size="md" />}
        {p.href === "/challenges" && incomingChallenges > 0 && (
          <span className="rounded-xs bg-primary-tint px-1 text-sm tnum">{incomingChallenges} new</span>
        )}
      </Link>
    );
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-hairline-strong py-3 pl-4 pr-2">
        <Link href="/home" className="group/mark flex min-h-[44px] items-center gap-[9px]" onClick={onClose}>
          <LogoMark className="h-6 w-6" />
          <span className="font-display text-lg font-[650] tracking-[-0.02em] text-text-primary">
            Mahayuddh
          </span>
        </Link>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="flex h-11 w-11 items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-surface-raised hover:text-text-primary"
        >
          <X className="h-5 w-5" strokeWidth={1.5} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <nav className="pb-2" aria-label="Menu">
          {place(HOME)}
          {groups.map((group) => (
            <div key={group.name} role="group" aria-label={group.name} className="mt-1 border-t border-hairline pt-2">
              <div aria-hidden className="px-4 text-xs font-medium leading-5 text-text-tertiary">
                {group.name}
              </div>
              {group.places.map(place)}
            </div>
          ))}
        </nav>

        <div className="divide-y divide-hairline border-y border-hairline-strong">
          {/* The header's button is hidden on phones; this is the way in from any page. */}
          <button
            type="button"
            onClick={() => {
              onClose();
              openQuestionPicker();
            }}
            className={cn(row, "w-full")}
          >
            Choose a question
          </button>
          <Link
            href="/stuck"
            onClick={onClose}
            aria-current={pathname === "/stuck" ? "page" : undefined}
            className={cn(row, "aria-[current=page]:bg-primary-tint")}
          >
            Stuck requests
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setSheetsOpen((v) => !v)}
          aria-expanded={sheetsOpen}
          className={cn(row, "w-full")}
        >
          Sheets
          <ChevronDown
            className={cn("h-4 w-4 text-text-tertiary transition-transform", !sheetsOpen && "-rotate-90")}
            strokeWidth={1.5}
          />
        </button>
        {sheetsOpen && (
          <nav className={cn(ruled, "border-t border-hairline")} aria-label="Sheets">
            {sheets.map((s) => {
              const pct =
                s.progress && s.progress.total > 0
                  ? Math.round((s.progress.solved / s.progress.total) * 100)
                  : null;
              return (
                <Link
                  key={s.slug}
                  href={`/sheets/${s.slug}`}
                  onClick={onClose}
                  className="flex min-h-[44px] items-center justify-between gap-3 pl-8 pr-4 text-sm text-text-secondary hover:bg-surface-raised hover:text-text-primary"
                >
                  <span className="truncate">{s.title}</span>
                  {pct !== null && <span className="text-sm text-text-tertiary tnum">{pct}%</span>}
                </Link>
              );
            })}
          </nav>
        )}
      </div>

      <div className={cn(ruled, "border-t border-hairline-strong pb-[env(safe-area-inset-bottom)]")}>
        <Link href="/settings" onClick={onClose} className={row}>
          Settings
        </Link>
        <button type="button" onClick={() => signOut()} className={cn(row, "w-full")}>
          Sign out
        </button>
      </div>
    </div>
  );
}
