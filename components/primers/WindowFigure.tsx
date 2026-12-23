import React from "react";
import type { LessonBlockDoc } from "@/types/database";
import { StepFigure } from "@/components/primers/StepFigure";
import { cn } from "@/lib/utils";

/** A row of boxes with a window the reader moves one step at a time. */
export function WindowFigure({ block }: { block: Extract<LessonBlockDoc, { kind: "window" }> }) {
  const n = block.cells.length;
  const inside = (i: number, s: { from: number; to: number } | null) => !!s && i >= s.from && i <= s.to;

  return (
    <StepFigure
      caption={block.caption}
      steps={block.steps}
      readouts={(s) => [
        [block.valueLabel, s.value],
        [block.bestLabel, s.best],
      ]}
    >
      {(step, prev) => (
        <div className="mx-auto max-w-[520px]">
          <div className="grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }} aria-hidden>
            {block.cells.map((_, i) => {
              const came = prev && inside(i, step) && !inside(i, prev);
              const left = prev && inside(i, prev) && !inside(i, step);
              return (
                <span
                  key={i}
                  className={cn(
                    "h-6 text-center text-xs font-semibold leading-5",
                    came && "text-pattern",
                    left && "text-error"
                  )}
                >
                  {came ? "in" : left ? "out" : ""}
                </span>
              );
            })}
          </div>

          <div className="relative grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
            {block.cells.map((cell, i) => (
              <span
                key={i}
                className={cn(
                  "flex h-12 items-center justify-center border-y border-r border-hairline-strong font-mono text-lg font-medium transition-colors duration-200 tnum first:rounded-l-sm first:border-l last:rounded-r-sm md:h-16 md:text-2xl",
                  inside(i, step) ? "bg-primary-tint text-text-primary" : "bg-surface text-text-tertiary"
                )}
              >
                {cell}
              </span>
            ))}
            <span
              aria-hidden
              className="pointer-events-none absolute -inset-y-1 rounded-md border-[3px] border-pattern transition-[left,width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ left: `${(step.from / n) * 100}%`, width: `${((step.to - step.from + 1) / n) * 100}%` }}
            />
          </div>

          <div className="mt-2.5 grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }} aria-hidden>
            {block.cells.map((_, i) => (
              <span key={i} className="text-center text-xs leading-4 text-text-tertiary tnum">
                {block.cellLabels?.[i] ?? i}
              </span>
            ))}
          </div>
        </div>
      )}
    </StepFigure>
  );
}
