"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Button } from "./Button";

export function Skeleton({
  className,
}: {
  className?: string;
}) {
  return <div className={cn("skeleton", className)} aria-hidden />;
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
