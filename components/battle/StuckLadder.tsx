"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { taught } from "@/lib/hints";
import { track } from "@/lib/analytics";
import { createStuckRequest } from "@/lib/data/stuck";
import { Button } from "@/components/ui/Button";
import { useCloseOutside } from "@/hooks/useMenu";
import {
  STUCK_LEVELS,
  LEVEL_LABEL,
  LEVEL_PROMISE,
  LEVEL_EXAMPLE,
  VISIBILITY_LABEL,
  suggestLevel,
} from "@/lib/stuckLadder";
import type { StuckLevel, StuckVisibility } from "@/types/database";

/**
 * I'm Stuck ladder (Step 18, Bible §12).
 *
 * The user picks how much help they want; that choice is a contract the
 * database enforces on the people who answer. Asking for less is the point —
 * a nudge you can act on teaches more than an answer that teaches nothing.
 */
export function StuckLadder({
  problemSlug,
  problemTitle,
  battleId,
  squadId,
  attemptCount,
  hasScratchpad,
  onClose,
}: {
  problemSlug: string;
  problemTitle: string;
  battleId?: string | null;
  squadId?: string | null;
  attemptCount?: number;
  hasScratchpad?: boolean;
  onClose: () => void;
}) {
  const [level, setLevel] = useState<StuckLevel>(
    suggestLevel(attemptCount ?? 1, Boolean(hasScratchpad))
  );
  const [visibility, setVisibility] = useState<StuckVisibility>("squad");
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [posted, setPosted] = useState(false);

  const submit = useCallback(async () => {
    setPosting(true);
    setError(null);
    const res = await createStuckRequest({
      problemSlug,
      level,
      visibility,
      battleId: battleId ?? null,
      squadId,
    });
    setPosting(false);
    if (res.ok) {
      setPosted(true);
      track("stuck_requested", { problem_slug: problemSlug, level, visibility, posted: true });
      setTimeout(onClose, 1200);
    } else {
      setError(res.error);
    }
  }, [problemSlug, level, visibility, battleId, squadId, onClose]);

  const help = taught(problemSlug);

  const box = useRef<HTMLDivElement>(null);
  useCloseOutside(box, true, onClose);
  useEffect(() => box.current?.focus(), []);

  const linkCls =
    "inline-flex min-h-[44px] items-center font-semibold text-pattern underline-offset-[3px] hover:underline md:min-h-[32px]";

  if (posted) {
    return (
      <div
        role="status"
        className="popover-panel fixed bottom-[calc(64px+12px+56px+env(safe-area-inset-bottom))] left-1/2 z-150 w-md md:bottom-24 max-w-[calc(100vw-2rem)] origin-bottom -translate-x-1/2 p-4"
      >
        <p className="text-[15px] font-semibold leading-6 text-text-primary">Asked for a {LEVEL_LABEL[level].toLowerCase()}</p>
        <p className="mt-0.5 text-sm leading-5 text-text-secondary">
          Your squad can reply at {level === "full" ? "any step" : `${level} or less`}. Keep thinking, that is the point.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={box}
      id="stuck"
      tabIndex={-1}
      role="dialog"
      aria-label={`Stuck on ${problemTitle}`}
      className="popover-panel outline-none fixed bottom-[calc(64px+12px+56px+env(safe-area-inset-bottom))] left-1/2 z-150 flex max-h-[calc(100dvh-13rem)] w-md md:bottom-24 md:max-h-[calc(100dvh-8rem)] max-w-[calc(100vw-2rem)] origin-bottom -translate-x-1/2 flex-col"
    >
      <div className="flex shrink-0 items-start justify-between gap-3 p-4">
        <div className="min-w-0">
          <p className="type-title truncate text-text-primary">Stuck on {problemTitle}</p>
          <p className="mt-1 text-sm leading-5 text-text-secondary">
            Ask for the least help that gets you moving. Nobody may give more than you ask for.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="-mr-1.5 -mt-1.5 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-surface-overlay hover:text-text-primary"
          aria-label="Close"
        >
          <X className="h-5 w-5" strokeWidth={1.5} />
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-4">
        {help && (
          <p className="shrink-0 text-[15px] leading-6 text-text-primary">
            Try our own hints first. They open one at a time.{" "}
            <Link href={help.hints} onClick={onClose} className={linkCls}>
              Get hints
            </Link>
          </p>
        )}

        {/* Numbered steps, smallest help first. */}
        <div className="shrink-0 divide-y divide-hairline border-y border-hairline" role="group" aria-label="Help level">
          {STUCK_LEVELS.map((l, i) => {
            const selected = level === l;
            return (
              <button
                key={l}
                type="button"
                aria-pressed={selected}
                onClick={() => setLevel(l)}
                className={cn(
                  "flex w-full cursor-pointer items-start gap-3 px-2 py-3 text-left transition-colors",
                  selected ? "bg-primary-tint" : "hover:bg-surface-raised"
                )}
              >
                <span className="w-4 shrink-0 text-[15px] font-semibold leading-6 text-text-primary tnum">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold leading-6 text-text-primary">{LEVEL_LABEL[l]}</span>
                  <span className="block text-sm leading-5 text-text-secondary">{LEVEL_PROMISE[l]}</span>
                  {selected && <span className="mt-1 block font-display text-sm leading-5 text-text-secondary">For example: {LEVEL_EXAMPLE[l]}</span>}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-text-primary">Who can see this</span>
          <div role="group" aria-label="Who can see this" className="grid grid-cols-3 gap-1">
            {(["squad", "public", "anon"] as StuckVisibility[]).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={visibility === v}
                onClick={() => setVisibility(v)}
                title={VISIBILITY_LABEL[v]}
                className={cn(
                  "flex min-h-[44px] cursor-pointer items-center justify-center rounded-md px-2 text-sm font-semibold transition-colors md:min-h-[36px]",
                  visibility === v ? "bg-primary-tint text-text-primary" : "text-text-secondary hover:bg-surface-raised hover:text-text-primary"
                )}
              >
                {v === "anon" ? "Anonymous" : v === "squad" ? "My squad" : "Public"}
              </button>
            ))}
          </div>
          {visibility !== "squad" && <p className="text-sm leading-5 text-text-secondary">{VISIBILITY_LABEL[visibility]}</p>}
        </div>

        {/* Ways to learn without being handed the answer, and a way to the board. */}
        <div className="flex flex-wrap items-center gap-x-4 border-t border-hairline pt-2 text-sm">
          <Link href={`/practice/${problemSlug}`} onClick={onClose} className={linkCls}>
            Read the question again
          </Link>
          <Link href={help?.lesson ?? "/practice"} onClick={onClose} className={linkCls}>
            {help ? `Learn ${help.title}` : "Browse the patterns"}
          </Link>
          <Link href="/stuck" onClick={onClose} className={linkCls}>
            Squad requests
          </Link>
        </div>

      </div>

      {/* Outside the scrolling part, so the request can always be sent on a short screen. */}
      <div className="flex shrink-0 flex-col gap-2 border-t border-hairline p-4">
        {error && (
          <p role="alert" className="text-sm leading-5 text-error">
            {error}
          </p>
        )}
        <Button
          variant="primary"
          size="full"
          onClick={submit}
          disabled={posting}
          className="min-h-[44px] font-semibold"
        >
          {posting ? "Posting…" : `Ask for a ${LEVEL_LABEL[level].toLowerCase()}`}
        </Button>
      </div>
    </div>
  );
}
