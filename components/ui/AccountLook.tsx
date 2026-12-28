"use client";

import { useEffect, useState } from "react";
import { lookFor } from "@/lib/data/siteAccounts";
import { readHandle, type ConnectSite } from "@/lib/siteAccounts";
import { cn } from "@/lib/utils";

/** Long enough that a name typed without stopping is one search. */
const STOPPED_TYPING_MS = 600;

/**
 * The line under a username box that says whether that account exists, once
 * they stop typing. Only a help: when a site is slow or there were too many
 * searches it says nothing, and the button still works.
 * Its room is kept, two lines on a phone, so the button never moves under a thumb.
 */
export function AccountLook({ id, site, typed, className }: { id: string; site: ConnectSite | "leetcode"; typed: string; className?: string }) {
  const [seen, setSeen] = useState<{ name: string; missing: boolean; text: string } | null>(null);
  const name = site === "leetcode" ? (typed.trim().length > 2 ? typed.trim() : null) : readHandle(site, typed);

  useEffect(() => {
    if (!name) return;
    const older = new AbortController();
    const wait = setTimeout(async () => {
      const answer = await lookFor(site, name, older.signal);
      if (!older.signal.aborted) setSeen({ name, ...answer });
    }, STOPPED_TYPING_MS);
    return () => {
      clearTimeout(wait);
      older.abort();
    };
  }, [site, name]);

  const known = name !== null && seen?.name === name ? seen : null;
  return (
    <p id={id} role="status" className={cn("mt-1.5 min-h-10 wrap-break-word text-sm leading-5 sm:min-h-5", known?.missing ? "text-error" : "text-text-secondary", className)}>
      {name && (known ? known.text : "Looking…")}
    </p>
  );
}
