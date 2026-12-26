"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import type { Rewind, SquadRewind } from "@/lib/rewind";
import { REWIND_SEEN } from "@/hooks/useRewindYear";
import { parseNonNegativeInt, useStoredState } from "@/hooks/useStoredState";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { Book, useReducedMotion, useTurning, type Spread } from "./Book";
import { Cover } from "./Cover";
import { personalSpreads } from "./pages";
import { SavePicture } from "./SavePicture";
import { BEAT, Score } from "./sound";
import { squadSpreads } from "./squadPages";
import s from "./rewind.module.css";

export const gold =
  "inline-flex h-12 items-center justify-center gap-2 rounded-md bg-primary px-6 text-base font-semibold text-on-primary transition-colors hover:bg-primary-hover active:bg-primary-pressed";
export const quiet =
  "inline-flex h-11 items-center justify-center rounded-md px-3 text-[15px] font-medium text-text-secondary transition-colors hover:text-text-primary";
const round = "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-surface-overlay hover:text-text-primary";
const icon = { className: "h-5 w-5", strokeWidth: 1.75 } as const;

interface ShowProps {
  spreads: Spread[];
  name: string;
  year: number;
  closeHref: string;
  /** A quiet line under the buttons on the closed notebook. */
  onCover?: React.ReactNode;
  /** The gold button under the report card. */
  under?: React.ReactNode;
  /** Runs when the report card is reached. */
  onReport?: () => void;
}

const NONE: ReadonlySet<number> = new Set();
const CLOSED = { at: 0, start: 0, sync: 0, seen: NONE };

