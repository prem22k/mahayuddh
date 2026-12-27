"use client";

import React, { useEffect, useEffectEvent, useRef, useState } from "react";
import { toast } from "@/components/ui/Toast";
import { dataErrorMessage } from "@/lib/data/errors";
import { cn } from "@/lib/utils";

/** How long to hold. The fill's `duration-700` is the same number. */
const HOLD_MS = 700;

/**
 * Deletes something small and personal: press and hold until the red has filled
 * the button. Letting go, sliding off or scrolling takes it back. Where the
 * consequence needs a sentence (leaving a squad), use a confirm instead.
 */
export function HoldButton({
  ask,
  done,
  onHeld,
  disabled,
  className,
}: {
  /** The question for a click with no press behind it: a screen reader or voice control. */
  ask: string;
  /** What to say afterwards. */
  done: string;
  onHeld: () => Promise<void>;
  disabled?: boolean;
  className?: string;
}) {
  const [holding, setHolding] = useState(false);
  const [busy, setBusy] = useState(false);
  const downAt = useRef(0);
  const upAt = useRef(-Infinity);
  const stop = () => setHolding(false);

  const run = async () => {
    setBusy(true);
    try {
      await onHeld();
      toast(done);
    } catch (err) {
      toast(dataErrorMessage(err, "Couldn't delete that. Try again."));
    } finally {
      setBusy(false);
    }
  };

  // The timer decides, never the end of the fill: with motion off there is no fill.
  const held = useEffectEvent(() => {
    setHolding(false);
    void run();
  });
  useEffect(() => {
    if (!holding) return;
    const timer = setTimeout(held, HOLD_MS);
    window.addEventListener("scroll", stop, { capture: true, passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", stop, { capture: true });
    };
  }, [holding]);

  const isKey = (e: React.KeyboardEvent) => e.key === "Enter" || e.key === " ";
  const label = busy ? "Deleting" : holding ? "Keep holding" : "Hold to delete";

  return (
    <button
      type="button"
      disabled={disabled}
      aria-busy={busy}
      data-filling={holding || busy || undefined}
      onPointerDown={(e) => {
        if (e.button !== 0 || busy) return;
        // A finger keeps its first target, so without this sliding off is never noticed.
        if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
        downAt.current = e.timeStamp;
        setHolding(true);
      }}
      onPointerUp={(e) => {
        // Screen readers send a whole press in no time at all. A finger can't.
        if (e.timeStamp - downAt.current > 40) upAt.current = e.timeStamp;
        stop();
      }}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onBlur={stop}
      onKeyDown={(e) => {
        if (!isKey(e)) return;
        e.preventDefault();
        if (!e.repeat && !busy) setHolding(true);
      }}
      onKeyUp={(e) => {
        if (!isKey(e)) return;
        e.preventDefault();
        stop();
      }}
      onContextMenu={(e) => holding && e.preventDefault()}
      onClick={(e) => {
        const wasPress = e.timeStamp - upAt.current < 500;
        if (!wasPress && !busy && window.confirm(ask)) void run();
      }}
      className={cn(
        "group relative inline-grid min-h-[44px] shrink-0 cursor-pointer touch-manipulation select-none place-items-center overflow-hidden rounded-md px-3 text-sm font-semibold leading-5 text-error transition-colors [-webkit-touch-callout:none] hover:bg-error-tint disabled:cursor-not-allowed disabled:text-text-disabled md:min-h-10",
        className
      )}
    >
      {/* The longest label keeps the button from changing width under the finger. */}
      <span aria-hidden className="invisible col-start-1 row-start-1">
        Hold to delete
      </span>
      <span className="col-start-1 row-start-1">{label}</span>
      {/* The same words again in paper colour, so each letter turns as the red passes it. */}
      <span
        aria-hidden
        className="absolute inset-0 grid place-items-center bg-error text-surface transition-[clip-path] duration-200 ease-out [clip-path:inset(0_100%_0_0)] group-data-filling:duration-700 group-data-filling:ease-linear group-data-filling:[clip-path:inset(0)] motion-reduce:hidden"
      >
        {label}
      </span>
    </button>
  );
}
