"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { pushPermissionState, requestPushPermission } from "@/lib/pushPermission";

/**
 * First-solve push prompt (Wave D growth).
 *
 * Product copy only: it appears once, after a solve, and borrows the bell's
 * permission flow (requestPushPermission) rather than building its own. The
 * grant itself is already counted as notification_push_toggled, so this
 * component fires no analytics of its own.
 */

const SEEN_KEY = "mahayuddh.first_solve_push_prompt";

export function FirstSolvePushPrompt() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(SEEN_KEY) && pushPermissionState() === "default") {
        setVisible(true);
      }
    } catch {
      // Storage unavailable: stay hidden rather than nagging every visit.
    }
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(SEEN_KEY, "1");
    } catch {
      // ignore
    }
    setVisible(false);
  };

  return (
    <section
      className="flex flex-col gap-3 border-y border-hairline-strong py-4 sm:flex-row sm:items-center"
      aria-label="Turn on push alerts"
    >
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold leading-6 text-text-primary">
          First question solved. Want to hear about the next challenge?
        </p>
        <p className="text-sm leading-5 text-text-secondary">
          Turn on push alerts and your squad&apos;s challenges arrive on your phone.
          The bell up top can switch them off any time.
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <Button variant="secondary" className="max-md:h-11" onClick={() => void requestPushPermission().then(dismiss)}>
          Turn on alerts
        </Button>
        <Button variant="ghost" className="max-md:h-11" onClick={dismiss}>
          Not now
        </Button>
      </div>
    </section>
  );
}
