import React from "react";
import { cn } from "@/lib/utils";
import { Pen } from "./ink";
import s from "./rewind.module.css";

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
          ).map(([field, value, at, dur]) => (
            <div key={field}>
              <dt>{field}</dt>
              <dd>
                {value && (
                  <Pen at={at} dur={dur}>
                    {value}
                  </Pen>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <p className={s.printed}>
        365 pages, ruled
      </p>
    </div>
  );
}
