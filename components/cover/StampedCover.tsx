"use client";

import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { reportFailure } from "@/lib/posthog/failures";
import { cn } from "@/lib/utils";
import { again, canvasOf, jpegOf, loadPhoto, readsBack } from "@/components/cards/photo";
import photoFile from "./book.jpg";
import { loadLetters, paintPlate, pressOnto } from "./paint";
import type { Plate, Press } from "./plate";
import { printCover } from "./press";
import { tableNow, VIEWS, type Look, type View } from "./scene";

/** The photo cut to a view and made as small as the picture: a weave shrunk by the graphics chip would shimmer. */
const cuts = new Map<string, HTMLCanvasElement>();
function cutPhoto(img: HTMLImageElement, view: View, width: number, height: number) {
  const key = `${view}-${width}`;
  let cut = cuts.get(key);
  if (!cut) {
    const { x, y, scale, width: w, height: h } = VIEWS[view];
    cut = canvasOf(width, height);
    const ctx = cut.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, x, y, w / scale, h / scale, 0, 0, width, height);
    if (cuts.size > 5) cuts.delete(cuts.keys().next().value!);
    cuts.set(key, cut);
  }
  return cut;
}

const faceNow = () => getComputedStyle(document.documentElement).getPropertyValue("--font-display");
const parts = (face: string) => again(async () => (await Promise.all([loadPhoto(photoFile.src), loadLetters(face)]))[0]);
/** Fetches what a cover is made of, so that it is there when one is shown. */
export const loadCover = () => parts(faceNow());

/** The finished picture as a file, or null where a browser hands pages noise instead of their own pixels. */
export async function coverFile(plate: Plate, look: Look, view: View, name: string): Promise<File | null> {
  if (!readsBack()) return null;
  const { width, height } = VIEWS[view];
  const face = faceNow();
  const img = await parts(face);
  const flat = canvasOf(width, height);
  paintPlate(flat, plate, view, face);
  const out = canvasOf(width, height);
  printCover(out, { photo: cutPhoto(img, view, width, height), plate: flat, view, look, tilt: 0 }, true);
  return jpegOf(out, name);
}

/** Everything lands in its own time: `at` says how many ms after `start` (performance.now()) a press comes down. */
export interface Landing {
  start: number;
  at: (press: Press) => number;
}
const FALL = 170;
const SWEEP = 1500;

interface Props {
  plate: Plate;
  look: Look;
  view: View;
  /** The cover in words, for someone who can't see it. */
  label: string;
  /** Left out, everything is already on the cover. */
  landing?: Landing;
  /** Hold still, as when the show is paused. */
  held?: boolean;
  onReady?: () => void;
  /** It could not be drawn, after several tries. */
  onFail?: () => void;
  className?: string;
}

/**
 * A cloth book with foil on it. Its light follows the mouse, or the tilt of the
 * phone. Give it a width or a height; the view fixes the other.
 */
