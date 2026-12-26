"use client";

import { useEffect } from "react";
import { flushAnalytics, isValidSlug, rememberSource, track } from "@/lib/analytics";
import { inAppBrowser } from "@/lib/inAppBrowser";

/** Counts one look at the front page, with the app or site it was opened from. Renders nothing. */
export function CountVisit() {
  useEffect(() => {
    // A test's browser isn't a visitor.
    if (navigator.webdriver) return;
    const from = document.referrer && new URL(document.referrer).host;
    const app = inAppBrowser(navigator.userAgent);
    // The post they came from, kept for the sign-up that may follow.
    const via = new URLSearchParams(location.search).get("via");
    const post = isValidSlug(via) && via;
    if (post) rememberSource(post);
    track("front_page_seen", { ...(app && { app }), ...(from && from !== location.host && { from }), ...(post && { via: post }) });
    // Sent at once: an app can close its own browser without telling the page.
    void flushAnalytics();
  }, []);
  return null;
}
