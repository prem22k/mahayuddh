"use client";

import React from "react";
import Link from "next/link";
import { Wordmark } from "@/components/landing/Brand";
import { cn } from "@/lib/utils";

export interface ErrorAction {
  label: string;
  href?: string;
  onClick?: () => void;
  primary?: boolean;
}

export interface ErrorScreenProps {
  code?: string;
  title: string;
  body: string;
  actions?: ErrorAction[];
  detail?: string;
  variant: "page" | "inline";
  children?: React.ReactNode;
}

/** One sheet: what happened, then the ways on. */
export function ErrorScreen({ code, title, body, actions, detail, variant, children }: ErrorScreenProps) {
  const note = [code && `Error ${code}`, detail].filter(Boolean).join(" · ");

  return (
    <div
      className={cn(
        "flex w-full flex-col items-center px-4 text-text-primary",
        variant === "page" ? "min-h-screen justify-center bg-canvas py-12" : "py-8 md:py-16"
      )}
      role={code === "404" ? undefined : "alert"}
    >
      {variant === "page" && <Wordmark size="lg" className="mb-5 min-h-[44px]" textClassName="text-2xl" />}
      <div className="w-full max-w-[520px] rounded-lg border border-hairline-strong bg-surface px-4 py-6 shadow-lifted sm:px-8 md:py-8">
        <h1 className="break-words font-display text-[28px] font-semibold leading-[34px] tracking-[-0.015em]">{title}</h1>
        <p className="mt-2 text-[15px] leading-6 text-text-secondary">{body}</p>

        {actions && actions.length > 0 && (
          <div className="mt-6 flex flex-col items-stretch gap-x-5 gap-y-2 sm:flex-row sm:flex-wrap sm:items-center">
            {actions.map((action) => {
              const btnClass = cn(
                "inline-flex min-h-[44px] cursor-pointer items-center justify-center text-center",
                action.primary
                  ? "rounded-md bg-primary px-4 py-2 text-sm font-medium text-on-primary transition-colors hover:bg-primary-hover active:bg-primary-pressed"
                  : "text-[15px] font-semibold text-pattern underline-offset-[3px] hover:underline"
              );

              if (action.href) {
                const isExternal = action.href.startsWith("http://") || action.href.startsWith("https://");
                if (isExternal) {
                  return (
                    <a key={action.label} href={action.href} className={btnClass} rel="noopener noreferrer">
                      {action.label}
                    </a>
                  );
                }
                return (
                  <Link key={action.label} href={action.href} className={btnClass}>
                    {action.label}
                  </Link>
                );
              }

              return (
                <button key={action.label} type="button" onClick={action.onClick} className={btnClass}>
                  {action.label}
                </button>
              );
            })}
          </div>
        )}

        {children && <div className="mt-4 w-full">{children}</div>}

        {note && (
          <p className="-mx-4 mt-6 break-words border-t border-hairline px-4 pt-3 text-sm text-text-tertiary tnum sm:-mx-8 sm:px-8">{note}</p>
        )}
      </div>
    </div>
  );
}