function RewindShow({ spreads, name, year, closeHref, onCover, under, onReport }: ShowProps) {
  const reduced = useReducedMotion();
  const last = spreads.length;
  // `start` is when the page's first beat falls; `sync` is how far off that was when it was turned to.
  const [page, setPage] = useState(CLOSED);
  const [run, setRun] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [sound, setSound] = useState(true);
  const { at } = page;
  const spread = spreads[at - 1];
  const bar = useRef<HTMLSpanElement>(null);

  const [score] = useState(() => new Score());
  useEffect(() => () => score.end(), [score]);

  const turn = useCallback(
    (to: number) => {
      if (to === at) return;
      const start = score.page(spreads[to - 1].key);
      setPage((p) => {
        const seen = new Set(p.seen);
        if (p.at) seen.add(p.at);
        // Paused, nothing draws itself, so the page is simply there.
        if (!playing) seen.add(to);
        return { at: to, start, sync: start - performance.now(), seen };
      });
      if (spreads[to - 1].under) onReport?.();
    },
    [at, score, spreads, playing, onReport]
  );

  const open = (withSound: boolean) => {
    setSound(withSound);
    if (withSound) void score.sound(true);
    turn(1);
  };

  const hold = useCallback(
    (on: boolean) => {
      const gone = score.hold(on);
      if (gone) setPage((p) => ({ ...p, start: p.start + gone }));
      setPlaying(!on);
    },
    [score]
  );
  // Nobody is watching a hidden tab.
  useEffect(() => {
    const onHide = () => document.hidden && at > 0 && hold(true);
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [at, hold]);

  // The page's line inks in; on the last beat the page turns, so the next one starts on the bar.
  const beats = spread?.beats ?? 0;
  useEffect(() => {
    if (!playing || reduced || !beats) return;
    let frame = 0;
    const step = () => {
      const gone = (performance.now() - page.start) / ((beats - 1) * BEAT);
      bar.current?.style.setProperty("transform", `scaleX(${Math.max(0, Math.min(1, gone))})`);
      if (gone >= 1) turn(Math.min(last, at + 1));
      else frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [at, page.start, playing, reduced, beats, last, turn]);

  const turning = useTurning(at, last, turn);

  return (
    <div className={cn(s.stage, !playing && s.held)} {...turning}>
      <h1 className="sr-only">
        {name}: {year} rewind
      </h1>
      <Book spreads={spreads} cover={<Cover key={run} name={name} year={year} />} at={at} sync={page.sync} seen={page.seen} />

      <div className={s.bar}>
        <Link href={closeHref} aria-label="Close" className={round}>
          <X {...icon} />
        </Link>
        {at > 0 && (
          <>
            <ol className={s.lines} aria-label={`Page ${at} of ${last}`}>
              {spreads.map((sp, i) => (
                <li key={sp.key}>
                  <span
                    key={`${run}-${at}`}
                    ref={i === at - 1 ? bar : undefined}
                    style={{ transform: `scaleX(${i < at - 1 || (i === at - 1 && (reduced || !sp.beats)) ? 1 : 0})` }}
                  />
                </li>
              ))}
            </ol>
            {!reduced && (
              <button type="button" onClick={() => hold(playing)} aria-label={playing ? "Pause" : "Play"} className={round}>
                {playing ? <Pause {...icon} /> : <Play {...icon} />}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setSound(!sound);
                void score.sound(!sound);
              }}
              aria-label={sound ? "Turn sound off" : "Turn sound on"}
              className={round}
            >
              {sound ? <Volume2 {...icon} /> : <VolumeX {...icon} />}
            </button>
          </>
        )}
      </div>

      {at === 0 ? (
        <div className={s.desk}>
          <button type="button" className={gold} onClick={() => open(true)}>
            Open the notebook
          </button>
          <button type="button" className={quiet} onClick={() => open(false)}>
            Open without sound
          </button>
          {onCover}
        </div>
      ) : (
        spread?.under && (
          <div className={cn(s.desk, s.deskEnd, !reduced && !page.seen.has(at) && s.deskLate)}>
            {under}
            <button
              type="button"
              className={quiet}
              onClick={() => {
                score.quiet();
                setRun((r) => r + 1);
                setPlaying(true);
                setPage(CLOSED);
              }}
            >
              Play again
            </button>
          </div>
        )
      )}
    </div>
  );
}

const link = "font-semibold text-pattern underline-offset-[3px] hover:underline";
/** What would fill in the rest of the year, said once, on the cover. */
const MISSING: Record<Rewind["leetcode"], React.ReactNode> = {
  yes: null,
  none: (
    <>
      Only your days on Mahayuddh are in it.{" "}
      <Link href="/settings#leetcode" className={link}>
        Add your LeetCode year
      </Link>
    </>
  ),
  prove: (
    <>
      Only your days on Mahayuddh are in it.{" "}
      <Link href="/settings#leetcode" className={link}>
        Prove your LeetCode name
      </Link>
    </>
  ),
  failed: "LeetCode didn't answer, so its days are missing. Try again in a few minutes.",
};

export function MyRewind({ data }: { data: Rewind }) {
  const spreads = useMemo(
    () =>
      personalSpreads(
        data,
        <Link href="/home" className={gold}>
          Solve today&apos;s question
        </Link>
      ),
    [data]
  );
  const missing = MISSING[data.leetcode];
  const [, setSeen] = useStoredState(REWIND_SEEN, 0, parseNonNegativeInt);
  useEffect(() => track("rewind_opened"), []);
  return (
    <RewindShow
      spreads={spreads}
      name={data.name}
      year={data.year}
      closeHref="/home"
      onCover={missing && <p className={s.missing}>{missing}</p>}
      under={<SavePicture year={data.year} />}
      onReport={() => setSeen(data.year)}
    />
  );
}

export function OurRewind({ data }: { data: SquadRewind }) {
  const spreads = useMemo(
    () =>
      squadSpreads(
        data,
        <Link href="/challenges" className={gold}>
          Challenge a friend
        </Link>
      ),
    [data]
  );
  return <RewindShow spreads={spreads} name={data.name} year={data.year} closeHref="/squad" />;
}

/** The same closed notebook, before anyone's name is on it. */
export function ClosedNotebook() {
  return (
    <div className={s.stage} aria-busy="true">
      <p className="sr-only" role="status">
        Getting the notebook ready
      </p>
      <Book spreads={[]} cover={<Cover ready={false} />} at={0} sync={0} seen={NONE} />
    </div>
  );
}
