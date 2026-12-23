"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { CodeBlock } from "@/components/approach/CodeBlock";
import { approachSection } from "@/components/approach/ApproachParts";

/**
 * With `spoiler` the code stays collapsed until the reader opts in (Bible §12:
 * learning is not short-circuited by a peek); the public page passes
 * spoiler={false} because a shared approach is meant to be read.
 */
export function ApproachCode({
  code,
  spoiler,
  unattempted = false,
}: {
  code: string;
  spoiler: boolean;
  /** Reader has no status row for this question: say so beside the spoiler. */
  unattempted?: boolean;
}) {
  const [revealed, setRevealed] = useState(!spoiler);
  const lines = code.split("\n").length;

  return (
    <section className={approachSection}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="type-title text-text-primary">
          Code <span className="font-sans text-sm font-normal text-text-secondary tnum">{lines} {lines === 1 ? "line" : "lines"}</span>
        </h2>
        {spoiler && (
          <Button
            type="button"
            variant="secondary"
            aria-expanded={revealed}
            onClick={() => setRevealed((r) => !r)}
            className="h-11 md:h-10"
          >
            {revealed ? "Hide code" : "Reveal code"}
          </Button>
        )}
      </div>
      {revealed ? (
        <CodeBlock code={code} label="solution" copyLabel="Copy code" className="mt-3" />
      ) : (
        <p className="mt-2 text-sm leading-5 text-text-secondary">
          Hidden so you solve it first. Read it after your own attempt.
          {unattempted && " You have not attempted this yet."}
        </p>
      )}
    </section>
  );
}
