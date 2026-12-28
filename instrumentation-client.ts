import posthog from "posthog-js";
import { plainEvent, recording } from "@/lib/posthog/browser";
import { posthogConfig } from "@/lib/posthog/config";
import { watchRequests } from "@/lib/posthog/failures";

/**
 * PostHog in the browser (Next.js runs this before the app hydrates): errors,
 * page views and screen recordings.
 *
 * Only errors are on from here: crashes, and requests of ours that fail. components/providers/usePostHog.ts turns on the
 * rest once it knows who is here and that the privacy page has told them.
 * lib/posthog/browser.ts takes private text and addresses out of all of it.
 * Remembered in browser storage, so one person is not counted twice; no cookie.
 * Without NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN / _HOST this does nothing.
 */
const cfg = posthogConfig();
if (cfg) {
  posthog.init(cfg.token, {
    api_host: cfg.host,
    defaults: "2026-05-30",
    capture_exceptions: true,
    autocapture: false,
    capture_pageview: false,
    capture_pageleave: false,
    // The project's own settings can turn these on; the privacy page doesn't mention them.
    capture_heatmaps: false,
    capture_dead_clicks: false,
    capture_performance: false,
    enable_recording_console_log: false,
    disable_session_recording: true,
    session_recording: recording,
    disable_surveys: true,
    persistence: "localStorage",
    person_profiles: "identified_only",
    before_send: (event) => event && plainEvent(event),
  });
  watchRequests();
}
