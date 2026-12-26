"use client";

import React from "react";
import Link from "next/link";
import { LogoMark } from "@/components/landing/Brand";
import { useAuth } from "@/components/providers/AuthProvider";
import { sheetCls, sheetPad } from "@/components/ui/Paper";
import { cn } from "@/lib/utils";

/**
 * Chrome for the shareable squad artifacts (weekly recap, season summary).
 *
 * Signed out there is no app shell, so the frame brings its own gutters and a
 * quiet brand bar; signed in, the shell's <main> already provides both. The
 * gutter test mirrors AppShell's own (`user`), so the page never doubles or
 * drops its padding while auth resolves.
 */
export function ArtifactFrame({
  children,
  crumb,
  signInHref,
  className,
}: {
  children: React.ReactNode;
  /** Mono caption after the brand, e.g. the week or season name. */
  crumb?: React.ReactNode;
  /** Sign-in link for visitors; carries ?next= back to the artifact. */
  signInHref: string;
  className?: string;
}) {
  const { user } = useAuth();
  return (
    <div className={cn("mx-auto w-full", !user && "px-4 pb-12 pt-6 md:pt-10", className)}>
      {!user && (
        <div className="mb-8 flex items-center justify-between gap-3 border-b border-hairline pb-4 md:mb-10">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/"
              className="group/mark flex shrink-0 items-center gap-[9px] font-display text-lg font-[650] tracking-[-0.02em] text-text-primary"
            >
              <LogoMark className="h-6 w-6" />
              Mahayuddh
            </Link>
            {crumb && (
              <>
                <span aria-hidden className="text-text-disabled">
                  /
                </span>
                <span className="truncate text-xs font-medium text-text-tertiary tnum">
                  {crumb}
                </span>
              </>
            )}
          </div>
          <Link
            href={signInHref}
            className="inline-flex min-h-[44px] shrink-0 items-center text-[15px] font-semibold text-pattern underline-offset-[3px] hover:underline"
          >
            Sign in
          </Link>
        </div>
      )}
      {children}
    </div>
  );
}

/** Rendered only once auth has resolved to "signed out", so members never see it flash. */
export function VisitorOnly({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading || user) return null;
  return <>{children}</>;
}

/** Rendered only for a signed-in viewer. */
export function MemberOnly({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (!user) return null;
  return <>{children}</>;
}

/**
 * The visitor close: the page's one gold action. Members already have a
 * squad, so they never see it.
 */
export function VisitorCta({ href, body }: { href: string; body: string }) {
  return (
    <VisitorOnly>
      <section className={cn(sheetCls, sheetPad)}>
        <h2 className="type-title text-text-primary">Practise with your own people.</h2>
        <p className="mt-2 text-[15px] leading-6 text-text-secondary">{body}</p>
        <Link
          href={href}
          className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-md bg-primary px-6 text-[15px] font-semibold text-on-primary transition-colors hover:bg-primary-hover active:bg-primary-pressed sm:w-auto"
        >
          Start your squad
        </Link>
      </section>
    </VisitorOnly>
  );
}
