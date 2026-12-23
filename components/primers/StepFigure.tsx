"use client";

import React, { useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { InlineText } from "@/components/notebook/RichText";
import { cn } from "@/lib/utils";

const control =
  "inline-flex h-10 min-h-[44px] items-center gap-1.5 rounded-md px-3.5 text-sm font-medium leading-5 transition-colors disabled:cursor-not-allowed disabled:text-text-disabled md:min-h-0";

/** The frame every stepped picture shares: caption, picture, values, what just happened, Back and Next. */
export function StepFigure<S extends { note: string }>({
  caption,
  steps,
  readouts,
  legend = false,
  children,
}: {
  caption: string;
  steps: S[];
  readouts: (step: S) => [string, string][];
  /** Say what the two colours mean. */
  legend?: boolean;
  children: (step: S, prev: S | null) => React.ReactNode;
}) {
  const [at, setAt] = useState(0);
  const step = steps[at];
  const last = at === steps.length - 1;
  const values = readouts(step);

  return (
    <figure className="rounded-lg border border-hairline-strong bg-well p-4 md:p-6">
      <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm font-medium leading-5 text-text-secondary">
        {caption}
        {legend && (
          <span className="flex items-center gap-3 text-xs font-normal leading-4">
            <span className="flex items-center gap-1.5">
              <span aria-hidden className="h-3 w-3 rounded-xs border-2 border-pattern bg-primary-tint" />
              now
            </span>
            <span className="flex items-center gap-1.5">
              <span aria-hidden className="h-3 w-3 rounded-xs border border-verified bg-verified-tint" />
              done
            </span>
          </span>
        )}
      </figcaption>

      <div className="mt-5">{children(step, at > 0 ? steps[at - 1] : null)}</div>

      {values.length > 0 && (
        <dl
          className="mx-auto mt-5 grid max-w-[520px] gap-4 border-t border-hairline pt-4"
          style={{ gridTemplateColumns: `repeat(${Math.min(values.length, 3)}, minmax(0, 1fr))` }}
        >
          {values.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs leading-4 text-text-secondary">{label}</dt>
              <dd className="mt-1 break-words font-mono text-lg font-medium leading-6 text-text-primary tnum">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      <p aria-live="polite" className="mx-auto mt-4 min-h-[72px] max-w-[520px] text-[15px] leading-6 text-text-primary md:min-h-[48px]">
        <InlineText text={step.note} />
      </p>

      <div className="mx-auto mt-3 flex max-w-[520px] items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setAt((v) => v - 1)}
          disabled={at === 0}
          className={cn(control, "border border-hairline-strong bg-surface text-text-primary enabled:hover:bg-surface-overlay")}
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          Back
        </button>
        <span className="text-sm leading-5 text-text-secondary tnum">
          Step {at + 1} of {steps.length}
        </span>
        <button
          type="button"
          onClick={() => setAt(last ? 0 : at + 1)}
          className={cn(control, "bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-pressed")}
        >
          {last ? "Start again" : "Next"}
          {last ? (
            <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          ) : (
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          )}
        </button>
      </div>
    </figure>
  );
}
