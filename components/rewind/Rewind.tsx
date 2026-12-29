"use client";

import React, { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Pause, Play, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import type { Rewind, SquadRewind } from "@/lib/rewind";
import { coverOf } from "@/components/cover/year";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { REWIND_SEEN } from "@/hooks/useRewindYear";
import { parseNonNegativeInt, useStoredState } from "@/hooks/useStoredState";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/providers/AuthProvider";
import type { YearTitle } from "@/lib/yearTitle";
import { AddLeetCode, type LookedUp } from "./AddLeetCode";
import { Book, useTurning, type Spread } from "./Book";
import { Cover } from "./Cover";
import { Finale, getReady, type Colours, type Ending } from "./Finale";
import { personalSpreads } from "./pages";
import { BEAT, Score } from "./sound";
import { squadSpreads } from "./squadPages";
import { Workshop } from "./Workshop";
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
  /** The main button on the closed notebook, when opening it isn't the first thing to do. */
  first?: React.ReactNode;
  /** A quiet line under the buttons on the closed notebook. */
  onCover?: React.ReactNode;
  /** After the last page the notebook gets a cover, and that is shared. */
  ending?: Ending;
  /** Runs when the page with the buttons is reached. */
  onEnd?: () => void;
  /** It was just asked for, so it opens by itself. */
  opens?: boolean;
  /** For a year nobody has proven is theirs: every page says so, with this way to prove it. */
  prove?: () => void;
}

const NONE: ReadonlySet<number> = new Set();
const CLOSED = { at: 0, start: 0, sync: 0, seen: NONE };

