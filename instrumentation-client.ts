import { plainEvent, recording } from "@/lib/posthog/browser";
import { here, postHogArrived, withPostHog } from "@/lib/posthog/client";
import { posthogConfig } from "@/lib/posthog/config";
import { watchRequests } from "@/lib/posthog/failures";

/**
 * PostHog in the browser (Next.js runs this before the app hydrates): errors,
 * page views and screen recordings. The library itself is loaded once the page
 * has loaded and is idle; what happens before that is noted and sent then.
 *
 * Only errors are on from here: crashes, and requests of ours that fail.
 * components/providers/usePostHog.ts turns on the rest once it knows who is here
 * and that the privacy page has told them. lib/posthog/browser.ts takes private
 * text and addresses out of all of it. Remembered in browser storage, so one
 * person is not counted twice; no cookie.
 * Without NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN / _HOST this does nothing.
 */
const cfg = posthogConfig();
if (cfg) {
  // Until the library is here, note what goes wrong. It hears errors by itself after that.
  const note = (error: unknown) => {
    const where = here();
    withPostHog((posthog) => posthog.captureException(error, where));
  };
  const onError = (e: ErrorEvent) => note(e.error ?? e.message);
  const onRejection = (e: PromiseRejectionEvent) => note(e.reason);
  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", onRejection);
  watchRequests();

  const load = async () => {
    const { default: posthog } = await import("posthog-js");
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
    window.removeEventListener("error", onError);
    window.removeEventListener("unhandledrejection", onRejection);
    postHogArrived(posthog);
  };
  // Blocked or offline: the page carries on without it.
  const whenIdle = () => ("requestIdleCallback" in window ? requestIdleCallback : setTimeout)(() => void load().catch(() => {}));
  if (document.readyState === "complete") whenIdle();
  else window.addEventListener("load", whenIdle, { once: true });
}
