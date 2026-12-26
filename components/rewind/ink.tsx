import React from "react";
import { cn } from "@/lib/utils";
import s from "./rewind.module.css";

/**
 * Pen and highlighter. Everything is timed in beats of the music: `at` is when
 * it starts after the page opens, `dur` how long the hand takes. The page sets
 * --beat; with motion off everything is simply there.
 */
export const beats = (at = 0, dur = 1) => ({ "--at": at, "--for": dur }) as React.CSSProperties;

export function Stroke({ d, at, dur = 0.5, red, width = 2, length }: { d: string; at: number; dur?: number; red?: boolean; width?: number; length?: number }) {
  return (
    <path
      d={d}
      // A stretched drawing keeps its line width, and then its length has to be given in pixels.
      {...(length ? { vectorEffect: "non-scaling-stroke" } : { pathLength: 1 })}
      strokeWidth={width}
      style={{ ...beats(at, dur), "--len": length ? `${Math.round(length)}px` : 1 } as React.CSSProperties}
      className={cn(s.stroke, red && s.red)}
    />
  );
}

/** Words written by hand, left to right. */
export function Pen({ children, at, dur = 1.5, red, className }: { children: React.ReactNode; at: number; dur?: number; red?: boolean; className?: string }) {
  return (
    <span style={beats(at, dur)} className={cn(s.pen, red && s.red, className)}>
      {children}
    </span>
  );
}

/** A plain ballpoint: blue cap on the back, clear barrel, tip on the right. 250 by 22. */
export function Ballpoint({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 250 22" className={className} aria-hidden>
      <path d="M76 5H204V17H76Z" fill="#fbfaf7" stroke="rgba(32,38,54,.34)" />
      <path d="M78 11H206" stroke="#2b4bb8" strokeWidth="3.4" />
      <path d="M80 7.4H202" stroke="#fff" strokeWidth="1.6" />
      <path d="M203 4.6L230 8V14L203 17.4Z" fill="#2b4bb8" />
      <path d="M230 8.4L243 10.2V11.8L230 13.6Z" fill="#9aa0ac" />
      <path d="M243 10.2h3.2a.8.8 0 0 1 0 1.6H243Z" fill="#1f2533" />
      <path d="M9 3H82V19H9A8 8 0 0 1 9 3Z" fill="#2b4bb8" />
      <path d="M12 6.6H80" stroke="#fff" strokeOpacity=".34" strokeWidth="1.6" />
      <path d="M14 0H70a2.4 2.4 0 0 1 0 4.8H20L14 7Z" fill="#1f3a96" />
    </svg>
  );
}
