"use client";

import React, { useState } from "react";
import { ratingTicks, type ContestResult } from "@/lib/profileStats";

const date = (iso: string, day = true) => new Date(iso).toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", day: day ? "numeric" : undefined, month: "short", year: "numeric" });
const num = (n: number) => n.toLocaleString("en-US");
const moved = (r: ContestResult) => (r.change === null ? "First contest" : r.change === 0 ? "No change" : `${r.change > 0 ? "Up" : "Down"} ${num(Math.abs(r.change))}`);

/** One site's rating after every contest, a step for each. Point at a contest, or tap it, to read it above the graph. */
export function RatingGraph({ site, results }: { site: string; results: ContestResult[] }) {
  const last = results.length - 1;
  const [at, setAt] = useState(last);
  const r = results[Math.min(at, last)];

  const ticks = ratingTicks(results.map((x) => x.rating));
  const [low, high] = [ticks[0], ticks[ticks.length - 1]];
  // One step for each contest: by date, a year off would squeeze the rest into a corner.
  const points = results.map((x, i) => ({ x: last ? (i / last) * 100 : 50, y: ((high - x.rating) / (high - low)) * 100 }));

  const point = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 100;
    setAt(points.reduce((best, p, i) => (Math.abs(p.x - x) < Math.abs(points[best].x - x) ? i : best), 0));
  };

  return (
    <div>
      <div className="flex min-h-[52px] items-start justify-between gap-4">
        <div className="min-w-0 text-sm leading-5 text-text-secondary">
          <p className="text-[15px] font-semibold leading-6 text-text-primary">{site}</p>
          <p className="truncate">{r.contest}</p>
          <p className="tnum">
            {date(r.at)}. {moved(r)}, place {num(r.place)}
          </p>
        </div>
        <p className="font-display text-[28px] font-semibold leading-8 text-text-primary">{r.rating}</p>
      </div>
      <div aria-hidden className="mt-3 grid grid-cols-[2.25rem_minmax(0,1fr)] text-xs leading-4 text-text-secondary tnum">
        <div className="relative h-[168px]">
          {ticks.map((t) => (
            <span key={t} className="absolute right-2 -translate-y-1/2" style={{ top: `${((high - t) / (high - low)) * 100}%` }}>
              {t}
            </span>
          ))}
        </div>
        {/* The first and last dots stand on the edge, so the drawing keeps a little room beside them. */}
        <div className="border-l border-hairline-strong px-2">
          <div
            className="relative h-[168px] cursor-crosshair touch-pan-y"
            onPointerMove={point}
            onPointerDown={point}
            onPointerLeave={(e) => e.pointerType === "mouse" && setAt(last)}
          >
            {ticks.map((t) => (
              <span key={t} className="absolute -inset-x-2 border-t border-hairline" style={{ top: `${((high - t) / (high - low)) * 100}%` }} />
            ))}
            <span className="absolute inset-y-0 border-l border-text-tertiary" style={{ left: `${points[at].x}%` }} />
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible fill-none">
              <polyline points={points.map((p) => `${p.x},${p.y}`).join(" ")} className="stroke-pattern" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </svg>
            {points.map((p, i) => (
              <span
                key={i}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-pattern ring-2 ring-surface ${i === at ? "h-3 w-3" : "h-2 w-2"}`}
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
              />
            ))}
          </div>
        </div>
        <span />
        <div className="flex justify-between border-t border-hairline-strong pl-2 pt-1">
          <span>{date(results[0].at, false)}</span>
          {last > 0 && <span>{date(results[last].at, false)}</span>}
        </div>
      </div>
      {/* A table grows to fit its words whatever width it is given, so the box around it does the hiding. */}
      <div className="sr-only">
        <table>
          <caption>{site} rating after every contest</caption>
          <tbody>
            {results.map((x) => (
              <tr key={x.at + x.contest}>
                <th scope="row">{x.contest}</th>
                <td>{date(x.at)}</td>
                <td>{x.rating}</td>
                <td>{moved(x)}</td>
                <td>place {num(x.place)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
