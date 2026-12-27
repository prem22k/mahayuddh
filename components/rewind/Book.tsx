"use client";

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { Ballpoint } from "./ink";
import { BEAT } from "./sound";
import s from "./rewind.module.css";

/** One opening of the notebook. */
export interface Spread {
  key: string;
  /** How long it stays open by itself, in beats. 0 waits for the reader. */
  beats: number;
  /** The words. On a phone they sit above the drawing, on a laptop on the left page. */
  say: React.ReactNode;
  /** The drawing, in page units: `w` wide, words start at LEFT and stop RIGHT short of the edge. */
  figure?: (w: number) => React.ReactNode;
  /** Notes about the drawing: under it on a phone, on the left page on a laptop. */
  aside?: React.ReactNode;
  /** Only on a laptop's left page; on a phone the drawing already has it. */
  leftOnly?: React.ReactNode;
  /** Buttons on the desk need room under the notebook. */
  under?: boolean;
}

export const LINE = 22;
export const LEFT = 56;
export const RIGHT = 16;
export const TURN = 950;

interface View {
  wide: boolean;
  /** One page, in its own units. */
  w: number;
  h: number;
  /** Units to pixels. */
  zoom: number;
  closed: string;
  open: string;
  lifted: string;
  /** Where the ballpoint is: on the cover, off the desk, on the blank page. */
  pen: Record<"cover" | "away" | "page", string>;
  penSize: number;
}

/** Fits the notebook to the screen, always a whole number of lines tall. */
function measure(vw: number, vh: number): View {
  const wide = vw >= 900 && vh >= 560;
  const w = wide ? 480 : 360;
  const top = 60;
  const room = vh - top - (wide ? 36 : 24);
  let zoom = wide ? Math.min((vw - 112) / (w * 2), room / 660, 1.35) : Math.min((vw - 20) / w, 1.3);
  const h = LINE * (wide ? 30 : Math.max(28, Math.min(30, Math.floor(room / zoom / LINE))));
  zoom = Math.min(zoom, room / h);
  const place = (scale: number, x: number, y: number) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${scale.toFixed(4)})`;
  const [pw, ph] = [w * zoom, h * zoom];
  const spine = wide ? vw / 2 : (vw - pw) / 2 + (vw - pw > 24 ? 0 : 4);

  // Closed, it lies in the middle with room for the button under it.
  const under = 176;
  const shut = Math.min(0.9, (vh - 40 - under) / ph, (vw - 72) / pw);
  // At the end it moves up so the buttons fit on the desk.
  const up = Math.min(1, (vh - top - 88) / ph);
  const shutX = (vw - pw * shut) / 2;
  const shutY = Math.max(28, (vh - under - ph * shut) / 2);
  const openY = top + (room - ph) / 2;
  const penSize = zoom * (wide ? 1.25 : 0.98);
  const pen = (x: number, y: number, turn: number) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) rotate(${turn}deg)`;
  return {
    wide,
    w,
    h,
    zoom,
    closed: place(shut, shutX, shutY),
    open: place(1, spine, openY),
    lifted: place(up, wide ? vw / 2 : (vw - pw * up) / 2, top),
    pen: {
      cover: pen(shutX + pw * shut * 0.6, shutY + ph * shut * 0.74, -24),
      away: pen(vw + 160 * zoom, vh * 0.4, 14),
      // Its tip points at the first empty line.
      page: pen(spine + pw * 0.6, openY + ph * (wide ? 0.52 : 0.78), 212),
    },
    penSize,
  };
}

type Phase = "wait" | "go" | "done";

function Paper({ no, phase, h, mark, children }: { no?: number; phase: Phase; h: number; mark?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className={cn(s.page, phase === "wait" && s.wait, phase === "go" && s.go)} style={{ height: h }}>
      {no && (
        <p className={s.head} aria-hidden>
          Page No. <span className={s.inked}>{no}</span>
        </p>
      )}
      {mark}
      {children}
    </div>
  );
}

interface Props {
  spreads: Spread[];
  cover: React.ReactNode;
  /** 0 is the closed book; 1 is the first spread. */
  at: number;
  /** Milliseconds from turning to this page until its first beat. */
  sync: number;
  /** Pages already drawn: they stay drawn when you go back. */
  seen: ReadonlySet<number>;
  /** Written at the head of every page. */
  mark?: React.ReactNode;
}

