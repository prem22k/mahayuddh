import React from "react";
import { cn } from "@/lib/utils";
import { Pen } from "./ink";
import s from "./rewind.module.css";
import { fitted } from "./words";

/** The closed notebook: the same object as the logo, with the reader's name on its label. */
export function Cover({ name, subject = "DSA", year, ready = true }: { name?: string; subject?: string; year?: number; ready?: boolean }) {
  return (
    <div className={cn(s.cover, ready ? s.go : s.wait)} style={{ "--sync": "0ms" } as React.CSSProperties}>
      <span aria-hidden className={s.spine} />
      <div className={s.label}>
        <p className={s.labelTitle}>Mahayuddh</p>
        <dl className={s.labelFields}>
          {(
            [
              ["Name", name, 1.5, 1.6],
              ["Subject", subject, 3.5, 0.8],
              ["Year", year, 4.6, 0.8],
            ] as const
          ).map(([field, value, at, dur]) => {
            // The line is 155px long. A full name is written smaller to fit on it.
            const fit = fitted(String(value ?? ""), 155, 25, 14);
            return (
              <div key={field}>
                <dt>{field}</dt>
                <dd style={{ fontSize: fit.size }}>
                  {value && (
                    <Pen at={at} dur={dur}>
                      {fit.text}
                    </Pen>
                  )}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
      <p className={s.printed}>
        365 pages, ruled
      </p>
    </div>
  );
}
