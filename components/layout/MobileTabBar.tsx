"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useKeyboardOpen } from "@/hooks/useKeyboardOpen";
import { cn } from "@/lib/utils";
import { HOME, isNavActive, NAV_GROUPS } from "./Sidebar";

/**
 * The five a beginner needs, in the order they need them: what to do today,
 * learn it, practise it, see the test it's for, and the friends to do it with.
 * Feed isn't one: it's empty until you have a squad, and Home shows its latest.
 */
const FIVE = ["/home", "/learn", "/practice", "/companies", "/squad"];
const TABS = [HOME, ...NAV_GROUPS.flatMap((group) => group.places)].filter((place) => FIVE.includes(place.href));

export function MobileTabBar() {
  const pathname = usePathname();
  // On top of the keyboard it would cover the button under the box being typed in.
  const typing = useKeyboardOpen();

  return (
    <nav className={cn("mobile-tabbar", typing && "invisible")} aria-label="Primary">
      {TABS.map((tab) => {
        const Icon = tab.icon;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className="mobile-tab group aria-[current=page]:font-semibold aria-[current=page]:text-text-primary"
            aria-current={isNavActive(pathname, tab) ? "page" : undefined}
            data-tour={`tab-${tab.href.slice(1)}`}
          >
            <Icon className="h-6 w-6" />
            <span>{tab.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
