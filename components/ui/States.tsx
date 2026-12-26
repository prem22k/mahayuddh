"use client";

import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./Button";

export function Skeleton({
  className,
}: {
  className?: string;
}) {
  return <div className={cn("skeleton", className)} aria-hidden />;
}

/**
 * A list that loads inside a page. When it arrives, a soft edge wipes the grey
 * bars away from left to right. The list is already under them, so it can be
 * read and tapped from the first moment. Data that was ready at once just shows.
 */
export function Handoff({ loading, skeleton, children }: { loading: boolean; skeleton: React.ReactNode; children: React.ReactNode }) {
  /** True from the moment the bars are really on screen until they are wiped away. */
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (loading) {
      const frame = requestAnimationFrame(() => setSeen(true));
      return () => cancelAnimationFrame(frame);
    }
    const gone = setTimeout(() => setSeen(false), 240);
    return () => clearTimeout(gone);
  }, [loading]);
  const leaving = !loading && seen;

  return (
    <div className="relative">
      {!loading && children}
      {/* The same elements before and during the wipe, or the bars would blink as it starts. */}
      {(loading || leaving) && (
        <div aria-hidden={leaving || undefined} className={cn(leaving && "pointer-events-none absolute inset-x-0 top-0 z-10 max-h-full overflow-hidden motion-reduce:hidden")}>
          <div className={cn(leaving && "handoff-cover")}>
            <div className={cn(leaving && "handoff-bars")}>{skeleton}</div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Nothing here yet: says what will show up and how to start. Sits on the page, no box of its own. */
export function EmptyState({
  heading,
  body,
  action,
}: {
  heading: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="py-6">
      <h3 className="type-title text-text-primary">{heading}</h3>
      <p className="mt-1 max-w-[56ch] text-[15px] leading-6 text-text-secondary">{body}</p>
      {action && <div className="mt-4 flex flex-wrap gap-3">{action}</div>}
    </div>
  );
}

export function ErrorCard({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-lg bg-error-tint px-4 py-3">
      <p className="text-[15px] leading-6 text-text-primary">{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
