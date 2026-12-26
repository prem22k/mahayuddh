"use client";

import { useEffect } from "react";
import { flushAnalytics, track } from "@/lib/analytics";
import { inAppBrowser } from "@/lib/inAppBrowser";

/** Counts one look at the front page, with the app or site it was opened from. Renders nothing. */
export function CountVisit() {
  useEffect(() => {
    // A test's browser isn't a visitor.
    if (navigator.webdriver) return;
    const from = document.referrer && new URL(document.referrer).host;
    const app = inAppBrowser(navigator.userAgent);
    track("front_page_seen", { ...(app && { app }), ...(from && from !== location.host && { from }) });
    // Sent at once: an app can close its own browser without telling the page.
    void flushAnalytics();
  }, []);
  return null;
}
