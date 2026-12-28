"use client";

import React, { useMemo, useState } from "react";
import { MONTHS } from "@/components/rewind/words";
import type { GitHubDay } from "@/lib/profileStats";
import { cn } from "@/lib/utils";

/** A day is a 9 wide box on an 11 wide step. A column is a week, Sunday on top. */
const STEP = 11;
const BOX = 9;
const HEIGHT = 7 * STEP - 2;
const LEVELS = ["fill-surface-overlay", "fill-[#98abe6]", "fill-[#6680d4]", "fill-pattern", "fill-[#1b2f77]"];
const swatch = ["bg-surface-overlay", "bg-[#98abe6]", "bg-[#6680d4]", "bg-pattern", "bg-[#1b2f77]"];
const say = (d: GitHubDay) =>
  `${d.count === 0 ? "Nothing" : `${d.count.toLocaleString("en-US")} contribution${d.count === 1 ? "" : "s"}`} on ${new Date(d.day).toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" })}`;

function Weeks({ days, onDay, className }: { days: GitHubDay[]; onDay: (d: GitHubDay | null) => void; className: string }) {
  const columns = Math.ceil(days.length / 7);
  const width = columns * STEP - 2;
  const paths = useMemo(
    () => LEVELS.map((_, level) => days.map((d, i) => (d.level === level ? `M${Math.floor(i / 7) * STEP} ${(i % 7) * STEP}h${BOX}v${BOX}h-${BOX}z` : "")).join("")),
    [days]
  );
  // A month is named over the first week that begins in it, unless the name before is too near.
  const months: { name: string; column: number }[] = [];
  for (let c = 0; c < columns; c++) {
    const day = days[c * 7].day;
    const name = MONTHS[Number(day.slice(5, 7)) - 1].slice(0, 3);
    if (name !== months.at(-1)?.name && Number(day.slice(8)) <= 7 && c < columns - 1) months.push({ name, column: c });
  }
  const point = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const column = Math.floor((((e.clientX - box.left) / box.width) * width) / STEP);
    const row = Math.floor((((e.clientY - box.top) / box.height) * HEIGHT) / STEP);
    onDay(days[Math.max(0, column) * 7 + Math.min(6, Math.max(0, row))] ?? null);
  };
  return (
    <div className={className} aria-hidden>
      <div className="relative h-5 text-xs leading-4 text-text-secondary">
        {months.map((m) => (
          <span key={m.column} className="absolute" style={{ left: `${((m.column * STEP) / width) * 100}%` }}>
            {m.name}
          </span>
        ))}
      </div>
      <svg viewBox={`0 0 ${width} ${HEIGHT}`} className="block w-full touch-pan-y" onPointerMove={point} onPointerDown={point} onPointerLeave={(e) => e.pointerType === "mouse" && onDay(null)}>
        {paths.map((d, level) => (
          <path key={level} d={d} className={LEVELS[level]} />
        ))}
      </svg>
    </div>
  );
}

/** Twelve months of GitHub, a box for each day. A phone has room for the last six. */
export function GitHubMap({ days }: { days: GitHubDay[] }) {
  const [day, setDay] = useState<GitHubDay | null>(null);
  const short = useMemo(() => days.slice(-(26 * 7 + (days.length % 7 || 7))), [days]);
  return (
    <div>
      <Weeks days={days} onDay={setDay} className="max-sm:hidden" />
      <Weeks days={short} onDay={setDay} className="sm:hidden" />
      <div className="mt-2 flex min-h-5 items-center justify-between gap-4 text-xs leading-5 text-text-secondary tnum">
        <p>{day ? say(day) : <span className="sm:hidden">The last six months</span>}</p>
        <p aria-hidden className="flex shrink-0 items-center gap-1">
          <span className="mr-1">Less</span>
          {swatch.map((c) => (
            <span key={c} className={cn("h-2.5 w-2.5", c)} />
          ))}
          <span className="ml-1">More</span>
        </p>
      </div>
    </div>
  );
}
