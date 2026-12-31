"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { useStoredState } from "@/hooks/useStoredState";
import { peekSource } from "@/lib/analytics";
import { agreed, NOT_RECORDED, parseFlag } from "@/lib/posthog/browser";
import { here, withPostHog } from "@/lib/posthog/client";

/** Tells PostHog who is here, counts the pages they open and records the visit. No-op without PostHog. */
export function usePostHog(user: User | null, username: string | undefined, loading: boolean) {
  const path = usePathname();
  const [off] = useStoredState<boolean>(NOT_RECORDED, false, parseFlag);
  const id = user?.id ?? null;
  // Before sign-in a visit is counted, with nothing that says whose it is.
  const watched = !off && (!user || agreed(user.created_at));

  useEffect(() => {
    if (loading) return;
    withPostHog((posthog) => {
      if (id) {
        // Pages counted before sign-in would be tied to the account by identify().
        if (!watched && !posthog._isIdentified()) posthog.reset();
        // Errors carry the account ID either way.
        posthog.identify(id, watched && username ? { username } : undefined);
      } else if (posthog._isIdentified()) posthog.reset();
      posthog.set_config({ capture_pageleave: watched });
      if (id && watched) posthog.startSessionRecording();
      else posthog.stopSessionRecording();
    });
  }, [id, username, watched, loading]);

  useEffect(() => {
    if (loading || !watched) return;
    // WhatsApp and most apps don't say where a visit came from; our own links do (/start/whatsapp).
    const source = peekSource();
    const properties = { ...here(), ...(source?.startsWith("post:") && { utm_source: source.slice(5) }) };
    const timestamp = new Date();
    withPostHog((posthog) => posthog.capture("$pageview", properties, { timestamp }));
  }, [path, watched, loading]);
}
