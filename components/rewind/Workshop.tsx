"use client";

import React, { useEffect, useEffectEvent, useState } from "react";
import { cn } from "@/lib/utils";
import { getReady, type Ending } from "./Finale";
import { jobsFor } from "./jobs";
import s from "./rewind.module.css";

/** How long each job takes to be written and ticked, in ms. */
const JOB = 850;
/** Whoever is still waiting then gets the cards anyway, and each card says how it is doing. */
const LONGEST = 10_000;

/** Between the last page and the cards: a list of jobs that ticks itself off. The last tick waits until the cards are really made. */
export function Workshop({ ending, held, hurried, onDone }: { ending: Ending; held: boolean; /** They pressed on: no more waiting than the cards need. */ hurried: boolean; onDone: () => void }) {
  const [jobs] = useState(() => jobsFor(ending.data));
  const [done, setDone] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let gone = false;
    const made = () => !gone && setReady(true);
    const late = setTimeout(made, LONGEST);
    void getReady(ending).then(made, made);
    return () => {
      gone = true;
      clearTimeout(late);
    };
  }, [ending]);

  const left = jobs.length - done;
  const waiting = left === 1 && !ready;
  const finish = useEffectEvent(onDone);
  useEffect(() => {
    if (held || waiting) return;
    const wait = setTimeout(
      () => (left ? setDone(hurried ? jobs.length - (ready ? 0 : 1) : done + 1) : finish()),
      left ? (hurried ? 0 : JOB) : hurried ? 250 : JOB
    );
    return () => clearTimeout(wait);
  }, [held, waiting, left, hurried, ready, done, jobs.length]);

  return (
    <div className={s.workshop} role="status">
      <div className={s.jobs}>
        <h2>Making your cards</h2>
        <ol aria-hidden>
          {jobs.map((job, i) => (
            <li key={job} className={cn(i > done && s.later, i < done && s.ticked)}>
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none">
                <rect x="3.5" y="4.5" width="16" height="16" rx="2.5" />
                {i < done && <path d="M7 12.5l4 4.5L21.5 3.5" />}
              </svg>
              <span>{job}</span>
            </li>
          ))}
        </ol>
        {waiting && <p>Nearly there. The internet is a little slow.</p>}
      </div>
    </div>
  );
}
