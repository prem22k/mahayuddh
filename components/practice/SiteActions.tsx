"use client";

import React, { useState } from "react";
import { Check } from "lucide-react";
import { useMyStatuses } from "@/components/practice/useMyStatuses";
import { Button } from "@/components/ui/Button";
import { penTick } from "@/components/ui/ProblemRow";
import { useInvalidate } from "@/lib/cache/query";
import { dataErrorMessage } from "@/lib/data/errors";
import { addExternalSolve, removeExternalSolve } from "@/lib/data/externalSolves";
import { platformName, type MarkedSite } from "@/lib/platforms";
import { cn } from "@/lib/utils";

export const siteLink =
  "inline-flex h-11 items-center rounded-md bg-primary px-4 text-sm font-medium leading-5 text-on-primary transition-colors hover:bg-primary-hover md:h-10";

/** For pages whose one gold action is something else. */
const quietLink =
  "inline-flex h-11 items-center rounded-md bg-surface-overlay px-4 text-sm font-medium leading-5 text-text-primary transition-colors hover:bg-surface-hover md:h-10";

/** A question on a site where people can mark it themselves. `slug` is the key its marks are filed under. */
export interface SiteQuestion {
  site: MarkedSite;
  slug: string;
  title: string;
  url: string;
  difficulty: string | null;
}

/** Your own mark on one such question. It goes in the same log as solves from any other site. */
export function useSiteMark(q: SiteQuestion) {
  const { ready, solved, proven, markIds } = useMyStatuses({ marked: true });
  const invalidate = useInvalidate();
  const [busy, setBusy] = useState(false);
  const [drawn, setDrawn] = useState(false);
  const [message, setMessage] = useState<{ bad: boolean; text: string } | null>(null);
  const done = solved(q.slug);

  /** True when it saved. */
  const toggle = async () => {
    setBusy(true);
    setDrawn(!done);
    setMessage(null);
    try {
      if (done) await Promise.all(markIds(q.slug).map(removeExternalSolve));
      else await addExternalSolve({ platform: q.site, title: q.title, url: q.url, difficulty: q.difficulty });
      await invalidate("external-solves", "my-streak");
      if (!done) setMessage({ bad: false, text: "Today counts for your streak." });
      return true;
    } catch (err) {
      setMessage({ bad: true, text: dataErrorMessage(err, "Couldn't save that. Try again.") });
      return false;
    } finally {
      setBusy(false);
    }
  };

  return { ready, done, drawn, proven: proven(q.slug), busy, message, toggle };
}

/** Opens the question and lets you mark it yourself. */
export function SiteActions({ q, quiet }: { q: SiteQuestion; quiet?: boolean }) {
  const { ready, done, drawn, proven, busy, message, toggle } = useSiteMark(q);

  return (
    <>
      <a href={q.url} target="_blank" rel="noopener noreferrer" className={quiet ? quietLink : siteLink}>
        Solve it on {platformName(q.site)}
      </a>
      {done && (
        // Green only when the site itself showed us the solve.
        <span className={cn("inline-flex items-center gap-1.5 text-sm font-semibold leading-5", proven ? "text-verified" : "text-text-primary")}>
          <Check className={cn("h-4 w-4 shrink-0", drawn && penTick)} strokeWidth={2.25} aria-hidden />
          Solved
        </span>
      )}
      {!proven && (
        <Button variant="secondary" onClick={() => void toggle()} loading={busy} disabled={busy || !ready} className="h-11 md:h-10">
          {done ? "Undo" : "I solved it"}
        </Button>
      )}
      <p role="status" className={cn("text-sm leading-5", message?.bad ? "text-error" : "text-text-secondary")}>
        {message?.text}
      </p>
    </>
  );
}
