"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";

/** Supabase sends one confirmation email a minute to an address. */
const WAIT_MS = 60_000;

/** Shown once the first email has gone out, so it opens with the wait running. */
export function SendAgain({ onSend }: { onSend: () => Promise<void> }) {
  const [now, setNow] = useState(() => Date.now());
  const [until, setUntil] = useState(now + WAIT_MS);
  const [sending, setSending] = useState(false);
  const left = Math.max(0, Math.ceil((until - now) / 1000));

  // Reads the clock, because a page left for the inbox stops counting.
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const send = async () => {
    setSending(true);
    await onSend();
    setSending(false);
    setNow(Date.now());
    setUntil(Date.now() + WAIT_MS);
  };

  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
      <Button variant="secondary" className="min-h-[44px]" onClick={() => void send()} disabled={left > 0} loading={sending}>
        Send it again
      </Button>
      {left > 0 && <span className="text-sm tnum">Wait {left} seconds</span>}
    </div>
  );
}