function RewindShow({ spreads, name, year, closeHref, first, onCover, ending, onEnd, opens, prove }: ShowProps) {
  const reduced = useReducedMotion();
  const last = spreads.length + (ending ? 1 : 0);
  // `start` is when the page's first beat falls; `sync` is how far off that was when it was turned to.
  const [page, setPage] = useState(CLOSED);
  const [run, setRun] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [sound, setSound] = useState(true);
  /** The cards are being made, once a visit, before they are first shown. */
  const [making, setMaking] = useState<"on" | "hurried" | "done">();
  const { at } = page;
  // Past the last page there is only the cover.
  const spread = spreads[at - 1] as Spread | undefined;
  const bound = at > spreads.length ? ending : undefined;
  const [colours, setColours] = useState<Colours>();
  const bar = useRef<HTMLSpanElement>(null);

  // The last sound is a run of notes, one a week.
  const weeks = useMemo(() => ending && coverOf(ending.data, ending.title).weeks, [ending]);
  const [score] = useState(() => new Score());
  useEffect(() => () => score.end(), [score]);

  const show = useCallback(
    (to: number) => {
      const next = spreads[to - 1] as Spread | undefined;
      const start = score.page(next?.key ?? "cover", next ? undefined : weeks);
      setPage((p) => {
        const seen = new Set(p.seen);
        if (p.at) seen.add(p.at);
        // Paused, nothing draws itself, so the page is simply there.
        if (!playing) seen.add(to);
        return { at: to, start, sync: start - performance.now(), seen };
      });
      if (!next || next.under) onEnd?.();
    },
    [score, spreads, weeks, playing, onEnd]
  );
  const turn = useCallback(
    (to: number) => {
      if (to === at) return;
      if (making && making !== "done") return void (to > at && setMaking("hurried"));
      if (to > spreads.length && !making) return setMaking("on");
      show(to);
    },
    [at, spreads, making, show]
  );

  const open = (withSound: boolean) => {
    setSound(withSound);
    if (withSound) void score.sound(true);
    turn(1);
  };
  const openItself = useEffectEvent(() => at === 0 && open(true));
  useEffect(() => {
    if (!opens) return;
    // First the name goes on the cover.
    const wait = setTimeout(openItself, 1200);
    return () => clearTimeout(wait);
  }, [opens]);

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
    if (!playing || reduced || !beats || (making && making !== "done")) return;
    let frame = 0;
    const step = () => {
      const gone = (performance.now() - page.start) / ((beats - 1) * BEAT);
      bar.current?.style.setProperty("transform", `scaleX(${Math.max(0, Math.min(1, gone))})`);
      if (gone >= 1) turn(Math.min(last, at + 1));
      else frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [at, page.start, playing, reduced, beats, last, turn, making]);

  const stage = useRef<HTMLDivElement>(null);
  const finish = useCallback(() => {
    // Only the page: behind it the cover may still be writing its name.
    const drawing = stage.current!.getAnimations({ subtree: true }).some((a) => a instanceof CSSAnimation && (a.effect as KeyframeEffect | null)?.target?.closest(`.${s.page}.${s.go}`));
    if (drawing) setPage((p) => ({ ...p, seen: new Set([...p.seen, p.at]) }));
    return drawing;
  }, []);
  const turning = useTurning(at, last, turn, finish);
  // Nothing moves on the closed notebook, so what the end needs is loaded and made now, once it has come in.
  useEffect(() => {
    if (!ending) return;
    const wait = setTimeout(() => void getReady(ending), 700);
    return () => clearTimeout(wait);
  }, [ending]);
  const again = () => {
    score.quiet();
    setRun((r) => r + 1);
    setPlaying(true);
    setPage(CLOSED);
  };

  // Not on the page behind the final cover, where the button could still be reached with Tab.
  const mark = prove && !bound && (
    <p className={s.unproven}>
      Not proven yet.
      <button
        type="button"
        onClick={() => {
          hold(true);
          prove();
        }}
      >
        Prove it
      </button>
    </p>
  );

  return (
    <div ref={stage} className={cn(s.stage, !playing && s.held, bound && s.bound)} style={bound && colours && ({ "--table": colours.table, "--print": colours.print } as React.CSSProperties)} {...turning}>
      <h1 className="sr-only">
        {name}: {year} rewind
      </h1>
      <Book spreads={spreads} cover={<Cover key={run} name={name} year={year} />} at={Math.min(at, spreads.length)} sync={page.sync} seen={page.seen} mark={mark} />
      {bound && <Finale key={run} ending={bound} start={page.start} sync={page.sync} held={!playing} still={reduced || page.seen.has(at)} onColours={setColours} />}

      {making && making !== "done" && ending && (
        <Workshop
          ending={ending}
          held={!playing}
          hurried={reduced || making === "hurried"}
          onDone={() => {
            setMaking("done");
            show(last);
          }}
        />
      )}

      <div className={s.bar}>
        <Link href={closeHref} aria-label="Close" className={round}>
          <X {...icon} />
        </Link>
        {at > 0 && (
          <>
            <ol className={s.lines} aria-label={`Page ${at} of ${last}`}>
              {Array.from({ length: last }, (_, i) => (
                <li key={i}>
                  <span
                    key={`${run}-${at}`}
                    ref={i === at - 1 ? bar : undefined}
                    style={{ transform: `scaleX(${i < at - 1 || (i === at - 1 && (reduced || !spreads[i]?.beats)) ? 1 : 0})` }}
                  />
                </li>
              ))}
            </ol>
            {bound && (playing || reduced) ? (
              <button type="button" onClick={again} aria-label="Play again" title="Play again" className={round}>
                <RotateCcw {...icon} />
              </button>
            ) : (
              !reduced && (
                <button type="button" onClick={() => hold(playing)} aria-label={playing ? "Pause" : "Play"} className={round}>
                  {playing ? <Pause {...icon} /> : <Play {...icon} />}
                </button>
              )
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
          {first ?? (
            <button type="button" className={gold} onClick={() => open(true)}>
              Open the notebook
            </button>
          )}
          {!first && (
            <button type="button" className={quiet} onClick={() => open(false)}>
              Open without sound
            </button>
          )}
          {onCover}
        </div>
      ) : (
        spread?.under && (
          <div className={cn(s.desk, s.deskEnd, !reduced && !page.seen.has(at) && s.deskLate)}>
            <button type="button" className={quiet} onClick={again}>
              Play again
            </button>
          </div>
        )
      )}
    </div>
  );
}

const link = "font-semibold text-pattern underline-offset-[3px] hover:underline";
const ADD = "See your LeetCode year";

/** There is no title only for a year with nothing in it: that notebook ends on a blank page. */
export function MyRewind({ data: mine, title: myTitle, token }: { data: Rewind; title?: YearTitle; token: string | null }) {
  // What would fill in the rest of the year is on LeetCode.
  const add = mine.leetcode === "none" || mine.leetcode === "prove";
  /** The public year of a name typed in here. It lives in this page only, until the name is proven and the real year comes. */
  const [look, setLook] = useState<LookedUp & { no: number }>();
  const typed = add ? look : undefined;
  const { data, title } = typed ?? { data: mine, title: myTitle };
  const [sheet, setSheet] = useState<"look" | "prove">();
  const prove = useMemo(() => (typed ? () => setSheet("prove") : undefined), [typed]);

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
  const ending = useMemo(() => title && { data, title, token: prove ? null : token, prove }, [data, title, token, prove]);
  const { profile } = useAuth();
  const [, setSeen] = useStoredState(REWIND_SEEN, 0, parseNonNegativeInt);
  useEffect(() => track("rewind_opened"), []);
  // An empty notebook ends here for anyone without LeetCode, so a first question is the main button.
  const empty = !title;
  const lookUp = (words: string) => (
    <button type="button" className={link} onClick={() => setSheet("look")}>
      {words}
    </button>
  );
  return (
    <>
      <RewindShow
        key={look?.no}
        spreads={spreads}
        name={data.name}
        year={data.year}
        closeHref="/home"
        first={
          add && empty ? (
            <>
              <Link href="/learn/start" className={gold}>
                Try your first question
              </Link>
              <button type="button" className={cn(quiet, "my-1 border border-hairline-strong px-6 text-text-primary")} onClick={() => setSheet("look")}>
                {ADD}
              </button>
            </>
          ) : undefined
        }
        onCover={
          <p className={s.missing}>
            {data.leetcode === "failed" && "LeetCode didn't answer, so its days are missing. Try again in a few minutes."}
            {typed ? (
              <>
                Not proven yet.{" "}
                <button type="button" className={link} onClick={prove}>
                  Prove it&apos;s yours
                </button>{" "}
                or {lookUp("try another name")}
              </>
            ) : (
              add && (empty ? "Nothing is written in it yet. You don't need LeetCode to start learning here." : <>Only your days on Mahayuddh are in it. {lookUp(ADD)}</>)
            )}
          </p>
        }
        ending={ending}
        onEnd={typed ? undefined : () => setSeen(data.year)}
        opens={!!typed}
        prove={prove}
      />
      {sheet && (
        <AddLeetCode
          linked={typed?.data.name ?? profile?.leetcode_username ?? null}
          prove={sheet === "prove"}
          onFound={(found) => {
            setLook((was) => ({ ...found, no: (was?.no ?? 0) + 1 }));
            setSheet(undefined);
          }}
          onClose={() => setSheet(undefined)}
        />
      )}
    </>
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
