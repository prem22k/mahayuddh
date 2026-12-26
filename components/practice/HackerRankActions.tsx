"use client";

import React, { useState } from "react";
import { Check } from "lucide-react";
import { useMyStatuses } from "@/components/practice/useMyStatuses";
import { Button } from "@/components/ui/Button";
import { useInvalidate } from "@/lib/cache/query";
import { dataErrorMessage } from "@/lib/data/errors";
import { addExternalSolve, removeExternalSolve } from "@/lib/data/externalSolves";
import type { HackerRankQuestion } from "@/lib/practice";
import { cn } from "@/lib/utils";

export const siteLink =
  "inline-flex h-11 items-center rounded-md bg-primary px-4 text-sm font-medium leading-5 text-on-primary transition-colors hover:bg-primary-hover md:h-10";

/** For pages whose one gold action is something else. */
const quietLink =
  "inline-flex h-11 items-center rounded-md bg-surface-overlay px-4 text-sm font-medium leading-5 text-text-primary transition-colors hover:bg-surface-hover md:h-10";

/** Opens the question and lets you mark it yourself. It goes in the same log as solves from any other site. */
export function HackerRankActions({ q, quiet }: { q: HackerRankQuestion; quiet?: boolean }) {
  const { ready, solved, markIds } = useMyStatuses({ hackerRank: true });
  const invalidate = useInvalidate();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ bad: boolean; text: string } | null>(null);
  const done = solved(q.slug);

  const toggle = async () => {
    setBusy(true);
    setMessage(null);
    try {
      if (done) await Promise.all(markIds(q.slug).map(removeExternalSolve));
      else await addExternalSolve({ platform: "hackerrank", title: q.title, url: q.hackerRank, difficulty: q.difficulty });
      await invalidate("external-solves", "my-streak");
      if (!done) setMessage({ bad: false, text: "Today counts for your streak." });
    } catch (err) {
      setMessage({ bad: true, text: dataErrorMessage(err, "Couldn't save that. Try again.") });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <a href={q.hackerRank} target="_blank" rel="noopener noreferrer" className={quiet ? quietLink : siteLink}>
        Solve it on HackerRank
      </a>
      {done && (
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold leading-5 text-verified">
          <Check className="h-4 w-4 shrink-0" strokeWidth={2.25} aria-hidden />
          Solved
        </span>
      )}
      <Button variant="secondary" onClick={toggle} loading={busy} disabled={busy || !ready} className="h-11 md:h-10">
        {done ? "Undo" : "I solved it"}
      </Button>
      <p role="status" className={cn("text-sm leading-5", message?.bad ? "text-error" : "text-text-secondary")}>
        {message?.text}
      </p>
    </>
  );
}
