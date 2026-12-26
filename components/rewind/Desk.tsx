"use client";

import React from "react";
import Link from "next/link";
import { pen } from "@/app/fonts/pen";
import { cn } from "@/lib/utils";
import { SEASON_ENDS } from "@/lib/rewindSeason";
import { Cover } from "./Cover";
import { Ballpoint } from "./ink";
import s from "./rewind.module.css";

/**
 * The season's one guest on Home. Everything else there is a sheet of paper;
 * this is the notebook itself, half under the first sheet, for the few weeks
 * it's around. Loaded on demand (Waiting.tsx): the rest of the year pays
 * nothing for it.
 */
export default function Desk({ year, read, name, squad, onHide }: { year: number; read: boolean; name: string; squad: { id: string; name: string } | null; onHide: () => void }) {
  return (
    <section aria-labelledby="rewind-h" className={cn(pen.variable, s.homeDesk)}>
      <div className={s.homeWords}>
        <h2 id="rewind-h" className={s.homeTitle}>
          {read ? `Your ${year} notebook.` : `Your ${year} is ready.`}
        </h2>
        <p className={s.homeNote}>
          {read ? (
            "Read it again, or save the picture."
          ) : (
            <>
              Every day you showed up<span className="max-md:hidden"> and every question you solved</span>, in one notebook.
            </>
          )}{" "}
          Here until <span className="whitespace-nowrap">{SEASON_ENDS}.</span>
        </p>
        <div className="mt-3 flex items-center gap-1 md:mt-4">
          <Link href="/rewind" className="inline-flex h-11 items-center rounded-md border border-hairline-strong bg-surface px-4 text-[15px] font-semibold text-text-primary shadow-lifted transition-colors hover:bg-surface-raised">
            Open it
          </Link>
          <button type="button" onClick={onHide} className="h-11 px-3 text-[15px] font-medium text-text-secondary transition-colors hover:text-text-primary">
            Hide
          </button>
        </div>
      </div>
      {squad && (
        <Link href={`/squad/${squad.id}/rewind`} aria-label={`Open ${squad.name}'s ${year}`} className={cn(s.lying, s.lyingBehind)}>
          <span className={s.lyingLid}>
            <Cover name={squad.name} year={year} />
          </span>
        </Link>
      )}
      {/* "Open it" goes to the same place, so this one is for the mouse and the thumb. */}
      <Link href="/rewind" aria-hidden tabIndex={-1} className={cn(s.lying, s.lyingFront)}>
        <span className={s.lyingLid}>
          <Cover name={name} year={year} />
          <Ballpoint className={s.lyingPen} />
        </span>
      </Link>
    </section>
  );
}
