import React from "react";
import type { LessonBlockDoc } from "@/types/database";
import { StepFigure } from "@/components/primers/StepFigure";
import { cn } from "@/lib/utils";

/** Boxes in a row or a grid, with named pointers under the boxes they point at. */
export function CellsFigure({ block: b }: { block: Extract<LessonBlockDoc, { kind: "cells" }> }) {
  const cols = b.cols ?? b.cells.length;
  const hasPointers = b.steps.some((s) => s.at);
  const long = Math.max(...[b.cells, ...b.steps.map((s) => s.cells ?? [])].flat().map((c) => c.length)) > 3;

  return (
    <StepFigure
      caption={b.caption}
      steps={b.steps}
      readouts={(s) => b.readouts.map((r, i) => [r, s.values[i]])}
      legend={b.steps.some((s) => s.done?.length)}
    >
      {(step, prev) => {
        const cells = step.cells ?? b.cells;
        const before = prev ? (prev.cells ?? b.cells) : cells;
        return (
          <div
            className="mx-auto grid gap-x-1 gap-y-1"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, maxWidth: Math.min(520, cols * (long ? 104 : 68)) }}
          >
            {cells.map((cell, i) => {
              const lit = step.lit?.includes(i);
              const names = Object.entries(step.at ?? {}).filter(([, box]) => box === i).map(([name]) => name);
              return (
                <div key={i} className="min-w-0 text-center">
                  <span
                    className={cn(
                      "flex h-11 items-center justify-center rounded-sm border font-mono font-medium transition-colors duration-200 tnum md:h-12",
                      long || cols > 8 ? "text-xs md:text-sm" : "text-base md:text-lg",
                      lit
                        ? "border-2 border-pattern bg-primary-tint text-text-primary"
                        : step.done?.includes(i)
                          ? "border-verified bg-verified-tint text-text-primary"
                          : "border-hairline-strong bg-surface text-text-secondary",
                      cell !== before[i] && "font-bold text-text-primary"
                    )}
                  >
                    {cell}
                  </span>
                  {(b.cellLabels || !b.cols) && (
                    <span className="mt-1.5 block truncate text-xs leading-4 text-text-tertiary tnum">{b.cellLabels?.[i] ?? i}</span>
                  )}
                  {hasPointers && (
                    <span className="flex min-h-[16px] justify-center whitespace-nowrap text-xs font-semibold leading-4 text-pattern">
                      {names.join(" ")}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        );
      }}
    </StepFigure>
  );
}