export function Book({ spreads, cover, at, sync, seen, mark }: Props) {
  const reduced = useReducedMotion();
  const [view, setView] = useState<View | null>(null);
  useLayoutEffect(() => {
    const fit = () => setView(measure(window.innerWidth, window.innerHeight));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  // The leaf on the move is the one that darkens.
  const [turning, setTurning] = useState<number | null>(null);
  const [before, setBefore] = useState(at);
  if (before !== at) {
    setBefore(at);
    setTurning(at > before ? at - 1 : at);
  }
  useEffect(() => {
    const rest = setTimeout(() => setTurning(null), TURN);
    return () => clearTimeout(rest);
  }, [at]);

  const phase = (k: number): Phase => (reduced || seen.has(k) ? "done" : k === at ? "go" : "wait");

  const w = view?.w ?? 360;
  const h = view?.h ?? 616;
  const wide = !!view?.wide;
  // Drawing a page is the expensive part, and only its phase changes while it turns.
  const drawn = useMemo(() => spreads.map((sp) => sp.figure?.(w)), [spreads, w]);

  const left = (k: number) => {
    const sp = spreads[k - 1];
    if (!sp) return null;
    return (
      <Paper no={k * 2 - 1} phase={phase(k)} h={h} mark={mark}>
        <div className={cn(s.words, s.wordsWide)}>
          {sp.say}
          {(sp.aside || sp.leftOnly) && (
            <div className={s.aside}>
              {sp.aside}
              {sp.leftOnly}
            </div>
          )}
        </div>
      </Paper>
    );
  };
  const right = (k: number) => {
    const sp = spreads[k - 1];
    if (!sp) return null;
    return (
      <Paper no={wide ? k * 2 : k} phase={phase(k)} h={h} mark={!wide && mark}>
        {wide ? <div style={{ height: LINE * 3 }} /> : <div className={s.words}>{sp.say}</div>}
        {drawn[k - 1]}
        {!wide && sp.aside && <div className={cn(s.aside, s.asideUnder)}>{sp.aside}</div>}
      </Paper>
    );
  };

  if (!view) return <div className={s.stage} />;

  const n = spreads.length;
  // It lies on a last page that waits for you, never on one that is full of writing.
  const pen = at === 0 ? "cover" : at === n && !spreads[n - 1].beats ? "page" : "away";
  const around = [at - 2, at - 1, at, at + 1].filter((i) => i >= 0 && i <= n);
  const share = n ? at / n : 0;

  return (
    <>
    <div
      className={cn(s.book, reduced && s.still)}
      style={
        {
          "--w": `${w * view.zoom}px`,
          "--h": `${h * view.zoom}px`,
          "--zoom": view.zoom,
          "--beat": `${BEAT}ms`,
          "--sync": `${sync}ms`,
          transform: at === 0 ? view.closed : spreads[at - 1]?.under ? view.lifted : view.open,
        } as React.CSSProperties
      }
    >
      {/* What's left of the year is under the right hand; what's behind you is on the left. */}
      <div aria-hidden className={s.stack} style={{ "--edge": `${(1 - share) * 7 + 1}px` } as React.CSSProperties} />
      {wide && at > 1 && <div aria-hidden className={cn(s.stack, s.stackLeft)} style={{ "--edge": `${share * 7 + 1}px` } as React.CSSProperties} />}
      {around.map((i) => {
        const turned = i < at;
        return (
          <div
            key={i}
            className={cn(s.leaf, turning === i && s.turning)}
            data-first={i === 0 || undefined}
            style={{ transform: `translateZ(${(turned ? i : -i) * 0.6}px) rotateY(${turned ? -180 : 0}deg)` }}
            aria-hidden={i !== at && !(wide && i === at - 1)}
            inert={i !== at && !(wide && i === at - 1)}
          >
            <div className={cn(s.face, i === 0 && s.coverFace)}>
              {i === 0 ? cover : right(i)}
              <div aria-hidden className={s.shade} />
            </div>
            <div className={cn(s.face, s.back)}>
              {wide ? left(i + 1) : <Paper no={i || undefined} phase="done" h={h} />}
              <div aria-hidden className={s.shade} />
            </div>
          </div>
        );
      })}
    </div>
    <span className={s.ballpoint} style={{ "--pen": view.penSize, transform: view.pen[pen], opacity: pen === "away" ? 0 : 1 } as React.CSSProperties}>
      <Ballpoint />
    </span>
    </>
  );
}

/**
 * Tap, swipe or arrow keys. Left third goes back. While a page is still being
 * drawn, a tap forward only finishes it: `finish` says whether there was
 * anything to finish. A swipe takes hold of the page itself, so it always turns.
 */
export function useTurning(at: number, last: number, turn: (to: number) => void, finish: () => boolean) {
  const go = useCallback((by: number) => turn(Math.max(1, Math.min(last, at + by))), [at, last, turn]);
  const press = useCallback((by: number) => void ((by > 0 && finish()) || go(by)), [finish, go]);
  useEffect(() => {
    if (!at) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const onButton = (e.target as HTMLElement).closest?.("a, button");
      if (e.key === "ArrowRight" || (e.key === " " && !onButton)) press(1);
      else if (e.key === "ArrowLeft") press(-1);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [at, press]);

  const from = useRef<{ x: number; y: number } | null>(null);
  return {
    onPointerDown: (e: React.PointerEvent) => {
      from.current = { x: e.clientX, y: e.clientY };
    },
    onPointerUp: (e: React.PointerEvent) => {
      const start = from.current;
      from.current = null;
      if (!start || !at || (e.target as HTMLElement).closest("a, button")) return;
      const dx = e.clientX - start.x;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      else if (Math.abs(dx) < 10 && Math.abs(e.clientY - start.y) < 10) press(e.clientX < window.innerWidth * 0.33 ? -1 : 1);
    },
  };
}