export function StampedCover({ plate, look, view, label, landing, held = false, onReady, onFail, className }: Props) {
  const reduced = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  // What the drawing loop reads, so a new colour or a turn of the wrist never starts it over.
  const now = useRef({ plate, look, landing, held, reduced, onReady, onFail });
  const wake = useRef<(repaint?: boolean) => void>(() => {});
  useEffect(() => {
    const repaint = now.current.plate !== plate || now.current.landing !== landing;
    now.current = { plate, look, landing, held, reduced, onReady, onFail };
    wake.current(repaint);
  }, [plate, look, landing, held, reduced, onReady, onFail]);

  useEffect(() => {
    const target = canvas.current!;
    const face = faceNow();
    const flat = canvasOf(1, 1);
    // While things land: the plate with all that is down for good, so a frame has only the falling ones to draw.
    const rested = canvasOf(1, 1);
    let resting = new Set<Press>();
    let img: HTMLImageElement | null = null;
    let gone = false;
    let frame = 0;
    let stale = true;
    let wasLanding = false;
    let seen = true;
    let tilt = 0;
    let want = 0;

    /** Paints the plate as it is `since` ms into the landing. Returns whether it looks any different from the last frame. */
    const land = (plate: Plate, at: Landing["at"], since: number) => {
      if (stale) {
        rested.width = flat.width;
        rested.height = flat.height;
        resting = new Set();
        paintPlate(rested, { presses: [], print: plate.print }, view, face);
      }
      const down = (p: Press) => (p.step < 0 ? 1 : Math.max(0, Math.min(1, (since - at(p)) / FALL)));
      const waiting = plate.presses.filter((p) => !resting.has(p));
      const landed = waiting.filter((p) => down(p) === 1);
      const falling = waiting.filter((p) => down(p) > 0 && down(p) < 1);
      if (!stale && !landed.length && !falling.length) return false;
      pressOnto(rested, landed, view, face);
      landed.forEach((p) => resting.add(p));
      const ctx = flat.getContext("2d", { alpha: false })!;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.drawImage(rested, 0, 0);
      pressOnto(flat, falling, view, face, down);
      return true;
    };

    const draw = (t: number) => {
      frame = 0;
      if (!img || !target.width) return;
      const { plate, look, landing, held, reduced } = now.current;
      const since = landing && !reduced ? t - landing.start : Infinity;
      const last = landing ? Math.max(...plate.presses.map(landing.at)) : 0;
      const landingStill = since < last + FALL;
      const first = stale;
      const fresh = landingStill ? land(plate, landing!.at, since) : stale || wasLanding;
      if (fresh && !landingStill) paintPlate(flat, plate, view, face);
      stale = false;
      wasLanding = landingStill;
      // The light runs across once, as the last thing lands.
      const sweep = Math.max(0, Math.min(1, (since - last) / SWEEP));
      const run = since < Infinity && since > last ? -0.5 * (1 - sweep) ** 3 : 0;
      tilt += (want - tilt) * 0.12;
      const settled = Math.abs(want - tilt) < 0.002;
      if (settled) tilt = want;
      // Between two of them there is nothing new to see.
      if (fresh || first || !landingStill || !settled) printCover(target, { photo: cutPhoto(img, view, target.width, target.height), plate: flat, view, look, tilt: tilt + run }, fresh);
      if (!held && (landingStill || sweep < 1 || !settled)) wakeUp();
    };
    const wakeUp = (repaint = false) => {
      stale ||= repaint;
      if (!frame && seen && !gone) frame = requestAnimationFrame(draw);
    };
    wake.current = wakeUp;

    const fit = () => {
      const { width, height } = VIEWS[view];
      const w = Math.min(width, Math.round(target.clientWidth * Math.min(3, window.devicePixelRatio)));
      if (!w || w === target.width) return;
      target.width = flat.width = w;
      target.height = flat.height = Math.round((w * height) / width);
      wakeUp(true);
    };
    const size = new ResizeObserver(fit);
    // "Hidden" and "visible" can come in one go, and the last one counts.
    const sight = new IntersectionObserver((news) => {
      seen = news[news.length - 1].isIntersecting;
      if (seen) wakeUp();
    });

    const turn = (x: number, y: number) => {
      if (now.current.reduced || now.current.held) return;
      want = Math.max(-1, Math.min(1, x)) * 0.2 + Math.max(-1, Math.min(1, y)) * 0.08;
      wakeUp();
    };
    const onPointer = (e: PointerEvent) => turn((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    const onTilt = (e: DeviceOrientationEvent) => e.gamma !== null && turn(e.gamma / 35, ((e.beta ?? 45) - 45) / 35);

    parts(face)
      .then((i) => {
        if (gone) return;
        img = i;
        size.observe(target);
        sight.observe(target);
        fit();
        window.addEventListener("pointermove", onPointer, { passive: true });
        // An iPhone asks its owner first, and a question isn't worth a glint.
        window.addEventListener("deviceorientation", onTilt);
        setReady(true);
        now.current.onReady?.();
      })
      .catch((e) => {
        if (gone) return;
        reportFailure("A book cover didn't show", e);
        now.current.onFail?.();
      });
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      size.disconnect();
      sight.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("deviceorientation", onTilt);
    };
  }, [view]);

  const { width, height } = VIEWS[view];
  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={label}
      className={cn("block transition-opacity duration-300", !ready && "opacity-0", className)}
      style={{ aspectRatio: `${width} / ${height}`, background: view === "book" ? undefined : tableNow(look) }}
    />
  );
}
