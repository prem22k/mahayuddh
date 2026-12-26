"use client";

import React, { useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  title?: string;
}

interface SegmentedControlProps<T extends string> {
  label: string;
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: "sm" | "md";
  wrap?: boolean;
  /** Extra classes for the track (e.g. width, or `max-md:h-auto` so 44px options fit). */
  className?: string;
}

/** Where the picked option sits in the track, and which way the pill slides to get there. */
interface Pill {
  left: number;
  right: number;
  top: number;
  height: number;
  slide?: "left" | "right";
}

const pillCls = "rounded-sm bg-surface shadow-xs ring-1 ring-hairline-strong";

export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  size = "md",
  wrap = false,
  className,
}: SegmentedControlProps<T>) {
  const track = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<Pill | null>(null);

  useLayoutEffect(() => {
    const el = track.current!;
    const measure = (picked: boolean) =>
      setPill((was) => {
        const b = el.querySelector<HTMLElement>('[aria-pressed="true"]');
        if (!b) return null;
        const left = b.offsetLeft;
        const [right, top, height] = [el.clientWidth - left - b.offsetWidth, b.offsetTop, b.offsetHeight];
        if (was && was.left === left && was.right === right && was.top === top && was.height === height) return was;
        // It slides to a new pick on the same row. On a resize or a new row it is simply there.
        return { left, right, top, height, slide: picked && was?.top === top ? (left > was.left ? "right" : "left") : undefined };
      });
    measure(true);
    const sizes = new ResizeObserver(() => measure(false));
    sizes.observe(el);
    el.querySelectorAll("button").forEach((b) => sizes.observe(b));
    return () => sizes.disconnect();
  }, [value, options.length]);

  return (
    <div
      ref={track}
      role="group"
      aria-label={label}
      className={cn(
        "relative flex h-9 items-center gap-1 rounded-md bg-surface-overlay p-1",
        wrap && "h-auto flex-wrap rounded-lg",
        className
      )}
    >
      {pill && (
        <span
          aria-hidden
          className={cn("absolute", pillCls)}
          style={{
            left: pill.left,
            right: pill.right,
            top: pill.top,
            height: pill.height,
            // The front edge leaves first and the back edge catches up.
            transition: pill.slide && `${pill.slide} 160ms ease-out, ${pill.slide === "right" ? "left" : "right"} 180ms ease-out 60ms`,
          }}
        />
      )}
      {options.map((o) => {
        const active = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            title={o.title}
            onClick={() => onChange(o.value)}
            className={cn(
              // Fills the track, so the pill keeps the same 4px gap on all four sides.
              "relative flex min-h-[44px] flex-1 cursor-pointer items-center justify-center rounded-sm px-3 py-1 font-medium transition-colors md:h-full md:min-h-0",
              size === "sm" ? "text-[13px]" : "text-sm",
              // Until it is measured, the picked option draws its own pill.
              active ? cn("text-text-primary", !pill && pillCls) : "text-text-secondary hover:text-text-primary"
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
