import React, { useId } from "react";
import type { LessonBlockDoc } from "@/types/database";
import { StepFigure } from "@/components/primers/StepFigure";
import { cn } from "@/lib/utils";

const R = 5.6;

/** Circles joined by lines: trees, graphs and linked lists. */
export function GraphFigure({ block: b }: { block: Extract<LessonBlockDoc, { kind: "graph" }> }) {
  const arrow = useId();
  const where = new Map(b.nodes.map((n) => [n.id, n]));
  const hasTags = b.steps.some((s) => s.tags);
  const top = Math.min(...b.nodes.map((n) => n.y)) - R - 1;
  const height = Math.max(...b.nodes.map((n) => n.y)) + R + (hasTags ? 6 : 1) - top;

  return (
    <StepFigure
      caption={b.caption}
      steps={b.steps}
      readouts={(s) => b.readouts.map((r, i) => [r, s.values[i]])}
      legend={b.steps.some((s) => s.done?.length)}
    >
      {(step) => (
        <svg viewBox={`0 ${top} 100 ${height}`} role="img" aria-label={b.caption} className="mx-auto block w-full max-w-[460px]">
          <defs>
            {["", "-lit"].map((v) => (
              <marker key={v} id={arrow + v} viewBox="0 0 6 6" refX="5.4" refY="3" markerWidth="3" markerHeight="3" markerUnits="userSpaceOnUse" orient="auto">
                <path d="M0 0L6 3L0 6z" className={v ? "fill-pattern" : "fill-text-tertiary"} />
              </marker>
            ))}
          </defs>
          {(step.links ?? b.edges).map(([from, to, label]) => {
            const a = where.get(from)!;
            const z = where.get(to)!;
            const d = Math.hypot(z.x - a.x, z.y - a.y);
            const [ux, uy] = [(z.x - a.x) / d, (z.y - a.y) / d];
            const lit = step.path?.some((p) => p === `${from}-${to}` || (!b.directed && p === `${to}-${from}`));
            return (
              <g key={`${from}-${to}`}>
                <line
                  x1={a.x + ux * R}
                  y1={a.y + uy * R}
                  x2={z.x - ux * R}
                  y2={z.y - uy * R}
                  className={lit ? "stroke-pattern" : "stroke-text-tertiary"}
                  strokeWidth={lit ? 1 : 0.45}
                  markerEnd={b.directed ? `url(#${arrow}${lit ? "-lit" : ""})` : undefined}
                />
                {label && (
                  <text
                    x={(a.x + z.x) / 2}
                    y={(a.y + z.y) / 2}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="fill-text-primary stroke-well font-mono font-semibold"
                    style={{ fontSize: 4.2, strokeWidth: 2.4, paintOrder: "stroke" }}
                  >
                    {label}
                  </text>
                )}
              </g>
            );
          })}
          {b.nodes.map((n) => {
            const lit = step.lit?.includes(n.id);
            const done = step.done?.includes(n.id);
            const text = n.label ?? n.id;
            // A line straight down from the circle would run through its tag, so the tag moves beside it.
            const beside = (step.links ?? b.edges).some(([f, t]) => {
              const other = f === n.id ? where.get(t)! : t === n.id ? where.get(f)! : null;
              return other && other.y > n.y && Math.abs(other.x - n.x) < 3;
            });
            return (
              <g key={n.id}>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={R}
                  strokeWidth={lit ? 1 : 0.45}
                  className={cn(
                    "transition-colors duration-200",
                    lit ? "fill-primary-tint stroke-pattern" : done ? "fill-verified-tint stroke-verified" : "fill-surface stroke-text-tertiary"
                  )}
                />
                <text
                  x={n.x}
                  y={n.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="fill-text-primary font-mono font-medium"
                  style={{ fontSize: text.length > 5 ? 2.8 : text.length > 3 ? 3.3 : 4.6 }}
                >
                  {text}
                </text>
                {step.tags?.[n.id] && (
                  <text
                    x={n.x + (beside ? 2 : 0)}
                    y={n.y + R + 3.6}
                    textAnchor={beside ? "start" : "middle"}
                    className="fill-pattern stroke-well font-sans font-semibold"
                    style={{ fontSize: 3.9, strokeWidth: beside ? 0 : 2, paintOrder: "stroke" }}
                  >
                    {step.tags[n.id]}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      )}
    </StepFigure>
  );
}
