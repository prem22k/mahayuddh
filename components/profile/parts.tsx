import React from "react";
import { cn } from "@/lib/utils";

export interface Figure {
  value: number;
  label: string;
}

/** The big numbers, ruled like the first line of a report. Two in a row on a phone. */
export function Figures({ list, label, className }: { list: Figure[]; label: string; className?: string }) {
  if (list.length === 0) return null;
  return (
    <dl aria-label={label} className={cn("grid grid-cols-2 md:auto-cols-fr md:grid-flow-col md:grid-cols-none", className)}>
      {list.map((f) => (
        <div
          key={f.label}
          className="flex flex-col-reverse justify-end border-hairline px-4 py-4 sm:px-6 md:py-5 md:first:pl-8 max-md:odd:last:col-span-2 max-md:even:border-l max-md:[&:nth-child(n+3)]:border-t md:[&:not(:first-child)]:border-l"
        >
          <dt className="text-sm leading-5 text-text-secondary">{f.label}</dt>
          <dd className="font-display text-[30px] font-semibold leading-9 tracking-[-0.015em] text-text-primary md:text-[36px] md:leading-[44px]">{f.value.toLocaleString("en-US")}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A bar for each, longest first. The number at the end says it all, so the bar itself is left out for screen readers. */
export function Bars({ list, unit = "", most = Math.max(...list.map((b) => b.value)) }: { list: { name: string; value: number }[]; unit?: string; /** What a full bar stands for. */ most?: number }) {
  return (
    <ul className="space-y-2.5 text-[15px] leading-5">
      {list.map((b) => (
        <li key={b.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)_2.75rem]">
          <span className="truncate text-text-primary">{b.name}</span>
          <span aria-hidden className="max-sm:order-last max-sm:col-span-2">
            <span className="block h-2.5 rounded-r-[4px] bg-pattern" style={{ width: `max(4px, ${(b.value / most) * 100}%)` }} />
          </span>
          <span className="text-right font-semibold text-text-primary tnum">
            {b.value.toLocaleString("en-US")}
            {unit}
          </span>
        </li>
      ))}
    </ul>
  );
}
