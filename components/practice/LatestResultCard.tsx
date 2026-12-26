"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { VerifiedBadge, SelfReportedBadge } from "@/components/ui/Badge";
import { formatDuration } from "@/lib/format";
import type { Battle, TriState } from "@/types/database";

/** `514` -> `"8m 34s"`: improvement deltas read as a span, not a clock. */
export function fmtDelta(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  if (m === 0) return `${r}s`;
  return r === 0 ? `${m}m` : `${m}m ${r}s`;
}

const quietLink =
  "inline-flex min-h-[44px] items-center gap-1 text-[15px] font-semibold leading-6 text-pattern underline-offset-[3px] hover:underline";

/**
 * The top of the question page: what to do next. A finished solve shows its
 * time, a failed try asks you to go again, and otherwise you start the timer.
 * Only one gold button per state.
 */
export function LatestResultCard({
  latest,
  status,
  bestSec,
  prevSec,
  verified,
  tries,
  stats,
  copied,
  running,
  leetcodeHref,
  tools,
  onStart,
  onExplain,
  onChallenge,
  onCompare,
  onShare,
  onHint,
}: {
  latest: Battle | null;
  status: TriState;
  bestSec: number | null;
  /** Second-best solved time: the "before" in a personal-best delta. */
  prevSec: number | null;
  verified: boolean;
  tries: number;
  /** Quiet counts line; zero items are dropped by the caller. */
  stats: string[];
  copied: boolean;
  /** This question is the one being timed now. */
  running: boolean;
  leetcodeHref: string;
  /** Bookmark and the more-actions menu. */
  tools: React.ReactNode;
  onStart: () => void;
  onExplain: () => void;
  onChallenge: () => void;
  onCompare: () => void;
  onShare: () => void;
  onHint: () => void;
}) {
  const finished = latest && (latest.outcome === "solved" || latest.outcome === "failed");
  const solved = finished && latest.outcome === "solved";
  const time = latest ? formatDuration(latest.duration_sec) : null;
  const isBest = Boolean(
    solved && latest.duration_sec != null && bestSec != null && latest.duration_sec === bestSec
  );
  const date = latest
    ? new Date(latest.ended_at ?? latest.started_at).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  const heading = solved
    ? "You solved it"
    : finished
      ? "Your last try didn't work out"
      : status === "solved"
        ? "Marked as solved"
        : status === "attempted"
          ? "You've started this one"
          : "Solve it against the clock";

  const history = solved
    ? isBest && prevSec != null && latest.duration_sec != null
      ? `Your best so far, ${fmtDelta(prevSec - latest.duration_sec)} faster than your ${formatDuration(prevSec)}.`
      : !isBest && bestSec != null
        ? `Your best is ${formatDuration(bestSec)}.`
        : "Your first timed solve."
    : finished
      ? "Go again while it's fresh, or ask for a hint."
      : status === "solved"
        ? bestSec != null
          ? `Your best is ${formatDuration(bestSec)}.`
          : "Start the timer to get a time next to it."
        : status === "attempted"
          ? "Start the timer and finish it."
          : bestSec != null
            ? `Your best is ${formatDuration(bestSec)}.`
            : tries > 0
              ? "You've tried it before. Start the timer and go again."
              : "You haven't tried it yet. Start the timer to get your first time.";
  const note = running ? "Solve it on LeetCode, then come back and say how it went." : history;

  return (
    <section aria-label="What to do next" className="flex min-w-0 flex-col gap-4 px-4 py-6 sm:px-8 md:py-8">
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h2 className="type-title text-text-primary">{heading}</h2>
          {finished && date && <span className="text-sm text-text-secondary tnum">{date}</span>}
        </div>
        {finished && time && <p className="type-numeral-xl mt-2 text-text-primary">{time}</p>}
        <p className="mt-1 max-w-[56ch] text-[15px] leading-6 text-text-secondary">{note}</p>
        {(solved || status === "solved") && (
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-text-secondary">
            {verified ? <VerifiedBadge /> : <SelfReportedBadge />}
            {verified ? "Matched an accepted LeetCode submission" : "Logged without a LeetCode match"}
          </p>
        )}
        {stats.length > 0 && <p className="mt-2 text-sm text-text-secondary tnum">{stats.join(", ")}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        {solved ? (
          <>
            <Button onClick={onExplain} className="h-11 font-semibold max-sm:w-full">
              Write how you solved it
            </Button>
            <Button variant="secondary" onClick={onStart} disabled={running} className="h-11 max-sm:w-full">
              {running ? "Timer is running" : "Solve it again"}
            </Button>
          </>
        ) : (
          <Button size="lg" onClick={onStart} disabled={running} className="font-semibold max-sm:w-full">
            {running ? "Timer is running" : finished ? "Try it again" : "Start the timer and solve it"}
          </Button>
        )}
        <a href={leetcodeHref} target="_blank" rel="noopener noreferrer" className={quietLink}>
          Open on LeetCode
          <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
        </a>
        {finished && !solved && (
          <button type="button" onClick={onHint} className={quietLink}>
            Ask for a hint
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-hairline pt-3">
        <div className="flex flex-wrap items-center gap-x-5">
          {solved && (
            <>
              <button type="button" onClick={onChallenge} className={quietLink}>
                Challenge a friend
              </button>
              <button type="button" onClick={onCompare} className={quietLink}>
                Compare with your squad
              </button>
              <button type="button" onClick={onShare} className={quietLink}>
                {copied ? "Link copied" : "Copy the link"}
              </button>
            </>
          )}
        </div>
        <div className="flex items-center gap-2">{tools}</div>
      </div>
    </section>
  );
}
