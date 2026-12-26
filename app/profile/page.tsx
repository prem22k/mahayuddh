"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { ProfileSkeleton } from "@/components/skeletons/ProfileSkeleton";
import { YouPanel } from "@/components/settings/YouPanel";
import { PracticePanel } from "@/components/settings/PracticePanel";
import { NotificationsPanel } from "@/components/settings/NotificationsPanel";
import { PrivacyPanel } from "@/components/settings/PrivacyPanel";
import { AccountPanel } from "@/components/settings/AccountPanel";
import { sheetPad } from "@/components/ui/Paper";
import { cn } from "@/lib/utils";

const TABS = [
  ["you", "You"],
  ["practice", "Practice"],
  ["notifications", "Notifications"],
  ["privacy", "Privacy"],
  ["account", "Account"],
] as const;
type Tab = (typeof TABS)[number][0];

/** Section ids other pages link to, and the tab each one is on. */
const HASH_TAB: Record<string, Tab> = {
  overview: "you",
  squads: "you",
  practice: "practice",
  leetcode: "practice",
  sites: "practice",
  notifications: "notifications",
  privacy: "privacy",
  account: "account",
};

function tabFromAddress(): Tab {
  const q = new URLSearchParams(window.location.search);
  const named = TABS.find(([t]) => t === q.get("tab"))?.[0];
  if (named) return named;
  if (q.has("delete") || q.has("linked") || q.has("link_error")) return "account";
  return HASH_TAB[window.location.hash.slice(1)] ?? "you";
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <Settings />
    </Suspense>
  );
}

function Settings() {
  const { loading: authLoading } = useAuth();
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<Tab>("you");

  // searchParams also changes on a hash-only link, e.g. /profile#leetcode from the solving bar.
  useEffect(() => {
    setTab(tabFromAddress());
  }, [searchParams]);

  useEffect(() => {
    // Phones scroll the tab strip, so bring the open tab into sight.
    document.getElementById(`tab-${tab}`)?.scrollIntoView({ block: "nearest", inline: "nearest" });
    const id = window.location.hash.slice(1);
    // Only sections below the top of their tab need scrolling to.
    if (!authLoading && ["squads", "practice", "sites"].includes(id)) {
      document.getElementById(id)?.scrollIntoView({ block: "start" });
    }
  }, [authLoading, tab]);

  // Until auth resolves the page has no profile, and would draw "You" and
  // "LeetCode not connected" for a beat.
  if (authLoading) return <ProfileSkeleton />;

  const open = (next: Tab) => {
    setTab(next);
    window.history.replaceState(null, "", `?tab=${next}`);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = TABS[(TABS.findIndex(([t]) => t === tab) + step + TABS.length) % TABS.length][0];
    open(next);
    document.getElementById(`tab-${next}`)?.focus();
  };

  const panels: Record<Tab, React.ReactNode> = {
    you: <YouPanel onPractice={() => open("practice")} />,
    practice: <PracticePanel />,
    notifications: <NotificationsPanel />,
    privacy: <PrivacyPanel />,
    account: <AccountPanel />,
  };

  return (
    <div className="mx-auto max-w-[1040px] pb-8 md:pb-16">
      <h1 className="font-display text-[28px] font-semibold leading-[34px] tracking-[-0.015em] text-text-primary md:text-[34px] md:leading-[41px]">
        Profile and settings
      </h1>
      <div className="mt-5 rounded-lg border border-hairline-strong bg-surface shadow-lifted lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
        <div
          role="tablist"
          aria-label="Settings"
          onKeyDown={onKeyDown}
          className="flex gap-2 overflow-x-auto border-b border-hairline px-4 py-2 scrollbar-none sm:px-8 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:rounded-l-lg lg:border-b-0 lg:border-r lg:border-hairline-strong lg:bg-surface-raised lg:py-6 lg:pl-4 lg:pr-0"
        >
          {TABS.map(([value, label]) => {
            const on = value === tab;
            return (
              <button
                key={value}
                type="button"
                role="tab"
                id={`tab-${value}`}
                aria-selected={on}
                aria-controls={`panel-${value}`}
                tabIndex={on ? 0 : -1}
                onClick={() => open(value)}
                className={cn(
                  "flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-full border px-4 text-left text-sm leading-5 transition-colors lg:rounded-r-none lg:rounded-l-md lg:px-3",
                  on
                    ? "border-hairline-strong bg-surface-overlay font-semibold text-text-primary lg:-mr-px lg:border-r-surface lg:bg-surface"
                    : "border-hairline text-text-secondary hover:text-text-primary lg:border-transparent lg:hover:bg-surface-overlay"
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
        {/* Every panel stays mounted: connect results and ?delete=1 are read on mount. */}
        {TABS.map(([value]) => (
          <div
            key={value}
            role="tabpanel"
            id={`panel-${value}`}
            aria-labelledby={`tab-${value}`}
            hidden={value !== tab}
            className={cn("min-w-0", sheetPad, "lg:px-10")}
          >
            {panels[value]}
          </div>
        ))}
      </div>
    </div>
  );
}
