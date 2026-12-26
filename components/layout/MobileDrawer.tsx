"use client";

import React, { useState } from "react";
import Link from "next/link";
import { LogoMark } from "@/components/landing/Brand";
import { usePathname } from "next/navigation";
import { X, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRewindYear } from "@/hooks/useRewindYear";
import { useAuth } from "@/components/providers/AuthProvider";
import { Avatar } from "@/components/ui/Avatar";
import { ruled } from "@/components/ui/Paper";
import { useShellCounts } from "./useShellCounts";
import { openQuestionPicker } from "@/lib/questionPicker";
import { isNavActive } from "./Sidebar";

/**
 * Mobile S2 drawer. The four primary sections live in the bottom tab bar, so
 * the drawer carries everything else: who you are, your squad, the secondary
 * sections, sheets, settings and sign out.
 */
export function MobileDrawer({ onClose }: { onClose: () => void }) {
  const pathname = usePathname();
  const { profile, user, signOut } = useAuth();
  const { incomingChallenges, squadName, squadMemberCount, sheets } = useShellCounts();
  const [sheetsOpen, setSheetsOpen] = useState(true);

  const rewindYear = useRewindYear();
  const displayName = profile?.username || user?.email?.split("@")[0] || "Squad Member";

  const items = [
    ...(rewindYear ? [{ name: `${rewindYear} Rewind`, href: "/rewind" }] : []),
    { name: "Challenges", href: "/challenges", count: incomingChallenges },
    { name: "Leaderboard", href: "/leaderboard" },
    { name: "Notebook", href: "/notebook" },
    { name: "Stuck requests", href: "/stuck" },
  ];

  const row = "flex min-h-[48px] items-center justify-between gap-3 px-4 text-[15px] font-semibold text-text-primary hover:bg-surface-raised";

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
        <div className={cn(ruled, "border-b border-hairline-strong")}>
          <Link href="/profile" onClick={onClose} className="flex items-center gap-3 px-4 py-3 hover:bg-surface-raised">
            <Avatar name={displayName} src={profile?.avatar_url} size="lg" />
            <span className="min-w-0">
              <span className="block truncate text-[15px] font-semibold text-text-primary">{displayName}</span>
              <span className="block truncate text-sm text-text-secondary">
                @{profile?.username ?? displayName}
              </span>
            </span>
          </Link>
          {squadName && (
            <Link href="/squad" onClick={onClose} className="block px-4 py-3 hover:bg-surface-raised">
              <span className="block truncate text-[15px] font-semibold text-text-primary">{squadName}</span>
              {squadMemberCount !== null && (
                <span className="block text-sm text-text-secondary tnum">
                  {squadMemberCount} {squadMemberCount === 1 ? "member" : "members"}
                </span>
              )}
            </Link>
          )}
        </div>

        <nav className={cn(ruled, "border-b border-hairline-strong")} aria-label="More">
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
          {items.map((item) => {
            const active = isNavActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={active ? "page" : undefined}
                className={cn(row, active && "bg-primary-tint hover:bg-primary-tint")}
              >
                <span>{item.name}</span>
                {item.count ? <span className="rounded-xs bg-primary-tint px-1 text-sm tnum">{item.count} new</span> : null}
              </Link>
            );
          })}
        </nav>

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
        <Link href="/profile" onClick={onClose} className={row}>
          Settings
        </Link>
        <button type="button" onClick={() => signOut()} className={cn(row, "w-full")}>
          Sign out
        </button>
      </div>
    </div>
  );
}
