"use client";

import React, { useEffect, useRef, useState } from "react";
import { STORY } from "@/components/cards/letters";
import { again, canvasOf, isBlank, jpegOf, loadFace, loadPhoto, readsBack } from "@/components/cards/photo";
import { reportFailure } from "@/lib/posthog/failures";
import { cn } from "@/lib/utils";

/** What a card is drawn with: its photos, and the names of the two typefaces. */
export interface Art {
  photos: Record<string, HTMLImageElement>;
  display: string;
  sans: string;
}
export interface Drawn {
  photos: Record<string, string>;
  /** `since` is how many ms ago it came into view, Infinity for the finished picture. Returns whether anything still moves. */
  draw: (ctx: CanvasRenderingContext2D, art: Art, since: number) => boolean;
}

export async function artFor(sources: Record<string, string>): Promise<Art> {
  const style = getComputedStyle(document.documentElement);
  const [display, sans] = ["--font-display", "--font-sans"].map((name) => style.getPropertyValue(name));
  const names = Object.keys(sources);
  const [photos] = await Promise.all([
    again(() => Promise.all(names.map((n) => loadPhoto(sources[n])))),
    loadFace("700 72px", display),
    loadFace("600 16px", sans),
  ]);
  return { photos: Object.fromEntries(names.map((n, i) => [n, photos[i]])), display, sans };
}

function paint(canvas: HTMLCanvasElement, card: Drawn, art: Art, since: number): boolean {
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;
  const k = canvas.width / STORY.width;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  return card.draw(ctx, art, since);
}

/** The finished picture as a file, or null where the browser won't let a page read its own drawing. */
export async function cardFile(card: Drawn, name: string): Promise<File | null> {
  if (!readsBack()) return null;
  const out = canvasOf(STORY.width, STORY.height);
  paint(out, card, await artFor(card.photos), Infinity);
  return jpegOf(out, name);
}

/** A story picture on the page, exactly as it will be shared. It starts moving when `play` turns true, unless it is `still`. */
export function StoryCard({ card, play, still, label, onFail, className }: { card: Drawn; play: boolean; still: boolean; label: string; onFail?: () => void; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const failed = useRef(onFail);
  useEffect(() => {
    failed.current = onFail;
  }, [onFail]);
  useEffect(() => {
    const target = canvas.current!;
    let frame = 0;
    let gone = false;
    let size: ResizeObserver | undefined;
    const fail = (e?: unknown) => {
      if (gone) return;
      reportFailure("A share card didn't show", e);
      setReady(false);
      failed.current?.();
    };
    void artFor(card.photos)
      .then((art) => {
        if (gone) return;
        let from: number | null = null;
        let checked = false;
        const step = (now: number) => {
          from ??= now;
          try {
            frame = paint(target, card, art, still ? Infinity : play ? now - from : 0) && play ? requestAnimationFrame(step) : 0;
            // Once is enough, and on the way in it would cost a frame.
            if (!frame && !checked) {
              checked = true;
              if (isBlank(target)) fail(new Error("It came out empty."));
            }
          } catch (e) {
            frame = 0;
            fail(e);
          }
        };
        size = new ResizeObserver(() => {
          const sharp = Math.round(target.clientWidth * Math.min(3, window.devicePixelRatio));
          // At the file's own size the card is made only once, and that is most of the work. Much smaller, its small print would break up.
          const width = sharp * 2 >= STORY.width ? STORY.width : sharp;
          const height = Math.round((width * STORY.height) / STORY.width);
          if (!sharp) return;
          // Setting a size empties the canvas, so only when it is a new one.
          if (target.width !== width || target.height !== height) Object.assign(target, { width, height });
          if (!frame) frame = requestAnimationFrame(step);
        });
        size.observe(target);
        setReady(true);
      })
      .catch(fail);
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      size?.disconnect();
    };
  }, [card, play, still]);
  return <canvas ref={canvas} role="img" aria-label={label} className={cn("block h-full w-full transition-opacity duration-300", !ready && "opacity-0", className)} />;
}
