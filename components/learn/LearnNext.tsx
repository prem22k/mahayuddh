"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useCachedQuery } from "@/lib/cache/query";
import { getMyPrimerProgress } from "@/lib/data/primerProgress";
import { learnKey } from "@/lib/learnProgress";
import { readStartPoint } from "@/lib/startPoint";

const PREFIX = learnKey("basics", "");

/** On Home for someone still learning to code: a daily problem means little before the first lessons. */
export function LearnNext() {
  const { data } = useCachedQuery(["primer-progress"], () => getMyPrimerProgress());
  const start = useSyncExternalStore(
    () => () => {},
    readStartPoint,
    () => null
  );
  if (!data) return null;
  const done = Object.keys(data).filter((k) => k.startsWith(PREFIX) && data[k]?.read_at);
  const finished = done.includes(learnKey("basics", "first-ten"));
  // Reading a single lesson out of curiosity doesn't make someone a beginner.
  if (finished || (start !== "zero" && (start || done.length < 2))) return null;

  return (
    <Link
      href={done.length ? "/learn/basics" : "/learn/start"}
      className="group flex min-h-[44px] items-center justify-between gap-4 rounded-lg border border-hairline-strong bg-surface px-4 py-3.5 shadow-lifted transition-colors hover:bg-surface-raised md:px-5"
    >
      <span className="min-w-0">
        <span className="block text-base font-semibold leading-6 text-text-primary">
          {done.length ? "Carry on learning to code" : "Start with your first program"}
        </span>
        <span className="block text-sm leading-[22px] text-text-secondary tnum">
          {done.length
            ? `${done.length} ${done.length === 1 ? "lesson" : "lessons"} done. The daily problem can wait until you're ready.`
            : "Pick a language and learn it from the first line. The daily problem can wait."}
        </span>
      </span>
      <ArrowRight className="h-5 w-5 shrink-0 text-text-secondary transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" strokeWidth={1.75} aria-hidden />
    </Link>
  );
}
